<template>
  <div class="doctor" :class="{ dark: isDark }">

    <div v-if="loading" class="state">
      <span class="loading-spinner"></span>
      {{ t.doctor.loading }}
    </div>

    <template v-else>

      <div class="doctor-container">

        <button class="back-link" @click="$router.back()">
          ← {{ t.common?.back || "Ortga" }}
        </button>

        <div class="layout">

          <!-- MAIN COLUMN -->
          <div class="main-col">

            <!-- DOCTOR CARD -->
            <section class="doctor-card reveal">
              <div class="doctor-card__avatar" :class="{ editable: isOwnerView }">
                <img
                  :src="doctor.avatar"
                  :alt="doctor.name"
                  @error="$event.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name || '')}&background=eef2ff&color=2563eb&size=300`"
                />
                <label v-if="isOwnerView" class="avatar-edit-btn">
                  <input type="file" accept="image/*" class="file-input" @change="handleAvatarSelect" />
                  <Icon v-if="!avatarSaving" name="edit" :size="16" />
                  <span v-else class="mini-spinner"></span>
                </label>
              </div>

              <div class="doctor-card__info">
                <h1>{{ doctor.name }}</h1>
                <p class="doctor-card__meta">
                  <span class="meta-spec">{{ doctor.speciality || t.doctor.defaultSpec }}</span>
                  <span v-if="doctor.experience" class="meta-divider">|</span>
                  <span v-if="doctor.experience" class="meta-exp"> {{ doctor.experience }} {{ t.doctor.experienceSuffix }}</span>
                </p>
                <p v-if="doctor.id" class="doctor-card__id">ID: {{ doctor.id }}</p>
              </div>
            </section>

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
              <button
                class="tab-btn"
                :class="{ active: activeTab === 'ratings' }"
                @click="activeTab = 'ratings'"
              ><Icon name="star" :size="15" class="inline-icon" /> Reytinglar ({{ doctorRatings.length }})</button>
              <button
                class="tab-btn"
                :class="{ active: activeTab === 'comments' }"
                @click="activeTab = 'comments'"
              ><Icon name="chat" :size="16" class="inline-icon" /> Izohlar ({{ doctorComments.length }})</button>
            </div>

            <!-- ABOUT TAB -->
            <div v-show="activeTab === 'about'" class="tab-panel reveal">

              <!-- VIEW MODE -->
              <template v-if="!profileEditMode">
                <section class="detail-card">
                  <div class="card-head">
                    <h2 class="block-title">{{ t.doctor.profileTitle }}</h2>
                    <button v-if="isOwnerView" class="edit-icon-btn" @click="startProfileEdit"><Icon name="edit" :size="15" class="inline-icon" /> Tahrirlash</button>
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
                  <h2 class="block-title">{{ t.doctor.aboutTitle }}</h2>
                  <p class="about-text">{{ doctor.bio || doctor.description }}</p>
                </section>
              </template>

              <!-- EDIT MODE -->
              <template v-else>
                <section class="detail-card">
                  <div class="card-head">
                    <h2 class="block-title"><Icon name="edit" :size="18" class="inline-icon" /> {{ t.doctor.profileTitle }}</h2>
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
                <h2 class="block-title"> {{ t.doctor.addPostTitle }}</h2>
                <input v-model="title" :placeholder="t.doctor.titlePlaceholder" class="form-input" />
                <textarea v-model="text" :placeholder="t.doctor.textPlaceholder" class="form-textarea"></textarea>

                <label class="file-label">
                  <input type="file" accept="image/*" class="file-input" @change="handlePostImageSelect" />
                  <span class="file-btn"> Rasm tanlash</span>
                  <span v-if="postImageName" class="file-name">{{ postImageName }}</span>
                </label>
                <div v-if="postImagePreview" class="image-preview-wrap">
                  <img :src="postImagePreview" class="image-preview" />
                  <button class="cancel-btn" @click="clearPostImage"><Icon name="x" :size="14" class="inline-icon" /> Rasmni olib tashlash</button>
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

            <!-- RATINGS TAB -->
            <div v-show="activeTab === 'ratings'" class="tab-panel reveal">
              <section class="detail-card">
                <div class="card-head">
                  <h2 class="block-title"><Icon name="star" :size="18" class="inline-icon" /> Reytinglar va Sharhlar</h2>
                </div>

                <!-- NEW RATING FORM (faqat owner emas bo'lsa) -->
                <div v-if="!isOwnerView" class="rating-form" style="background: var(--surface); padding: 20px; border-radius: 12px; margin-bottom: 20px;">
                  <h3 style="margin-top: 0; color: var(--text); font-size: 15px;">Reyting qoldiring</h3>
                  
                  <div v-if="!currentUserId.value" style="display: flex; gap: 8px; margin-bottom: 10px;">
                    <input v-model="guestName" placeholder="Ismingiz (ixtiyoriy)" class="form-input" style="flex:1; padding:8px;" />
                    <input v-model="guestEmail" placeholder="Email (ixtiyoriy)" class="form-input" style="flex:1; padding:8px;" />
                  </div>

                  <div style="margin-bottom: 12px;">
                    <label style="font-size: 13px; color: var(--text-muted); display: block; margin-bottom: 8px;">Reyting (1-5 yulduz)</label>
                    <div style="display: flex; gap: 8px;">
                      <button
                        v-for="n in 5"
                        :key="n"
                        @click="newRating.stars = n"
                        style="
                          border: none;
                          background: none;
                          padding: 2px;
                          color: #ff9f0a;
                          cursor: pointer;
                          opacity: n <= newRating.stars ? 1 : 0.3;
                          transition: opacity 0.2s;
                        "
                      ><Icon name="star" :size="22" /></button>
                    </div>
                  </div>

                  <textarea
                    v-model="newRating.review"
                    placeholder="Fikringiz (ixtiyoriy)..."
                    style="width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: 8px; font-family: inherit; font-size: 14px; min-height: 60px; resize: vertical;"
                  ></textarea>

                  <button
                    @click="submitRating"
                    :disabled="newRatingSending || newRating.stars === 0"
                    style="
                      width: 100%;
                      margin-top: 12px;
                      padding: 10px;
                      background: var(--accent);
                      color: #fff;
                      border: none;
                      border-radius: 8px;
                      cursor: pointer;
                      opacity: newRatingSending || newRating.stars === 0 ? 0.6 : 1;
                      font-weight: 600;
                      transition: opacity 0.2s;
                    "
                  >{{ newRatingSending ? "Yuborilmoqda..." : "Reyting qo'shish" }}</button>
                  <p v-if="ratingError" style="color: #ef4444; font-size: 13px; margin-top: 8px;">{{ ratingError }}</p>
                  <p v-if="ratingSaved" style="color: #34c759; font-size: 13px; margin-top: 8px; display:flex; align-items:center; gap:6px;"><Icon name="check-circle" :size="15" /> Reyting saqlandi! Admin tasdiqlash uchun kutilmoqda.</p>
                </div>

                <!-- RATINGS LIST -->
                <div v-if="doctorRatings.length">
                  <div v-for="rating in doctorRatings" :key="rating.id" style="padding: 16px 0; border-bottom: 1px solid var(--border);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                      <h4 style="margin: 0; color: var(--text); font-weight: 600;">{{ rating.userName }}</h4>
                      <div style="display: flex; gap: 2px;">
                        <Icon v-for="n in 5" :key="n" name="star" :size="14" :style="{ color: n <= rating.stars ? '#ff9f0a' : '#cbd5e1' }" />
                      </div>
                    </div>
                    <p style="margin: 0 0 8px; color: var(--text-muted); font-size: 13px;">{{ rating.userEmail }}</p>
                    <p style="margin: 0; color: var(--text); line-height: 1.5;">{{ rating.review || "(Izohsiz)" }}</p>
                    <p v-if="!rating.approved" style="margin-top: 8px; color: #b45309; font-size: 12px;">⏳ Tasdiqlash kutilmoqda</p>
                  </div>
                </div>
                <p v-else style="text-align: center; color: var(--text-muted); padding: 20px 0;">Hozircha reytinglar yo'q</p>
              </section>
            </div>

            <!-- COMMENTS TAB -->
            <div v-show="activeTab === 'comments'" class="tab-panel reveal">
              <section class="detail-card">
                <div class="card-head">
                  <h2 class="block-title"><Icon name="chat" :size="18" class="inline-icon" /> Izohlar</h2>
                </div>

                <!-- NEW COMMENT FORM (faqat owner emas bo'lsa) -->
                <div v-if="!isOwnerView" style="background: var(--surface); padding: 20px; border-radius: 12px; margin-bottom: 20px;">
                  <h3 style="margin-top: 0; color: var(--text); font-size: 15px;">Izoh qoldiring</h3>
                  <div v-if="!currentUserId.value" style="display: flex; gap: 8px; margin-bottom: 10px;">
                    <input v-model="guestName" placeholder="Ismingiz (ixtiyoriy)" class="form-input" style="flex:1; padding:8px;" />
                    <input v-model="guestEmail" placeholder="Email (ixtiyoriy)" class="form-input" style="flex:1; padding:8px;" />
                  </div>
                  
                  <textarea
                    v-model="newComment.text"
                    placeholder="Fikringiz..."
                    style="width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: 8px; font-family: inherit; font-size: 14px; min-height: 80px; resize: vertical;"
                  ></textarea>

                  <button
                    @click="submitComment"
                    :disabled="newCommentSending || !newComment.text.trim()"
                    style="
                      width: 100%;
                      margin-top: 12px;
                      padding: 10px;
                      background: var(--accent);
                      color: #fff;
                      border: none;
                      border-radius: 8px;
                      cursor: pointer;
                      opacity: newCommentSending || !newComment.text.trim() ? 0.6 : 1;
                      font-weight: 600;
                      transition: opacity 0.2s;
                    "
                  >{{ newCommentSending ? "Yuborilmoqda..." : "Izoh yuborish" }}</button>
                  <p v-if="commentError" style="color: #ef4444; font-size: 13px; margin-top: 8px;">{{ commentError }}</p>
                  <p v-if="commentSaved" style="color: #34c759; font-size: 13px; margin-top: 8px; display:flex; align-items:center; gap:6px;"><Icon name="check-circle" :size="15" /> Izoh saqlandi! Admin tasdiqlash uchun kutilmoqda.</p>
                </div>

                <!-- COMMENTS LIST -->
                <div v-if="doctorComments.length">
                  <div v-for="comment in doctorComments" :key="comment.id" style="padding: 16px 0; border-bottom: 1px solid var(--border);">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                      <h4 style="margin: 0; color: var(--text); font-weight: 600;">{{ comment.userName }}</h4>
                    </div>
                    <p style="margin: 0 0 8px; color: var(--text-muted); font-size: 13px;">{{ comment.userEmail }}</p>
                    <p style="margin: 0; color: var(--text); line-height: 1.5;">{{ comment.text }}</p>
                    <p v-if="!comment.approved" style="margin-top: 8px; color: #b45309; font-size: 12px;">⏳ Tasdiqlash kutilmoqda</p>
                  </div>
                </div>
                <p v-else style="text-align: center; color: var(--text-muted); padding: 20px 0;">Hozircha izohlar yo'q</p>
              </section>
            </div>

          </div>

          <!-- SIDEBAR -->
          <aside class="sidebar reveal">
            <div class="sidebar-card">
              <h3>Klinika ma'lumotlari</h3>

              <div class="info-row" v-if="doctor.clinicName">
                <span class="info-label">KLINIKA</span>
                <span class="info-value">{{ doctor.clinicName }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">{{ t.doctor.scheduleLabel }}</span>
                <span class="info-value">{{ doctor.workingHours || t.doctor.scheduleDefault }}</span>
              </div>
              <div class="info-row" v-if="doctor.phone">
                <span class="info-label">TELEFON</span>
                <span class="info-value">{{ doctor.phone }}</span>
              </div>

              <div v-if="!isOwnerView" class="sidebar-actions">
                <button
                  class="btn btn--primary"
                  :disabled="bookingSending"
                  @click="handleBookClick"
                > {{ bookingSending ? "Yuborilmoqda..." : t.doctor.bookBtn }}</button>

                <button class="btn btn--outline" @click="$router.back()">
                  Klinika tafsilotlarini ko'rish
                </button>
              </div>
            </div>
          </aside>

        </div>

        <!-- BOTTOM CTA -->
        <section v-if="!isOwnerView" class="bottom-cta reveal">
          <h2>Rejalashtirishga tayyormisiz?</h2>
          <p>To'g'ridan-to'g'ri klinika bilan bog'laning</p>
          <div class="bottom-cta__actions">
            <button
              class="cta-btn cta-btn--light"
              :disabled="bookingSending"
              @click="handleBookClick"
            > {{ bookingSending ? "Yuborilmoqda..." : t.doctor.bookBtn }}</button>
            <button class="cta-btn cta-btn--outline" @click="$router.back()">
              Klinika tafsilotlarini ko'rish
            </button>
          </div>
        </section>

      </div>
    </template>

    <!-- QABULGA YOZILISH MODALI -->
    <div v-if="bookingModal.show" class="modal-overlay" @click.self="closeBookingModal">
      <div class="modal-box">
        <!-- Login bo'lgan user uchun: tasdiqlash -->
        <template v-if="bookingModal.mode === 'confirm'">
          <h3>Qabulga yozilish</h3>
          <p>{{ doctor.name }} / {{ doctor.speciality }} uchun qabulga yozilmoqchisiz?</p>
          <p style="font-size: 13px; color: var(--text-muted); margin-top: 12px;">
            Admin tez orada sizga telefon orqali bog'lanadi
          </p>
          <div style="display: flex; gap: 12px; margin-top: 20px;">
            <button class="primary-btn modal-ok-btn" style="flex: 1; background: var(--accent);" @click="confirmBooking">Tasdiqlash</button>
            <button class="primary-btn modal-ok-btn" style="flex: 1; background: #94a3b8;" @click="closeBookingModal">Bekor qilish</button>
          </div>
        </template>

        <!-- Login bo'lmagan user uchun: telefon so'rash -->
        <template v-else-if="bookingModal.mode === 'phone'">
          <h3>Telefon raqamingizni kiriting</h3>
          <p style="font-size: 14px; color: var(--text-muted); margin-bottom: 16px;">
            Qabulga yozilish uchun telefon raqamingiz kerak. Admin sizga bog'lanadi.
          </p>
          <input 
            v-model="bookingPhone"
            type="tel"
            placeholder="+998 90 123-45-67"
            style="
              width: 100%;
              padding: 12px;
              border: 1px solid var(--border);
              border-radius: 10px;
              font-size: 15px;
              margin-bottom: 8px;
            "
          />
          <p v-if="bookingPhoneError" style="color: #ef4444; font-size: 13px; margin-bottom: 12px;">{{ bookingPhoneError }}</p>
          <div style="display: flex; gap: 12px;">
            <button 
              :disabled="bookingSending"
              class="primary-btn modal-ok-btn" 
              style="flex: 1; background: var(--accent);"
              @click="submitBookingWithPhone"
            >{{ bookingSending ? "Yuborilmoqda..." : "Yuborish" }}</button>
            <button class="primary-btn modal-ok-btn" style="flex: 1; background: #94a3b8;" @click="closeBookingModal">Bekor qilish</button>
          </div>
        </template>

        <!-- Muvaffaqiyat xabari -->
        <template v-else-if="bookingModal.mode === 'success'">
          <h3>So'rov yuborildi!</h3>
          <p>Admin tez orada sizga telefon orqali bog'lanadi. Rahmat!</p>
          <button class="primary-btn modal-ok-btn" @click="closeBookingModal">OK</button>
        </template>

        <!-- Xatolik -->
        <template v-else>
          <h3>Xatolik</h3>
          <p>So'rovni yuborib bo'lmadi, birozdan so'ng qaytadan urinib ko'ring.</p>
          <button class="primary-btn modal-ok-btn" @click="closeBookingModal">OK</button>
        </template>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import axios from "axios";
import { useLang } from '../composables/useLang'
import { useTheme } from '../composables/useTheme'
import Icon from '../components/Icon.vue'

const { t } = useLang()
const { isDark } = useTheme()
const route = useRoute();
const router = useRouter();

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

// === REYTINGLAR VA IZOHLAR ===
const doctorRatings = ref([]);
const doctorComments = ref([]);

const newRating = ref({
  stars: 0,
  review: ""
});
const newRatingSending = ref(false);
const ratingError = ref("");
const ratingSaved = ref(false);

const newComment = ref({
  text: ""
});
const newCommentSending = ref(false);
const commentError = ref("");
const commentSaved = ref(false);

// Guest inputs (for non-logged users)
const guestName = ref('')
const guestEmail = ref('')

const currentUserId = computed(() => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  return user.id || null;
})

const currentUserName = computed(() => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  return user.name || "Noma'lum";
})

const currentUserEmail = computed(() => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  return user.email || "noname@example.com";
})

