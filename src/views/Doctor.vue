<template>
  <div class="doctor" :class="{ dark: isDark }">

    <div v-if="loading" class="state">
      <span class="loading-spinner"></span>
      {{ t.doctor.loading }}
    </div>

    <template v-else>

      <!-- COVER -->
      <section class="cover">
        <button class="back-btn" @click="$router.back()">
          ← {{ t.common?.back || "Ortga" }}
        </button>
      </section>

      <div class="doctor-container">

        <!-- PROFIL HEADER -->
       <section class="profile-header reveal">
  <div class="profile-avatar">
    ...
  </div>

  <div class="profile-info">
    ...
  </div>
</section>

<!-- LAYOUT: MAIN + SIDEBAR -->
<div class="layout">
            <p class="profile-eyebrow">{{ doctor.speciality || t.doctor.defaultSpec }}</p>
            <h2>{{ doctor.name }}</h2>
            <div class="profile-badges">
              <span class="badge" v-if="doctor.experience">{{ doctor.experience }} {{ t.doctor.experienceSuffix }}</span>
              <span class="badge badge--soft" v-if="doctor.id">ID: {{ doctor.id }}</span>
            </div>
          </div>

         

        <!-- LAYOUT: MAIN + SIDEBAR -->
        <div class="layout">

          <!-- MAIN COLUMN -->
          <div class="main-col">

            <!-- TABS -->
            <div class="tabs reveal">
              <button
                class="tab-btn"
                :class="{ active: activeTab === 'about' }"
                @click="activeTab = 'about'"
              >{{ t.doctor.aboutTitle || 'Haqida' }}</button>
              <button
                class="tab-btn"
                :class="{ active: activeTab === 'posts' }"
                @click="activeTab = 'posts'"
              >{{ isOwnerView ? t.doctor.myPosts : t.doctor.posts }}</button>
            </div>

            <!-- ABOUT TAB -->
            <div v-show="activeTab === 'about'" class="tab-panel reveal">

              <!-- VIEW MODE -->
              <template v-if="!profileEditMode">
                <section class="detail-card">
                  <div class="card-head">
                    <h3>{{ t.doctor.profileTitle }}</h3>
                    <button v-if="isOwnerView" class="edit-icon-btn" @click="startProfileEdit">✎ Tahrirlash</button>
                  </div>
                  <div class="info-row">
                    <span class="info-label">{{ t.doctor.labelName }}</span>
                    <span class="info-value">{{ doctor.name }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">{{ t.doctor.labelEmail }}</span>
                    <span class="info-value">{{ doctor.email }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">{{ t.doctor.labelSpeciality }}</span>
                    <span class="info-value">{{ doctor.speciality || t.doctor.defaultSpec }}</span>
                  </div>
                  <div class="info-row" v-if="doctor.phone">
                    <span class="info-label">{{ t.doctor.labelPhone }}</span>
                    <span class="info-value">{{ doctor.phone }}</span>
                  </div>
                </section>

                <section class="detail-card" v-if="doctor.bio || doctor.description">
                  <h3>{{ t.doctor.aboutTitle }}</h3>
                  <p class="about-text">{{ doctor.bio || doctor.description }}</p>
                </section>
              </template>

              <!-- EDIT MODE -->
              <template v-else>
                <section class="detail-card">
                  <div class="card-head">
                    <h3>✎ {{ t.doctor.profileTitle }}</h3>
                  </div>
                  <label class="field-label">{{ t.doctor.labelSpeciality }}</label>
                  <input v-model="editSpeciality" class="form-input" :placeholder="t.doctor.defaultSpec" />

                  <label class="field-label">{{ t.doctor.labelPhone }}</label>
                  <input v-model="editPhone" class="form-input" placeholder="+998 90 123 45 67" />

                  <label class="field-label">{{ t.doctor.scheduleLabel }}</label>
                  <input v-model="editWorkingHours" class="form-input" :placeholder="t.doctor.scheduleDefault" />

                  <label class="field-label">{{ t.doctor.clinicLabel }}</label>
                  <input v-model="editClinicName" class="form-input" />

                  <label class="field-label">{{ t.doctor.aboutTitle }}</label>
                  <textarea v-model="editBio" class="form-textarea" rows="5"></textarea>

                  <div class="edit-actions">
                    <button class="primary-btn" :disabled="savingProfile" @click="saveProfile">
                      {{ savingProfile ? "Saqlanmoqda..." : (t.doctor.saveBtn || "Saqlash") }}
                    </button>
                    <button class="cancel-btn" @click="cancelProfileEdit">Bekor</button>
                  </div>
                  <p v-if="profileError" class="error-msg">{{ profileError }}</p>
                </section>
              </template>

            </div>

            <!-- POSTS TAB -->
            <div v-show="activeTab === 'posts'" class="tab-panel reveal">

              <section class="detail-card add-post-card" v-if="isOwnerView">
                <h3> {{ t.doctor.addPostTitle }}</h3>
                <input v-model="title" :placeholder="t.doctor.titlePlaceholder" class="form-input" />
                <textarea v-model="text" :placeholder="t.doctor.textPlaceholder" class="form-textarea"></textarea>

                <label class="file-label">
                  <input type="file" accept="image/*" class="file-input" @change="handlePostImageSelect" />
                  <span class="file-btn"> Rasm tanlash</span>
                  <span v-if="postImageName" class="file-name">{{ postImageName }}</span>
                </label>
                <div v-if="postImagePreview" class="image-preview-wrap">
                  <img :src="postImagePreview" class="image-preview" />
                  <button class="cancel-btn" @click="clearPostImage">✕ Rasmni olib tashlash</button>
                </div>

                <button class="primary-btn" @click="addPost">{{ t.doctor.addBtn }}</button>
              </section>

              <section class="detail-card posts-card" v-if="posts.length">
                <div v-for="post in posts" :key="post.id" class="post">
                  <img v-if="post.image" :src="post.image" class="post-image" />
                  <h4>{{ post.title }}</h4>
                  <p>{{ post.text }}</p>
                  <button v-if="isOwnerView" class="delete-btn" @click="deletePost(post.id)">
                    {{ t.doctor.deleteBtn }}
                  </button>
                </div>
              </section>

              <div v-if="!posts.length" class="empty-posts">
                <span></span>
                <p>{{ t.doctor.noPosts || "Hozircha postlar yo'q" }}</p>
              </div>
            </div>

          </div>

          <!-- SIDEBAR -->
         <aside class="sidebar reveal">
  <div class="sidebar-card">
    <h3>{{ t.doctor.workingHoursTitle }}</h3>

    <div class="info-row">
      ...
    </div>

    <div class="info-row" v-if="doctor.clinicName">
      ...
    </div>

  </div>
</aside>
        </div>
      </div>
    </template>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import axios from "axios";
import { useLang } from '../composables/useLang'
import { useTheme } from '../composables/useTheme'

const { t } = useLang()
const { isDark } = useTheme()
const route = useRoute();

const API_URL = "https://69e88ff255d62f3479794c5d.mockapi.io/api/maktab/odam";

const doctor    = ref({});
const loading   = ref(true);
const posts     = ref([]);
const title     = ref("");
const text      = ref("");
const activeTab = ref("about");

// Profil tahrirlash
const profileEditMode  = ref(false);
const savingProfile    = ref(false);
const profileError     = ref("");
const editSpeciality   = ref("");
const editPhone        = ref("");
const editWorkingHours = ref("");
const editClinicName   = ref("");
const editBio          = ref("");

// Avatar
const avatarSaving = ref(false);

// Post rasmi
const postImageBase64  = ref("");
const postImagePreview = ref("");
const postImageName    = ref("");

const MAX_IMAGE_BYTES = 700 * 1024;

const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

const isOwnerView = computed(() => !route.params.id);

const loadDoctor = async () => {
  if (route.params.id) {
    try {
      const res = await axios.get(`${API_URL}/${route.params.id}`);
      doctor.value = res.data;
    } catch (error) {
      console.log(error);
      doctor.value = {};
    }
  } else {
    doctor.value = JSON.parse(localStorage.getItem("user")) || {};
  }
  loading.value = false;
};

// ---- Profilni tahrirlash ----
const startProfileEdit = () => {
  profileError.value = "";
  editSpeciality.value   = doctor.value.speciality || "";
  editPhone.value        = doctor.value.phone || "";
  editWorkingHours.value = doctor.value.workingHours || "";
  editClinicName.value   = doctor.value.clinicName || "";
  editBio.value          = doctor.value.bio || doctor.value.description || "";
  profileEditMode.value = true;
};

const cancelProfileEdit = () => {
  profileEditMode.value = false;
  profileError.value = "";
};

const saveProfile = async () => {
  profileError.value = "";
  if (!doctor.value.id) {
    profileError.value = "Foydalanuvchi ID topilmadi";
    return;
  }
  try {
    savingProfile.value = true;
    const updated = {
      speciality:   editSpeciality.value.trim(),
      phone:        editPhone.value.trim(),
      workingHours: editWorkingHours.value.trim(),
      clinicName:   editClinicName.value.trim(),
      bio:          editBio.value.trim(),
    };
    await axios.put(`${API_URL}/${doctor.value.id}`, updated);
    doctor.value = { ...doctor.value, ...updated };
    localStorage.setItem("user", JSON.stringify(doctor.value));
    profileEditMode.value = false;
  } catch (error) {
    console.error("Profilni saqlashda xatolik:", error);
    profileError.value = "Saqlashda xatolik yuz berdi, qayta urinib ko'ring";
  } finally {
    savingProfile.value = false;
  }
};

// ---- Avatarni o'zgartirish ----
const handleAvatarSelect = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (file.size > MAX_IMAGE_BYTES) {
    profileError.value = "Rasm juda katta (max ~700KB). Kichikroq rasm tanlang.";
    e.target.value = "";
    return;
  }
  if (!doctor.value.id) return;
  try {
    avatarSaving.value = true;
    const base64 = await fileToBase64(file);
    await axios.put(`${API_URL}/${doctor.value.id}`, { avatar: base64 });
    doctor.value = { ...doctor.value, avatar: base64 };
    localStorage.setItem("user", JSON.stringify(doctor.value));
  } catch (error) {
    console.error("Avatarni saqlashda xatolik:", error);
    profileError.value = "Rasmni saqlashda xatolik yuz berdi";
  } finally {
    avatarSaving.value = false;
  }
};

// ---- Post rasmi ----
const handlePostImageSelect = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (file.size > MAX_IMAGE_BYTES) {
    profileError.value = "Rasm juda katta (max ~700KB). Kichikroq rasm tanlang.";
    e.target.value = "";
    return;
  }
  postImageName.value = file.name;
  postImageBase64.value = await fileToBase64(file);
  postImagePreview.value = postImageBase64.value;
};

