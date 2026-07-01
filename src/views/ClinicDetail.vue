<template>
  <div class="clinic-detail" :class="{ dark: isDark }">
    <!-- Back button (floats over cover) -->
    <button class="back-btn" @click="$router.back()">
      ← {{ t.common.back || "Ortga" }}
    </button>

    <!-- Clinic not found -->
    <div v-if="clinicNotFound" class="empty-state">
      <h2>{{ t.clinic.clinicNotFound }}</h2>
    </div>

    <!-- Loading state -->
    <div v-else-if="loading" class="loading">
      <span class="loading-spinner"></span>
      {{ t.common.loading || "Yuklanmoqda..." }}
    </div>

    <!-- Clinic details -->
    <div v-else class="clinic-content">

      <!-- Admin edit toolbar -->
      <div v-if="isAdmin" class="admin-toolbar">
        <button v-if="!editMode" class="action-btn edit-btn" @click="editMode = true">✎ {{ t.clinic.edit }}</button>
        <button v-if="editMode" class="action-btn save-btn" @click="saveClinic">✓ {{ t.clinic.save }}</button>
        <button v-if="editMode" class="action-btn cancel-btn" @click="cancelEdit">✕ {{ t.clinic.cancel }}</button>
        <button class="action-btn download-btn" @click="downloadClinicData">⬇ {{ t.clinic.download }}</button>
        <label class="action-btn upload-btn">
          ⬆ {{ t.clinic.upload }}
          <input type="file" accept=".json" @change="uploadClinicData" style="display:none">
        </label>
      </div>

      <!-- COVER PHOTO -->
      <div class="cover">
        <img v-if="clinic.cardImage" :src="clinic.cardImage" class="cover__img" alt="" />
        <div v-else class="cover__placeholder">{{ getInitials(clinic.name) }}</div>
        <div class="cover__fade"></div>
      </div>

      <div class="clinic-detail-container">

        <!-- TITLE / SHARE -->
        <div class="title-row">
          <div v-if="!editMode">
            <h1>{{ clinic.name }}</h1>
          </div>
          <input v-else v-model="editForm.name" class="detail-input title-input" />
          <button class="share-btn" @click="shareClinic">⤴ Ulashish</button>
        </div>

        <!-- ADDRESS / LANDMARK -->
        <div class="address-block">
          <p class="address-line">
            <span class="addr-icon"></span>
            <span v-if="!editMode">{{ clinic.address }}</span>
            <input v-else v-model="editForm.address" class="detail-input" />
          </p>
          <p v-if="clinic.landmark || editMode" class="landmark-line">
            <span v-if="!editMode">Mo'ljal: {{ clinic.landmark }}</span>
            <input v-else v-model="editForm.landmark" placeholder="Mo'ljal (masalan: metro yaqinida)" class="detail-input" />
          </p>
        </div>

       
        <!-- DESCRIPTION -->
        <div class="description-block">
          <p v-if="!editMode" class="description-text">{{ clinic.description || "—" }}</p>
          <textarea v-else v-model="editForm.description" rows="6" class="detail-textarea"></textarea>
        </div>

        <!-- SPECIALITIES (chips) -->
        <div class="specialities-block">
          <div v-if="!editMode" class="chip-row">
            <span v-for="s in specialitiesList(clinic)" :key="s" class="chip">{{ s }}</span>
            <span v-if="!specialitiesList(clinic).length" class="chip chip--muted">—</span>
          </div>
          <input
            v-else
            v-model="editForm.specialities"
            placeholder="пр: Kardiolog, Dermatolog, Terapevt"
            class="detail-input"
          />
        </div>

        <!-- SOCIAL / CONTACT LINKS ROW -->
        <div class="social-row">
        
          <a v-if="clinic.telegram" :href="clinic.telegram" target="_blank" class="social-link">Telegram</a>
          <a v-if="clinic.instagram" :href="clinic.instagram" target="_blank" class="social-link">Instagram</a>
          <a v-if="clinic.youtube" :href="clinic.youtube" target="_blank" class="social-link">YouTube</a>
        </div>

        <a v-if="clinic.website" :href="clinic.website" target="_blank" class="website-btn">Veb-saytni ko'rish</a>

        <!-- WORKING HOURS -->
        <section class="block">
          <h2 class="block-title">Ish vaqti</h2>
          <div v-if="!editMode" class="hours-card">
            <p class="detail-value">{{ clinic.workingHours || "—" }}</p>
          </div>
          <input
            v-else
            v-model="editForm.workingHours"
            placeholder="пр: 8:00 - 20:00"
            class="detail-input"
          />
        </section>

        <!-- GALLERY -->
        <section v-if="galleryList(clinic).length" class="block">
          <h2 class="block-title">Klinika galereyasi</h2>
          <div class="gallery-grid">
            <img v-for="(img, idx) in galleryList(clinic)" :key="idx" :src="img" alt="" class="gallery-img" />
          </div>
        </section>

        <!-- STATS (doctors / capacity) -->
        <section class="block stats-block">
          <h2 class="block-title">Statistika</h2>
          <div class="stats-grid">
            <div class="stat-card">
              <label>{{ t.clinic.doctors }}</label>
              <input v-if="editMode" v-model.number="editForm.doctors" type="number" class="detail-input">
              <p v-else class="stat-value">{{ clinic.doctors || 0 }}</p>
            </div>
            <div class="stat-card">
              <label>{{ t.clinic.capacity }}</label>
              <input v-if="editMode" v-model="editForm.capacity" class="detail-input">
              <p v-else class="detail-value">{{ clinic.capacity || "—" }}</p>
            </div>
            <div class="stat-card">
              <label>{{ t.clinic.email }}</label>
              <input v-if="editMode" v-model="editForm.email" class="detail-input">
              <p v-else class="detail-value">{{ clinic.email || "—" }}</p>
            </div>
          </div>
        </section>

        <!-- XARITADAN QIDIRISH -->
        <section class="block">
          <h2 class="block-title">Xaritadan qidirish</h2>

          <button v-if="!showMap" class="map-toggle-btn" @click="showMap = true">
             Xaritadan qidirish
          </button>

          <div v-else class="map-wrap">
            <ClinicMap
              :clinics="[clinic]"
              :center="hasCoords ? [clinic.lat, clinic.lng] : [41.3775, 64.5853]"
              :zoom="hasCoords ? 14 : 6"
            />
            <p v-if="!hasCoords" class="map-hint">
              Bu klinika hali O'zbekiston xaritasida belgilanmagan (koordinatalar kiritilmagan), shuning uchun aniq joylashuv ko'rsatilmayapti.
            </p>
          </div>
        </section>

        <!-- CONTACT INFO -->
        <section class="block">
          <h2 class="block-title">Aloqa ma'lumotlari</h2>
          <div class="contact-card">
            <p class="contact-row"><strong>Telefon</strong> {{ clinic.phone || "—" }}</p>
            <p class="contact-row"><strong>Manzil</strong> {{ clinic.address || "—" }}</p>
          </div>
        </section>

        <!-- BOTTOM CTA -->
     
        <!-- Created/Updated info -->
        <div class="clinic-meta">
          <p v-if="clinic.createdAt" class="meta-item">
            <strong>{{ t.common.created || "Yaratilgan" }}:</strong>
            {{ formatDate(clinic.createdAt) }}
          </p>
          <p v-if="clinic.updatedAt" class="meta-item">
            <strong>{{ t.common.updated || "O'zgartirilgan" }}:</strong>
            {{ formatDate(clinic.updatedAt) }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import { useTheme } from '../composables/useTheme'
import { useLang } from '../composables/useLang'
import ClinicMap from '../components/ClinicMap.vue'

const route = useRoute()
const { isDark } = useTheme()
const { t } = useLang()


const isAdmin = computed(() => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  return user?.role === 'admin'
})