const loadRatingsAndComments = async () => {
  try {
    const res = await axios.get(API_URL);
    const data = res.data;
    const doctorId = route.params.id || doctor.value.id;
    
    // Faqat tasdiqlangan reytinglar va izohlar ko'rsatiladi
    doctorRatings.value = data
      .filter(item => item.type === "rating" && item.targetName === (doctor.value.name || ""))
      .sort((a, b) => new Date(b.ratedAt) - new Date(a.ratedAt));
    
    doctorComments.value = data
      .filter(item => item.type === "comment" && item.page === "Doctor")
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    console.error("Reytinglar yuklanmadi:", error);
  }
};

const submitRating = async () => {
  if (newRating.value.stars === 0) {
    ratingError.value = "Reyting tanlang";
    return;
  }

  newRatingSending.value = true;
  ratingError.value = "";
  try {
    const userName = currentUserId.value ? currentUserName.value : (guestName.value.trim() || 'Noma\'lum')
    const userEmailVal = currentUserId.value ? currentUserEmail.value : (guestEmail.value.trim() || '')

    await axios.post(API_URL, {
      type: "rating",
      ratingType: "doctor",
      targetName: doctor.value.name,
      userName,
      userEmail: userEmailVal,
      stars: newRating.value.stars,
      review: newRating.value.review.trim(),
      ratedAt: new Date().toISOString(),
      approved: false
    });
    ratingSaved.value = true;
    newRating.value = { stars: 0, review: "" };
    // clear guest fields after submit
    guestName.value = ''
    guestEmail.value = ''
    setTimeout(() => { ratingSaved.value = false; }, 2000);
    await loadRatingsAndComments();
  } catch (error) {
    console.error("Reyting qo'shilmadi:", error);
    ratingError.value = "Reyting qo'shilmadi, qayta urinib ko'ring";
  } finally {
    newRatingSending.value = false;
  }
};