const clearPostImage = () => {
  postImageBase64.value = "";
  postImagePreview.value = "";
  postImageName.value = "";
};

const addPost = () => {
  if (!title.value || !text.value) return;
  posts.value.push({
    id: Date.now(),
    title: title.value,
    text: text.value,
    image: postImageBase64.value || "",
  });
  title.value = "";
  text.value = "";
  clearPostImage();
};

const deletePost = (id) => {
  posts.value = posts.value.filter(p => p.id !== id);
};

onMounted(loadDoctor);
</script>

<style scoped>
/* ============ APPLE-STYLE TOKENS (Home bilan bir xil) ============ */
.doctor {
  --bg:          #ffffff;
  --bg2:         #fbfbfd;
  --surface:     #f5f5f7;
  --border:      rgba(0,0,0,0.08);
  --text:        #1d1d1f;
  --text-muted:  #6e6e73;
  --text-soft:   #424245;
  --accent:      #06c;
  --accent-l:    #2997ff;
  --danger:      #ff3b30;
  --shadow-sm:   rgba(0,0,0,0.04);
}
.doctor.dark {
  --bg:          #000000;
  --bg2:         #000000;
  --surface:     #1d1d1f;
  --border:      rgba(255,255,255,0.12);
  --text:        #f5f5f7;
  --text-muted:  #86868b;
  --text-soft:   #d2d2d7;
  --accent:      #2997ff;
  --accent-l:    #2997ff;
  --danger:      #ff453a;
  --shadow-sm:   rgba(0,0,0,0.4);
}

