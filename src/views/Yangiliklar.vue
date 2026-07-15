<template>
  <div class="news-page" :class="{ dark: isDark }">

    <!-- HERO -->
    <section class="hero">
      <p class="hero-eyebrow">ClinicMS</p>
      <h1 class="hero-title">{{ t.news.title }}</h1>
      <p class="hero-desc">{{ t.news.subtitle }}</p>
    </section>

    <!-- PAGE-LEVEL ERROR -->
    <div v-if="pageError" class="page-error reveal">
      <p>{{ pageError }}</p>
    </div>

    <!-- ADMIN FORM -->
    <section v-if="isAdmin" class="form-panel reveal">
      <h2 class="section-label">{{ t.news.addBtn }}</h2>
      <div class="form-card">
        <input v-model="title" :placeholder="t.news.titlePlaceholder" class="field" />
        <textarea v-model="text" :placeholder="t.news.textPlaceholder" class="field" rows="4"></textarea>

        <label class="file-label">
          <input type="file" accept="image/*" class="file-input" @change="handleImageSelect" />
          <span class="file-btn"><Icon name="image" :size="16" class="inline-icon" /> Rasm tanlash</span>
          <span v-if="imageName" class="file-name">{{ imageName }}</span>
        </label>
        <div v-if="imagePreview" class="image-preview-wrap">
          <img :src="imagePreview" class="image-preview" />
          <button class="btn-cancel" @click="clearImage"><Icon name="x" :size="14" class="inline-icon" /> Rasmni olib tashlash</button>
        </div>

        <button class="btn-primary" :disabled="saving" @click="addNews">
          {{ saving ? (t.common.loading || "Saqlanmoqda...") : t.news.addBtn }}
        </button>
        <p v-if="errorMsg" class="error-msg">{{ errorMsg }}</p>
      </div>
    </section>

    <!-- FOUND COUNT -->
    <div v-if="news.length" class="found-count reveal">
      <h3>{{ news.length }} ta yangilik</h3>
    </div>

    <!-- NEWS GRID -->
    <div class="grid reveal">

      <div class="card" v-for="item in news" :key="item.id">

        <!-- VIEW MODE -->
        <div v-if="editId !== item.id" class="card-content">
          <img v-if="item.image" :src="item.image" class="card-image" />
          <div class="card-tag">Yangilik</div>
          <h3>{{ item.title }}</h3>
          <p>{{ item.text }}</p>
          <div class="actions" v-if="isAdmin">
            <button class="btn-edit" @click="startEdit(item)"><Icon name="edit" :size="14" class="inline-icon" /> Tahrirlash</button>
            <button class="btn-del" :disabled="savingId === item.id" @click="deleteNews(item.id)"><Icon name="x" :size="14" class="inline-icon" /> O'chirish</button>
          </div>
        </div>

        <!-- EDIT MODE -->
        <div v-else class="card-content">
          <div class="card-tag edit-tag">Tahrirlash</div>
          <input v-model="editTitle" class="field" />
          <textarea v-model="editText" class="field" rows="4"></textarea>

          <label class="file-label">
            <input type="file" accept="image/*" class="file-input" @change="handleEditImageSelect" />
            <span class="file-btn"><Icon name="image" :size="16" class="inline-icon" /> Rasmni almashtirish</span>
          </label>
          <div v-if="editImagePreview" class="image-preview-wrap">
            <img :src="editImagePreview" class="image-preview" />
            <button class="btn-cancel" @click="clearEditImage"><Icon name="x" :size="14" class="inline-icon" /> Rasmni olib tashlash</button>
          </div>

          <div class="actions">
            <button class="btn-primary btn-primary--sm" :disabled="savingId === item.id" @click="saveEdit(item.id)">
              {{ savingId === item.id ? "Saqlanmoqda..." : t.news.saveBtn }}
            </button>
            <button class="btn-cancel" @click="cancelEdit">Bekor</button>
          </div>
          <p v-if="errorMsg && editId === item.id" class="error-msg">{{ errorMsg }}</p>
        </div>

      </div>

      <!-- EMPTY -->
      <div v-if="!loadingNews && news.length === 0" class="empty-state">
        <Icon name="news" :size="42" />
        <h3>Hozircha yangiliklar yo'q</h3>
        <p>Tez orada yangiliklar qo'shiladi.</p>
      </div>

      <!-- LOADING -->
      <div v-if="loadingNews" class="empty-state">
        <span class="loading-spinner"></span>
        <h3>{{ t.common.loading || "Yuklanmoqda..." }}</h3>
      </div>

    </div>

    <!-- FOOTER -->
    <footer class="footer">
      <div class="footer-inner">
        <div class="footer-brand">
          <span class="footer-logo">ClinicMS</span>
          <p class="footer-desc">{{ t.news.subtitle }}</p>
        </div>
        <div class="footer-links">
          <span class="footer-heading">Sahifalar</span>
          <router-link to="/">{{ t.nav.home }}</router-link>
          <router-link to="/doctors">{{ t.nav.doctors }}</router-link>
          <router-link to="/about">{{ t.nav.about }}</router-link>
          <router-link to="/yangiliklar">{{ t.nav.news }}</router-link>
        </div>
        <div class="footer-contact">
          <span class="footer-heading">Aloqa</span>
          <p> +998 71 200 00 00</p>
          <p> info@clinicms.uz</p>
          <p> Toshkent, O'zbekiston</p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2025 ClinicMS. Barcha huquqlar himoyalangan.</span>
      </div>
    </footer>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { useLang } from '../composables/useLang'