const submitComment = async () => {
  if (!newComment.value.text.trim()) {
    commentError.value = "Izoh matni bo'sh";
    return;
  }

  newCommentSending.value = true;
  commentError.value = "";
  try {
    const userName = currentUserId.value ? currentUserName.value : (guestName.value.trim() || 'Noma\'lum')
    const userEmailVal = currentUserId.value ? currentUserEmail.value : (guestEmail.value.trim() || '')

    await axios.post(API_URL, {
      type: "comment",
      userName,
      userEmail: userEmailVal,
      page: "Doctor",
      text: newComment.value.text.trim(),
      createdAt: new Date().toISOString(),
      approved: false
    });
    commentSaved.value = true;
    newComment.value = { text: "" };
    // clear guest fields after submit
    guestName.value = ''
    guestEmail.value = ''
    setTimeout(() => { commentSaved.value = false; }, 2000);
    await loadRatingsAndComments();
  } catch (error) {
    console.error("Izoh qo'shilmadi:", error);
    commentError.value = "Izoh qo'shilmadi, qayta urinib ko'ring";
  } finally {
    newCommentSending.value = false;
  }
};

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

// ---- QABULGA YOZILISH ----
const bookingSending = ref(false);
const bookingModal = ref({ show: false, mode: "success" }); // mode: 'confirm' | 'phone' | 'success' | 'error'
const bookingPhone = ref("");
const bookingPhoneError = ref("");

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
}