* { box-sizing: border-box; }

.doctor {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  transition: background 0.35s ease, color 0.35s ease;
  padding-bottom: 90px;
}

.reveal { animation: fadeUp 0.6s cubic-bezier(.16,1,.3,1); }
@keyframes fadeUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }

.state {
  display: flex; align-items: center; justify-content: center; gap: 12px;
  text-align: center; color: var(--text-muted); font-size: 15px; font-weight: 500;
  padding: 120px 0;
}
.loading-spinner {
  width: 18px; height: 18px; border-radius: 50%;
  border: 2.5px solid var(--border); border-top-color: var(--accent);
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ============ COVER ============ */
.cover {
  height: 200px;
  background: linear-gradient(135deg, var(--accent) 0%, var(--accent-l) 100%);
  position: relative;
}
.back-btn {
  position: absolute; top: 24px; left: 24px;
  display: inline-flex; align-items: center; gap: 6px;
  padding: 10px 20px; border-radius: 999px;
  background: rgba(255,255,255,0.18); backdrop-filter: blur(10px);
  border: 1px solid rgba(255,255,255,0.3);
  color: #fff; cursor: pointer; font-weight: 500; font-size: 14px;
  transition: background 0.2s ease;
}
.back-btn:hover { background: rgba(255,255,255,0.3); }

.doctor-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 32px;
}