const API_URL = 'https://69e88ff255d62f3479794c5d.mockapi.io/api/maktab/odam'
const clinicId = route.params.id

const loading = ref(true)
const clinicNotFound = ref(false)
const editMode = ref(false)

const clinic = ref({
  id: '',
  name: '',
  address: '',
  landmark: '',
  phone: '',
  email: '',
  region: 'Toshkent',
  description: '',
  workingHours: '',
  specialities: '',
  doctors: 0,
  capacity: '',
  cardImage: '',
  gallery: '',
  telegram: '',
  instagram: '',
  youtube: '',
  website: '',
  lat: null,
  lng: null,
  createdAt: '',
  updatedAt: ''
})

const editForm = ref({
  name: '',
  address: '',
  landmark: '',
  phone: '',
  email: '',
  description: '',
  workingHours: '',
  specialities: '',
  doctors: 0,
  capacity: ''
})

const hasCoords = computed(() => typeof clinic.value.lat === 'number' && typeof clinic.value.lng === 'number')
const showMap = ref(false)

// "Klinika nomi" -> "KN" ko'rinishidagi qisqartma (rasm bo'lmaganda placeholder uchun)
function getInitials(name) {
  if (!name) return '?'
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('')
}

// "Kardiolog, Dermatolog, Terapevt" -> ["Kardiolog", "Dermatolog", "Terapevt"]
function specialitiesList(item) {
  if (!item || !item.specialities) return []
  return item.specialities.split(',').map(s => s.trim()).filter(Boolean)
}