function validateBookingPhone(ph) {
  if (!ph) return false;
  const cleaned = ph.replace(/[^0-9+]/g, "");
  return /^\+?\d{9,13}$/.test(cleaned);
}

const handleBookClick = () => {
  // Redirect to full booking form (no forced login)
  router.push({ name: 'BookingForm', query: { doctorId: doctor.value.id } })
};

const submitBookingWithPhone = async () => {
  bookingPhoneError.value = "";
  if (!validateBookingPhone(bookingPhone.value)) {
    bookingPhoneError.value = "Telefon raqamini to'g'ri kiriting";
    return;
  }

  bookingSending.value = true;
  try {
    await axios.post(API_URL, {
      type: "doctor_booking",
      userName: "Noma'lum",
      userPhone: bookingPhone.value,
      doctorName: doctor.value.name || "",
      doctorSpeciality: doctor.value.speciality || "",
      clinicName: doctor.value.clinicName || "",
      requestedAt: new Date().toISOString(),
    });
    bookingModal.value = { show: true, mode: "success" };
    bookingPhone.value = "";
  } catch (error) {
    console.error("Booking yuborilmadi:", error);
    bookingModal.value = { show: true, mode: "error" };
  } finally {
    bookingSending.value = false;
  }
};

const confirmBooking = async () => {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  bookingSending.value = true;
  try {
    await axios.post(API_URL, {
      type: "doctor_booking",
      userId: currentUser.id,
      userName: currentUser.name || "",
      userEmail: currentUser.email || "",
      userPhone: currentUser.phone || "",
      doctorId: doctor.value.id,
      doctorName: doctor.value.name || "",
      doctorSpeciality: doctor.value.speciality || "",
      clinicName: doctor.value.clinicName || "",
      requestedAt: new Date().toISOString(),
    });
    bookingModal.value = { show: true, mode: "success" };
  } catch (error) {
    console.error("Booking yuborilmadi:", error);
    bookingModal.value = { show: true, mode: "error" };
  } finally {
    bookingSending.value = false;
  }
};