/* ============ PROFILE HEADER ============ */
.profile-header {
  display: flex; align-items: flex-end; gap: 28px;
  margin-top: -60px; margin-bottom: 32px; flex-wrap: wrap;
  position: relative;
}
.profile-avatar {
  width: 128px; height: 128px; border-radius: 50%;
  overflow: hidden; flex-shrink: 0;
  background: var(--bg2);
  border: 5px solid var(--bg);
  box-shadow: 0 8px 24px var(--shadow-sm);
  position: relative;
}
.profile-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: top; }

.avatar-edit-btn {
  position: absolute; bottom: 2px; right: 2px;
  width: 34px; height: 34px; border-radius: 50%;
  background: var(--accent); color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; cursor: pointer; border: 3px solid var(--bg);
  transition: background 0.2s ease;
}
.avatar-edit-btn:hover { background: var(--accent-l); }
.mini-spinner {
  width: 13px; height: 13px; border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.4); border-top-color: #fff;
  animation: spin 0.8s linear infinite;
}

.profile-info { flex: 1; min-width: 220px; padding-bottom: 6px; }
.profile-eyebrow {
  font-size: 14px; font-weight: 600; color: var(--accent); margin: 0 0 4px;
}
.profile-info h2 {
  font-size: 28px; font-weight: 700; letter-spacing: -0.01em; color: var(--text); margin: 0 0 10px;
}
.profile-badges { display: flex; gap: 8px; flex-wrap: wrap; }
.badge {
  padding: 6px 14px; border-radius: 999px; font-size: 13px; font-weight: 600;
  background: var(--accent); color: #fff;
}
.badge--soft { background: var(--surface); color: var(--text-muted); border: 1px solid var(--border); }

.book-btn {
  padding: 12px 26px; border-radius: 980px; border: none;
  background: var(--accent); color: #fff; font-weight: 500; font-size: 15px;
  cursor: pointer; transition: background 0.2s ease;
}
.book-btn:hover { background: var(--accent-l); }
.book-btn--header { flex-shrink: 0; margin-bottom: 6px; }
.book-btn--full { width: 100%; margin-top: 16px; }

/* ============ LAYOUT ============ */
.layout {
  display: grid; grid-template-columns: 1fr 300px; gap: 24px; align-items: start;
}

/* TABS */
.tabs { display: flex; gap: 8px; margin-bottom: 20px; border-bottom: 1px solid var(--border); }
.tab-btn {
  padding: 12px 18px; border: none; background: none; cursor: pointer;
  font-size: 14.5px; font-weight: 600; color: var(--text-muted);
  border-bottom: 2px solid transparent; margin-bottom: -1px;
  transition: color 0.2s ease, border-color 0.2s ease;
}
.tab-btn:hover { color: var(--text); }
.tab-btn.active { color: var(--accent); border-color: var(--accent); }

.tab-panel { display: flex; flex-direction: column; gap: 18px; }

/* CARDS */
.detail-card {
  padding: 26px; border-radius: 22px;
  background: var(--surface); border: 1px solid var(--border);
  transition: box-shadow 0.25s ease;
}
.detail-card:hover { box-shadow: 0 14px 30px var(--shadow-sm); }
.detail-card h3 {
  font-size: 16px; font-weight: 700; color: var(--text); margin: 0 0 18px;
}

.card-head {
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px;
}
.card-head h3 { margin: 0; }

.edit-icon-btn {
  border: 1px solid var(--border); padding: 7px 14px; border-radius: 980px;
  background: transparent; color: var(--accent);
  font-size: 12.5px; font-weight: 600; cursor: pointer; transition: border-color 0.2s ease;
}
.edit-icon-btn:hover { border-color: var(--accent); }

.field-label {
  display: block; font-size: 12px; font-weight: 600; text-transform: uppercase;
  letter-spacing: 0.06em; color: var(--text-muted); margin: 0 0 6px;
}

.edit-actions { display: flex; gap: 10px; margin-top: 4px; }
.cancel-btn {
  border: 1px solid var(--border); padding: 12px 20px; border-radius: 980px;
  background: transparent; color: var(--text-muted);
  font-size: 14px; font-weight: 600; cursor: pointer; transition: border-color 0.2s ease;
}
.cancel-btn:hover { border-color: var(--text-muted); }