// "url1, url2, url3" -> ["url1", "url2", "url3"] (galereya uchun, vergul bilan ajratilgan rasm linklari)
function galleryList(item) {
  if (!item || !item.gallery) return []
  return item.gallery.split(',').map(s => s.trim()).filter(Boolean)
}

const shareClinic = async () => {
  const url = window.location.href;

  if (navigator.share) {
    try {
      await navigator.share({
        title: clinic.value.name,
        text: clinic.value.description || clinic.value.name,
        url: url,
      });
      return;
    } catch (e) {
      console.log(e);
    }
  }

  // Agar share ishlamasa, havolani nusxalaydi
  try {
    await navigator.clipboard.writeText(url);
    alert("✅ Havola nusxalandi!");
  } catch (e) {
    prompt("Havolani nusxalang:", url);
  }
};
// Load clinic data
const loadClinic = async () => {
  try {
    loading.value = true
    const response = await axios.get(API_URL)
    const clinics = response.data
    const foundClinic = clinics.find(c => c.id === clinicId)

    if (foundClinic) {
      clinic.value = {
        ...foundClinic,
        region: foundClinic.region || 'Toshkent',
        createdAt: foundClinic.createdAt,
        updatedAt: new Date().toISOString()
      }
      editForm.value = { ...clinic.value }
    } else {
      clinicNotFound.value = true
    }
  } catch (error) {
    console.log('Error loading clinic:', error)
    clinicNotFound.value = true
  } finally {
    loading.value = false
  }
}

// Save clinic changes (admin only)
const saveClinic = async () => {
  try {
    const updatedClinic = {
      ...clinic.value,
      ...editForm.value,
      updatedAt: new Date().toISOString()
    }

    await axios.put(`${API_URL}/${clinicId}`, updatedClinic)

    clinic.value = updatedClinic
    editMode.value = false
    alert('✅ Klinika ma\'lumotlari yangilandi')
  } catch (error) {
    console.error('Error saving clinic:', error)
    alert('❌ Xatolik yuz berdi')
  }
}

// Cancel edit mode
const cancelEdit = () => {
  editForm.value = { ...clinic.value }
  editMode.value = false
}

// Download clinic data as JSON
const downloadClinicData = () => {
  const dataStr = JSON.stringify(clinic.value, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(dataBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = `clinic_${clinic.value.id}_${new Date().toISOString().split('T')[0]}.json`
  link.click()
  URL.revokeObjectURL(url)
}

// Upload clinic data from JSON
const uploadClinicData = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target?.result)

      editForm.value = {
        ...clinic.value,
        ...data,
        id: clinic.value.id
      }

      editMode.value = true
      alert('✅ Fayl yuklandi, o\'zgarishlarni saqlashni bosing')
    } catch (error) {
      alert('❌ Noto\'g\'ri fayl formati')
    }
  }
  reader.readAsText(file)
}

// Format date
const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('uz-UZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  loadClinic()
})

</script>

<style scoped>
/* ============ DESIGN TOKENS ============ */
.clinic-detail {
  --bg:          #ffffff;
  --bg2:         #fbfbfd;
  --surface:     #f5f5f7;
  --border:      rgba(0,0,0,0.08);
  --text:        #1d1d1f;
  --text-muted:  #6e6e73;
  --text-soft:   #424245;
  --accent:      #06c;
  --accent-l:    #2997ff;
  --shadow-sm:   rgba(0,0,0,0.06);
}
.clinic-detail.dark {
  --bg:          #000000;
  --bg2:         #000000;
  --surface:     #1d1d1f;
  --border:      rgba(255,255,255,0.12);
  --text:        #f5f5f7;
  --text-muted:  #86868b;
  --text-soft:   #d2d2d7;
  --accent:      #2997ff;
  --accent-l:    #2997ff;
  --shadow-sm:   rgba(0,0,0,0.4);
}