const closeBookingModal = () => {
  bookingModal.value.show = false;
  bookingPhone.value = "";
  bookingPhoneError.value = "";
};

onMounted(async () => {
  await loadDoctor();
  await loadRatingsAndComments();
});
</script>

<style scoped>
/* ============ APPLE-STYLE TOKENS — Home.vue bilan bir xil ============ */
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
  --surface:     #1c1c1e;
  --border:      rgba(255,255,255,0.12);
  --text:        #f5f5f7;
  --text-muted:  #98989d;
  --text-soft:   #d1d1d6;
  --accent:      #2997ff;
  --accent-l:    #5cb3ff;
  --danger:      #ff453a;
  --shadow-sm:   rgba(0,0,0,0.5);
}

* { box-sizing: border-box; }

.inline-icon { vertical-align: -3px; margin-right: 4px; }

.doctor {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  transition: background 0.3s ease, color 0.3s ease;
  padding: 24px 0 60px;
}

.reveal { animation: fadeUp 0.5s ease; }
@keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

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

.doctor-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 24px;
}

/* ============ BACK LINK ============ */
.back-link {
  display: inline-flex; align-items: center; gap: 6px;
  border: none; background: none; cursor: pointer;
  color: var(--accent); font-weight: 600; font-size: 14.5px;
  padding: 0; margin-bottom: 18px;
}
.back-link:hover { text-decoration: underline; }