.error-msg { color: var(--danger); font-size: 13px; font-weight: 600; margin: 10px 0 0; }

/* IMAGE UPLOAD */
.file-label {
  display: flex; align-items: center; gap: 10px; margin-bottom: 14px; cursor: pointer;
}
.file-input { display: none; }
.file-btn {
  display: inline-block; padding: 9px 16px; border-radius: 980px;
  border: 1px solid var(--border); background: var(--bg);
  color: var(--accent); font-size: 13px; font-weight: 600;
  transition: border-color 0.2s ease;
}
.file-label:hover .file-btn { border-color: var(--accent); }
.file-name { font-size: 13px; color: var(--text-muted); }

.image-preview-wrap {
  display: flex; flex-direction: column; align-items: flex-start; gap: 8px; margin-bottom: 16px;
}
.image-preview {
  width: 100%; max-height: 200px; object-fit: cover;
  border-radius: 14px; border: 1px solid var(--border);
}
.post-image {
  width: 100%; max-height: 220px; object-fit: cover;
  border-radius: 14px; margin-bottom: 12px;
}

.about-text {
  font-size: 14.5px; color: var(--text-soft); line-height: 1.7; margin: 0;
}

.info-row {
  display: flex; justify-content: space-between; align-items: baseline;
  padding: 10px 0; border-bottom: 1px dashed var(--border);
  gap: 12px;
}
.info-row:last-child { border-bottom: none; padding-bottom: 0; }
.info-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); flex-shrink: 0; }
.info-value { font-size: 14px; font-weight: 500; color: var(--text); text-align: right; word-break: break-word; }

/* ADD POST CARD */
.form-input, .form-textarea {
  width: 100%;
  padding: 13px 16px;
  margin-bottom: 14px;
  border-radius: 14px;
  border: 1px solid var(--border);
  background: var(--bg);
  font-size: 14px;
  color: var(--text);
  font-family: inherit;
  transition: border-color 0.2s ease;
}
.form-textarea { resize: vertical; min-height: 100px; }
.form-input::placeholder, .form-textarea::placeholder { color: var(--text-muted); }
.form-input:focus, .form-textarea:focus { outline: none; border-color: var(--accent); }

.primary-btn {
  padding: 12px 24px; border: none; border-radius: 980px;
  color: #fff; font-weight: 500; font-size: 14px; cursor: pointer;
  background: var(--accent);
  transition: background 0.2s ease;
}
.primary-btn:hover { background: var(--accent-l); }

/* POSTS */
.posts-card .post {
  padding: 20px 0;
  border-bottom: 1px solid var(--border);
}
.posts-card .post:last-child { border-bottom: none; padding-bottom: 0; }
.posts-card .post:first-of-type { padding-top: 0; }
.post h4 { font-size: 16px; font-weight: 600; color: var(--text); margin: 0 0 8px; }
.post p { font-size: 14px; color: var(--text-soft); line-height: 1.6; margin: 0 0 12px; }

.delete-btn {
  padding: 9px 18px; border: none; border-radius: 980px;
  background: var(--danger); color: #fff; font-weight: 500; font-size: 13px;
  cursor: pointer; transition: opacity 0.2s ease;
}
.delete-btn:hover { opacity: 0.85; }

.empty-posts {
  text-align: center; padding: 50px 20px;
  border-radius: 18px; background: var(--surface); border: 1px solid var(--border);
  color: var(--text-muted); display: flex; flex-direction: column; gap: 8px; align-items: center;
}
.empty-posts span { font-size: 32px; }

/* ============ SIDEBAR ============ */
.sidebar { position: sticky; top: 24px; }
.sidebar-card {
  padding: 24px; border-radius: 22px;
  background: var(--surface); border: 1px solid var(--border);
}
.sidebar-card h3 { font-size: 15px; font-weight: 700; color: var(--text); margin: 0 0 16px; }

/* ============ RESPONSIVE ============ */
@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; }
  .sidebar { position: static; order: -1; }
}

@media (max-width: 768px) {
  .doctor-container { padding: 0 18px; }
  .cover { height: 150px; }
  .profile-header { margin-top: -48px; flex-direction: column; align-items: center; text-align: center; }
  .profile-avatar { width: 104px; height: 104px; }
  .profile-info h2 { font-size: 22px; }
  .profile-badges { justify-content: center; }
  .book-btn--header { width: 100%; }
}
</style>