import { useTheme } from '../composables/useTheme'
import Icon from '../components/Icon.vue'

const { t } = useLang()
const { isDark } = useTheme()

// TO'G'RI MANZIL: "odamlar" emas, "odam" (bitta so'z)
const API_URL = 'https://69e88ff255d62f3479794c5d.mockapi.io/api/maktab/odam'

const news        = ref([])
const loadingNews = ref(true)
const title       = ref('')
const text        = ref('')
const editId      = ref(null)
const editTitle   = ref('')
const editText    = ref('')
const saving      = ref(false)
const savingId    = ref(null)
const errorMsg    = ref('')
const pageError   = ref('')

// Yangi yangilik uchun rasm
const imageBase64  = ref('')
const imagePreview = ref('')
const imageName    = ref('')

// Tahrirlanayotgan yangilik uchun rasm
const editImageBase64  = ref('')
const editImagePreview = ref('')

const MAX_IMAGE_BYTES = 700 * 1024 // ~700KB dan katta rasmlarni rad etamiz

const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = reject
  reader.readAsDataURL(file)
})

const handleImageSelect = async (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  if (file.size > MAX_IMAGE_BYTES) {
    errorMsg.value = "Rasm juda katta (max ~700KB). Kichikroq rasm tanlang."
    e.target.value = ''
    return
  }
  errorMsg.value = ''
  imageName.value = file.name
  imageBase64.value = await fileToBase64(file)
  imagePreview.value = imageBase64.value
}

const clearImage = () => {
  imageBase64.value = ''
  imagePreview.value = ''
  imageName.value = ''
}

const handleEditImageSelect = async (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  if (file.size > MAX_IMAGE_BYTES) {
    errorMsg.value = "Rasm juda katta (max ~700KB). Kichikroq rasm tanlang."
    e.target.value = ''
    return
  }
  errorMsg.value = ''
  editImageBase64.value = await fileToBase64(file)
  editImagePreview.value = editImageBase64.value
}

const clearEditImage = () => {
  editImageBase64.value = ''
  editImagePreview.value = ''
}

const user    = JSON.parse(localStorage.getItem('user') || '{}')
const isAdmin = user.role === 'admin'

// Bu jadval ham foydalanuvchilarni, ham yangiliklarni saqlaydi.
// Faqat type === 'news' bo'lgan yozuvlarni yangilik deb hisoblaymiz.
const loadNews = async () => {
  try {
    loadingNews.value = true
    pageError.value = ''
    const res = await axios.get(API_URL)
    news.value = res.data.filter(n => n.type === 'news')
  } catch (error) {
    console.error('Yangiliklarni yuklashda xatolik:', error)
    pageError.value = `Yangiliklarni yuklab bo'lmadi (status: ${error.response?.status || 'network error'})`
  } finally {
    loadingNews.value = false
  }
}