.clinic-detail {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Helvetica, Arial, sans-serif;
  transition: background 0.35s ease, color 0.35s ease;
  position: relative;
  padding-bottom: 80px;
}

.clinic-detail-container {
  max-width: 880px;
  margin: 0 auto;
  padding: 0 22px;
}

@keyframes fadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
.clinic-content { animation: fadeUp 0.5s ease; }

/* ============ BACK BUTTON ============ */
.back-btn {
  position: absolute; top: 20px; left: 20px; z-index: 5;
  display: inline-flex; align-items: center; gap: 6px;
  padding: 9px 16px; border-radius: 999px;
  background: rgba(0,0,0,0.45); backdrop-filter: blur(10px);
  border: 1px solid rgba(255,255,255,0.25);
  color: #fff; cursor: pointer; font-weight: 600; font-size: 13px;
  transition: background 0.25s ease;
}
.back-btn:hover { background: rgba(0,0,0,0.65); }

/* ============ ADMIN TOOLBAR ============ */
.admin-toolbar {
  display: flex; gap: 10px; flex-wrap: wrap; justify-content: flex-end;
  max-width: 880px; margin: 0 auto; padding: 16px 22px 0;
}
.action-btn {
  padding: 9px 16px; border-radius: 980px; border: none; font-weight: 600; font-size: 12.5px;
  cursor: pointer; transition: opacity 0.2s ease; background: var(--surface); color: var(--text);
  border: 1px solid var(--border);
}
.action-btn:hover { opacity: 0.8; }
.save-btn { background: var(--accent); color: #fff; border-color: var(--accent); }
.upload-btn { display: inline-flex; align-items: center; }

/* ============ COVER ============ */
.cover {
  position: relative; width: 100%; height: 360px; overflow: hidden;
  background: linear-gradient(135deg, var(--accent), var(--accent-l));
}
.cover__img { width: 100%; height: 100%; object-fit: cover; }
.cover__placeholder {
  width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
  font-size: 64px; font-weight: 800; color: rgba(255,255,255,0.85);
}
.cover__fade {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(0,0,0,0.05) 0%, transparent 30%, var(--bg) 100%);
}

/* ============ TITLE ROW ============ */
.title-row {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;
  margin-top: -36px; position: relative; z-index: 2;
}
.title-row h1 { font-size: 32px; font-weight: 800; letter-spacing: -0.02em; margin: 0; color: var(--text); }
.title-input { font-size: 24px; font-weight: 700; max-width: 460px; }
.share-btn {
  flex-shrink: 0; margin-top: 8px; padding: 9px 16px; border-radius: 980px;
  border: 1px solid var(--border); background: var(--bg); color: var(--text-soft);
  font-size: 13px; font-weight: 600; cursor: pointer; transition: border-color 0.2s ease;
}
.share-btn:hover { border-color: var(--accent); color: var(--accent); }

/* ============ ADDRESS ============ */
.address-block { margin-top: 10px; }
.address-line, .landmark-line {
  display: flex; align-items: center; gap: 6px; font-size: 14.5px; color: var(--text-soft); margin: 4px 0;
}
.landmark-line { color: var(--text-muted); font-size: 13.5px; }
.addr-icon { font-size: 13px; }

/* ============ CTA ============ */
.cta-primary {
  display: inline-block; margin-top: 18px; padding: 13px 26px; border-radius: 980px;
  background: var(--accent); color: #fff; font-weight: 600; font-size: 15px;
  text-decoration: none; transition: background 0.2s ease;
}
.cta-primary:hover { background: var(--accent-l); }
.cta-secondary {
  display: inline-block; padding: 13px 26px; border-radius: 980px;
  border: 1.5px solid var(--accent); color: var(--accent); font-weight: 600; font-size: 15px;
  text-decoration: none; transition: background 0.2s ease;
}
.cta-secondary:hover { background: rgba(0,102,204,0.08); }

/* ============ DESCRIPTION ============ */
.description-block { margin-top: 26px; }
.description-text { font-size: 15.5px; line-height: 1.7; color: var(--text-soft); white-space: pre-wrap; }