/* ============ LAYOUT ============ */
.layout {
  display: grid; grid-template-columns: 1fr 300px; gap: 24px; align-items: start;
}

/* ============ DOCTOR CARD ============ */
.doctor-card {
  display: flex; align-items: center; gap: 22px;
  padding: 26px 28px; border-radius: 16px;
  background: var(--surface); border: 1px solid var(--border);
  border-left: 4px solid var(--accent);
  box-shadow: 0 4px 18px var(--shadow-sm);
  margin-bottom: 22px;
  flex-wrap: wrap;
}
.doctor-card__avatar {
  width: 110px; height: 110px; border-radius: 50%;
  overflow: hidden; flex-shrink: 0; position: relative;
  background: var(--bg2); border: 1px solid var(--border);
}
.doctor-card__avatar img { width: 100%; height: 100%; object-fit: cover; object-position: top; }

.avatar-edit-btn {
  position: absolute; bottom: 0; right: 0;
  width: 30px; height: 30px; border-radius: 50%;
  background: var(--accent); color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; cursor: pointer; border: 2px solid var(--surface);
  transition: background 0.2s ease;
}
.avatar-edit-btn:hover { background: var(--accent-l); }
.mini-spinner {
  width: 12px; height: 12px; border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.4); border-top-color: #fff;
  animation: spin 0.8s linear infinite;
}