const addNews = async () => {
  errorMsg.value = ''
  if (!title.value.trim()) {
    errorMsg.value = "Sarlavhani kiriting"
    return
  }
  try {
    saving.value = true
    await axios.post(API_URL, {
      title: title.value.trim(),
      text: text.value.trim(),
      type: 'news',
      image: imageBase64.value || ''
    })
    title.value = ''
    text.value  = ''
    clearImage()
    await loadNews() // serverdan qayta yuklab, ro'yxatni yangilaymiz
  } catch (error) {
    console.error("Yangilik qo'shishda xatolik:", error)
    errorMsg.value = `Saqlashda xatolik yuz berdi (status: ${error.response?.status || 'network error'})`
  } finally {
    saving.value = false
  }
}

const deleteNews = async (id) => {
  try {
    savingId.value = id
    await axios.delete(`${API_URL}/${id}`)
    news.value = news.value.filter(n => n.id !== id)
  } catch (error) {
    console.error("O'chirishda xatolik:", error)
    pageError.value = "O'chirishda xatolik yuz berdi"
  } finally {
    savingId.value = null
  }
}

const startEdit = (item) => {
  errorMsg.value  = ''
  editId.value    = item.id
  editTitle.value = item.title
  editText.value  = item.text
  editImageBase64.value  = ''
  editImagePreview.value = item.image || ''
}

const cancelEdit = () => {
  editId.value = null
  errorMsg.value = ''
  clearEditImage()
}

const saveEdit = async (id) => {
  errorMsg.value = ''
  if (!editTitle.value.trim()) {
    errorMsg.value = "Sarlavhani kiriting"
    return
  }
  try {
    savingId.value = id
    const current = news.value.find(n => n.id === id)
    const updated = {
      title: editTitle.value.trim(),
      text: editText.value.trim(),
      type: 'news',
      // Yangi rasm tanlangan bo'lsa - shuni, aks holda eskisini saqlab qolamiz
      image: editImageBase64.value || current?.image || ''
    }
    await axios.put(`${API_URL}/${id}`, updated)
    const idx = news.value.findIndex(n => n.id === id)
    if (idx !== -1) news.value[idx] = { ...news.value[idx], ...updated }
    editId.value = null
    clearEditImage()
  } catch (error) {
    console.error('Saqlashda xatolik:', error)
    errorMsg.value = "Saqlashda xatolik yuz berdi, qayta urinib ko'ring"
  } finally {
    savingId.value = null
  }
}

onMounted(loadNews)
</script>

<style scoped>
.inline-icon { vertical-align: -3px; margin-right: 4px; }
.empty-state .icon { color: var(--text-muted); margin-bottom: 12px; }

/* ============ APPLE-STYLE TOKENS — Home.vue bilan bir xil ============ */
.news-page {
  --bg:          #ffffff;
  --bg2:         #fbfbfd;
  --surface:     #f5f5f7;
  --border:      rgba(0,0,0,0.08);
  --text:        #1d1d1f;
  --text-muted:  #6e6e73;
  --text-soft:   #424245;
  --accent:      #06c;
  --accent-l:    #2997ff;
  --shadow-sm:   rgba(0,0,0,0.04);
}
/* DARK MODE — Apple "true black" uslubi: neytral qora/kul rang, tomiri ko'k emas */
.news-page.dark {
  --bg:          #000000;
  --bg2:         #000000;
  --surface:     #1c1c1e;
  --border:      rgba(255,255,255,0.12);
  --text:        #f5f5f7;
  --text-muted:  #98989d;
  --text-soft:   #d1d1d6;
  --accent:      #2997ff;
  --accent-l:    #5cb3ff;
  --shadow-sm:   rgba(0,0,0,0.5);
}

* { box-sizing: border-box; }

.news-page {
  min-height: 100vh;
  max-width: 1400px;
  margin: auto;
  padding: 0;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  transition: background 0.35s ease, color 0.35s ease;
}