/* ============ SPECIALITIES CHIPS ============ */
.specialities-block { margin-top: 18px; }
.chip-row { display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  font-size: 13px; font-weight: 600; padding: 7px 14px; border-radius: 999px;
  background: rgba(0,102,204,0.08); color: var(--accent);
}
.clinic-detail.dark .chip { background: rgba(41,151,255,0.16); }
.chip--muted { background: var(--surface); color: var(--text-muted); }

/* ============ SOCIAL ROW ============ */
.social-row { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 22px; }
.social-link {
  font-size: 14px; font-weight: 600; color: var(--accent); text-decoration: none;
  padding: 8px 14px; border-radius: 980px; border: 1px solid var(--border);
}
.social-link:hover { border-color: var(--accent); }
.website-btn {
  display: inline-block; margin-top: 14px; font-size: 14px; font-weight: 600;
  color: var(--accent); text-decoration: underline;
}

/* ============ SECTIONS ============ */
.block { margin-top: 46px; }
.block-title { font-size: 21px; font-weight: 700; color: var(--text); margin: 0 0 16px; letter-spacing: -0.01em; }

.hours-card, .contact-card {
  padding: 18px 22px; border-radius: 16px; background: var(--surface); border: 1px solid var(--border);
}
.contact-row { font-size: 14px; color: var(--text-soft); margin: 6px 0; }
.contact-row strong { color: var(--text); margin-right: 8px; }

.detail-value { font-size: 15px; color: var(--text); margin: 0; }

/* ============ GALLERY ============ */
.gallery-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 10px;
}
.gallery-img {
  width: 100%; height: 130px; object-fit: cover; border-radius: 12px;
  transition: transform 0.3s ease;
}
.gallery-img:hover { transform: scale(1.03); }

/* ============ STATS ============ */
.stats-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 14px;
}
.stat-card {
  padding: 16px 18px; border-radius: 14px; background: var(--surface); border: 1px solid var(--border);
}
.stat-card label {
  display: block; font-size: 11px; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.08em; color: var(--text-muted); margin-bottom: 6px;
}
.stat-value { font-size: 24px; font-weight: 800; color: var(--accent); margin: 0; }

/* ============ MAP ============ */
.map-wrap { margin-top: 16px; }
.map-hint { margin-top: 8px; font-size: 12.5px; color: var(--text-muted); }
.map-toggle-btn {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 13px 24px; border-radius: 980px; border: 1.5px solid var(--accent);
  background: transparent; color: var(--accent); font-weight: 600; font-size: 14.5px;
  cursor: pointer; transition: background 0.2s ease, color 0.2s ease;
}
.map-toggle-btn:hover { background: var(--accent); color: #fff; }

/* ============ FORM INPUTS (edit mode) ============ */
.detail-input, .detail-textarea {
  width: 100%; padding: 11px 15px; border-radius: 12px; border: 1.5px solid var(--border);
  background: var(--bg); color: var(--text); font-family: inherit; font-size: 14px;
  box-sizing: border-box; transition: border-color 0.2s ease;
}
.detail-textarea { resize: vertical; }
.detail-input:focus, .detail-textarea:focus { outline: none; border-color: var(--accent); }

/* ============ BOTTOM CTA ============ */
.bottom-cta {
  margin-top: 56px; padding: 36px 28px; border-radius: 24px; text-align: center;
  background: var(--surface); border: 1px solid var(--border);
}
.bottom-cta h2 { font-size: 22px; font-weight: 700; color: var(--text); margin: 0 0 6px; }
.bottom-cta p { font-size: 14px; color: var(--text-muted); margin: 0 0 22px; }
.bottom-cta__actions { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }

/* ============ META ============ */
.clinic-meta { margin-top: 30px; display: flex; gap: 28px; flex-wrap: wrap; }
.meta-item { font-size: 12.5px; color: var(--text-muted); margin: 0; }
.meta-item strong { color: var(--accent); font-weight: 700; }

/* ============ STATES ============ */
.empty-state, .loading {
  text-align: center; padding: 120px 20px; color: var(--text-muted); font-weight: 600;
}
.loading { display: flex; align-items: center; justify-content: center; gap: 12px; }
.loading-spinner {
  width: 18px; height: 18px; border-radius: 50%; border: 2.5px solid var(--border);
  border-top-color: var(--accent); animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ============ RESPONSIVE ============ */
@media (max-width: 768px) {
  .cover { height: 220px; }
  .title-row { flex-direction: column; gap: 10px; margin-top: -24px; }
  .title-row h1 { font-size: 24px; }
  .block { margin-top: 34px; }
}
</style>