.doctor-card__info { flex: 1; min-width: 220px; }
.doctor-card__info h1 {
  font-size: 26px; font-weight: 800; letter-spacing: -0.01em; color: var(--text); margin: 0 0 8px;
}
.doctor-card__meta {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  font-size: 15px; margin: 0 0 4px;
}
.meta-spec { color: var(--accent); font-weight: 700; }
.meta-divider { color: var(--border); }
.meta-exp { color: var(--text-muted); font-weight: 500; }
.doctor-card__id { font-size: 12.5px; color: var(--text-muted); margin: 2px 0 0; }

/* TABS */
.tabs { display: flex; gap: 8px; margin-bottom: 18px; border-bottom: 1px solid var(--border); }
.tab-btn {
  padding: 11px 16px; border: none; background: none; cursor: pointer;
  font-size: 14.5px; font-weight: 600; color: var(--text-muted);
  border-bottom: 2px solid transparent; margin-bottom: -1px;
  transition: color 0.2s ease, border-color 0.2s ease;
}
.tab-btn:hover { color: var(--text); }
.tab-btn.active { color: var(--accent); border-color: var(--accent); }

.tab-panel { display: flex; flex-direction: column; gap: 16px; }

/* CARDS */
.detail-card {
  padding: 24px; border-radius: 16px;
  background: var(--surface); border: 1px solid var(--border);
}
.block-title {
  font-size: 18px; font-weight: 700; color: var(--text); margin: 0 0 16px;
}

.card-head {
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;
}
.card-head .block-title { margin: 0; }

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
  border: 1px solid var(--border); background: var(--bg2);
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
  padding: 12px 15px;
  margin-bottom: 14px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--bg2);
  font-size: 14px;
  color: var(--text);
  font-family: inherit;
  transition: border-color 0.2s ease;
}
.form-textarea { resize: vertical; min-height: 100px; }
.form-input::placeholder, .form-textarea::placeholder { color: var(--text-muted); }
.form-input:focus, .form-textarea:focus { outline: none; border-color: var(--accent); }

.primary-btn {
  padding: 12px 22px; border: none; border-radius: 980px;
  color: #fff; font-weight: 600; font-size: 14px; cursor: pointer;
  background: var(--accent);
  transition: background 0.2s ease;
}
.primary-btn:hover { background: var(--accent-l); }