.reveal { animation: fadeUp 0.6s cubic-bezier(.16,1,.3,1); }
@keyframes fadeUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }

.section-label {
  font-size: 13px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase;
  color: var(--text-muted); text-align: center; margin-bottom: 18px;
}

/* ============ HERO ============ */
.hero { text-align: center; padding: 100px 22px 0; }
.hero-eyebrow { font-size: 17px; font-weight: 600; color: var(--accent); margin-bottom: 6px; }
.hero-title {
  font-size: 48px; font-weight: 700; letter-spacing: -0.015em; line-height: 1.1;
  color: var(--text); max-width: 760px; margin: 0 auto;
}
.news-page.dark .hero-title {
  background: linear-gradient(135deg, #f5f6fa 40%, #b9c2cf 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.hero-desc {
  font-size: 19px; font-weight: 400; line-height: 1.45; color: var(--text-muted);
  max-width: 580px; margin: 16px auto 0;
}

/* ============ PAGE ERROR ============ */
.page-error {
  max-width: 640px; margin: 24px auto 0; padding: 16px 20px;
  border-radius: 14px; background: rgba(255,59,48,0.08);
  border: 1px solid rgba(255,59,48,0.25); color: #ff3b30;
  text-align: center; font-size: 14px; font-weight: 600;
}

/* ============ ADMIN FORM ============ */
.form-panel { padding: 70px 22px 0; text-align: center; }
.form-card {
  max-width: 640px; margin: 24px auto 0; text-align: left;
  padding: 30px; border-radius: 20px;
  background: var(--surface); border: 1px solid var(--border);
}
.field {
  width: 100%; padding: 13px 16px; margin-bottom: 12px; border-radius: 14px;
  border: 1px solid var(--border); font-size: 15px; font-family: inherit;
  color: var(--text); background: var(--bg); outline: none;
  transition: border-color 0.2s ease; display: block; box-sizing: border-box;
}
.field::placeholder { color: var(--text-muted); }
.field:focus { border-color: var(--accent); }
textarea.field { resize: vertical; min-height: 100px; }

.error-msg { color: #ff3b30; font-size: 13px; font-weight: 600; margin: 8px 0 0; }

/* ============ IMAGE UPLOAD ============ */
.file-label {
  display: flex; align-items: center; gap: 10px; margin-bottom: 12px; cursor: pointer;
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
  display: flex; flex-direction: column; align-items: flex-start; gap: 8px; margin-bottom: 14px;
}
.image-preview {
  width: 100%; max-height: 220px; object-fit: cover;
  border-radius: 14px; border: 1px solid var(--border);
}

.card-image {
  height: 160px; object-fit: cover;
  border-radius: 12px 12px 0 0;
  margin: -24px -24px 4px -24px;
  width: calc(100% + 48px);
  max-width: none;
}

/* ============ BUTTONS ============ */
.btn-primary {
  border: none; padding: 12px 22px; border-radius: 980px;
  background: var(--accent); color: #fff; font-size: 14px; font-weight: 600; cursor: pointer;
  transition: background 0.2s ease, opacity 0.2s ease;
}
.btn-primary:hover:not(:disabled) { background: var(--accent-l); }
.btn-primary:disabled { opacity: 0.6; cursor: default; }
.btn-primary--sm { padding: 9px 16px; font-size: 13px; }

.btn-edit {
  border: 1px solid var(--border); padding: 8px 14px; border-radius: 980px;
  background: transparent; color: var(--accent);
  font-size: 13px; font-weight: 600; cursor: pointer; transition: border-color 0.2s ease;
}
.btn-edit:hover { border-color: var(--accent); }

.btn-del {
  border: 1px solid var(--border); padding: 8px 14px; border-radius: 980px;
  background: transparent; color: #ff3b30;
  font-size: 13px; font-weight: 600; cursor: pointer; transition: border-color 0.2s ease, opacity 0.2s ease;
}
.btn-del:hover:not(:disabled) { border-color: #ff3b30; }
.btn-del:disabled { opacity: 0.5; cursor: default; }

.btn-cancel {
  border: 1px solid var(--border); padding: 8px 14px; border-radius: 980px;
  background: transparent; color: var(--text-muted);
  font-size: 13px; font-weight: 600; cursor: pointer; transition: border-color 0.2s ease;
}
.btn-cancel:hover { border-color: var(--text-muted); }

/* ============ FOUND COUNT ============ */
.found-count { margin-top: 50px; text-align: center; }
.found-count h3 { font-size: 19px; font-weight: 600; color: var(--text-soft); }

/* ============ GRID / CARDS ============ */
.grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px; margin: 24px auto 0; max-width: 1200px; padding: 0 22px 90px;
}

.card {
  border-radius: 18px; background: var(--surface); border: 1px solid var(--border);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  overflow: hidden;
}
.card:hover { transform: translateY(-4px); box-shadow: 0 14px 30px var(--shadow-sm); }

.card-content { padding: 24px; display: flex; flex-direction: column; gap: 10px; }

.card-tag {
  display: inline-block; width: fit-content; padding: 4px 12px; border-radius: 999px;
  background: rgba(0,102,204,0.08); color: var(--accent);
  font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
}
.news-page.dark .card-tag { background: rgba(41,151,255,0.16); }
.edit-tag { background: rgba(245,158,11,0.12); color: #f59e0b; }

.card-content h3 { font-size: 17px; font-weight: 700; color: var(--text); margin: 0; }
.card-content p  { font-size: 14px; color: var(--text-muted); line-height: 1.7; margin: 0; }

.actions { display: flex; gap: 8px; margin-top: 6px; flex-wrap: wrap; }

/* ============ EMPTY / LOADING ============ */
.empty-state {
  grid-column: 1/-1; text-align: center; padding: 60px 20px;
  border-radius: 18px; background: var(--surface); border: 1px solid var(--border);
  display: flex; flex-direction: column; align-items: center; gap: 10px;
}
.empty-state span { font-size: 40px; }
.empty-state h3 { color: var(--text); font-size: 17px; margin: 0; font-weight: 600; }
.empty-state p { color: var(--text-muted); margin: 0; }
.loading-spinner {
  width: 22px; height: 22px; border-radius: 50%;
  border: 2.5px solid var(--border); border-top-color: var(--accent);
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ============ FOOTER (Home page bilan bir xil) ============ */
.footer {
  margin-top: 0; padding: 50px 40px;
  background: var(--surface);
  border-top: 1px solid var(--border);
  color: var(--text);
  transition: background 0.35s ease, border-color 0.35s ease;
}
.footer-inner {
  display: grid; grid-template-columns: 2fr 1fr 1fr;
  gap: 40px; padding-bottom: 40px; max-width: 1200px; margin: 0 auto;
}
.footer-logo { font-size: 19px; font-weight: 700; color: var(--text); }
.footer-desc { margin-top: 10px; font-size: 13px; color: var(--text-muted); line-height: 1.7; max-width: 280px; }
.footer-heading { display: block; font-size: 12px; font-weight: 600; color: var(--text-muted); margin-bottom: 14px; }
.footer-links { display: flex; flex-direction: column; gap: 8px; }
.footer-links a { text-decoration: none; font-size: 13px; color: var(--text-soft); transition: color 0.2s ease; }
.footer-links a:hover { color: var(--accent); text-decoration: underline; }
.footer-contact { display: flex; flex-direction: column; gap: 8px; }
.footer-contact p { font-size: 13px; color: var(--text-soft); margin: 0; }
.footer-bottom {
  border-top: 1px solid var(--border); padding: 20px 0; max-width: 1200px; margin: 0 auto;
  font-size: 12px; color: var(--text-muted); text-align: center;
}

/* ============ RESPONSIVE ============ */
@media (max-width: 768px) {
  .hero { padding: 60px 18px 0; }
  .hero-title { font-size: 30px; }
  .hero-desc { font-size: 16px; }
  .form-panel { padding: 50px 18px 0; }
  .form-card { padding: 22px; }
  .grid { grid-template-columns: 1fr; padding: 0 18px 70px; }
  .footer-inner { grid-template-columns: 1fr; gap: 28px; }
}
</style>