/* POSTS */
.posts-card .post {
  padding: 18px 0;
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
  text-align: center; padding: 46px 20px;
  border-radius: 16px; background: var(--surface); border: 1px solid var(--border);
  color: var(--text-muted); display: flex; flex-direction: column; gap: 8px; align-items: center;
}
.empty-posts span { font-size: 30px; }

/* ============ SIDEBAR ============ */
.sidebar { position: sticky; top: 24px; }
.sidebar-card {
  padding: 22px; border-radius: 16px;
  background: var(--surface); border: 1px solid var(--border);
  box-shadow: 0 4px 18px var(--shadow-sm);
}
.sidebar-card h3 {
  font-size: 13px; font-weight: 700; letter-spacing: 0.02em; color: var(--text); margin: 0 0 14px;
}

.sidebar-actions { display: flex; flex-direction: column; gap: 10px; margin-top: 16px; }
.btn {
  display: block; width: 100%; text-align: center;
  padding: 12px 18px; border-radius: 12px; border: none;
  font-weight: 600; font-size: 14px; cursor: pointer;
  text-decoration: none; box-sizing: border-box;
  transition: background 0.2s ease, opacity 0.2s ease;
  font-family: inherit;
}
.btn--primary { background: var(--accent); color: #fff; }
.btn--primary:hover { background: var(--accent-l); }
.btn--primary:disabled { opacity: .6; cursor: not-allowed; }
.btn--outline { background: var(--bg2); color: var(--text-soft); border: 1px solid var(--border); }
.btn--outline:hover { border-color: var(--accent); color: var(--accent); }

/* ============ BOTTOM CTA ============ */
.bottom-cta {
  margin-top: 34px; padding: 34px 30px; border-radius: 20px; text-align: center;
  background: linear-gradient(135deg, var(--accent) 0%, var(--accent-l) 100%);
  color: #fff;
}
.bottom-cta h2 { font-size: 22px; font-weight: 700; margin: 0 0 6px; }
.bottom-cta p { font-size: 14.5px; opacity: 0.9; margin: 0 0 22px; }
.bottom-cta__actions { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
.cta-btn {
  padding: 12px 24px; border-radius: 980px; font-weight: 700; font-size: 14.5px;
  cursor: pointer; text-decoration: none; transition: opacity 0.2s ease;
  font-family: inherit; border: none;
}
.cta-btn--light { background: #fff; color: var(--accent); }
.cta-btn--light:hover { opacity: 0.9; }
.cta-btn--light:disabled { opacity: .6; cursor: not-allowed; }
.cta-btn--outline { background: transparent; color: #fff; border: 1.5px solid rgba(255,255,255,0.7); }
.cta-btn--outline:hover { background: rgba(255,255,255,0.12); }

/* ============ QABULGA YOZILISH MODALI ============ */
.modal-overlay {
  position: fixed; inset: 0; z-index: 100;
  background: rgba(15,23,42,0.45);
  display: flex; align-items: center; justify-content: center;
  padding: 20px;
  animation: fadeUp 0.2s ease;
}
.modal-box {
  width: 100%; max-width: 360px;
  background: var(--surface); border: 1px solid var(--border);
  border-radius: 18px; padding: 26px;
  text-align: center;
  box-shadow: 0 20px 50px rgba(0,0,0,0.25);
}
.modal-box h3 { font-size: 18px; font-weight: 700; color: var(--text); margin: 0 0 10px; }
.modal-box p { font-size: 14.5px; color: var(--text-muted); line-height: 1.6; margin: 0 0 20px; }
.modal-ok-btn { width: 100%; }

/* ============ RESPONSIVE ============ */
@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; }
  .sidebar { position: static; order: -1; }
}

@media (max-width: 768px) {
  .doctor-container { padding: 0 16px; }
  .doctor-card { flex-direction: column; text-align: center; padding: 22px; }
  .doctor-card__meta { justify-content: center; }
  .doctor-card__info h1 { font-size: 22px; }
  .bottom-cta { padding: 28px 20px; }
}
</style>