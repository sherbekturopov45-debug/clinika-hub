<template>
  <div class="clinic-detail" :class="{ dark: isDark }">
    <button class="back-btn" @click="$router.back()">
      <IconArrowLeft class="ico" /> {{ t.common.back || "Ortga" }}
    </button>

    <div v-if="clinicNotFound" class="empty-state">
      <IconSearch class="ico ico-xl" />
      <h2>{{ t.clinic.clinicNotFound }}</h2>
    </div>

    <div v-else-if="loading" class="loading">
      <span class="loading-spinner"></span>
      <p>{{ t.common.loading || "Yuklanmoqda..." }}</p>
    </div>

    <div v-else class="clinic-content">

      <div v-if="isAdmin" class="admin-toolbar">
        <div class="admin-toolbar__group">
          <button v-if="!editMode" class="action-btn edit-btn" @click="editMode = true"><IconEdit class="ico" /> {{ t.clinic.edit }}</button>
          <button v-if="editMode" class="action-btn save-btn" @click="saveClinic"><IconCheck class="ico" /> {{ t.clinic.save }}</button>
          <button v-if="editMode" class="action-btn cancel-btn" @click="cancelEdit"><IconX class="ico" /> {{ t.clinic.cancel }}</button>
        </div>
        <div class="admin-toolbar__group">
          <button class="action-btn download-btn" @click="downloadClinicData"><IconDownload class="ico" /> {{ t.clinic.download }}</button>
          <label class="action-btn upload-btn">
            <IconUpload class="ico" /> {{ t.clinic.upload }}
            <input type="file" accept=".json" @change="uploadClinicData" style="display:none">
          </label>
        </div>
      </div>

      <div class="cover">
        <img v-if="displayCardImage" :src="displayCardImage" class="cover__img" alt="" />
        <div v-else class="cover__placeholder">{{ getInitials(clinic.name) }}</div>
        <div class="cover__fade"></div>

        <div v-if="editMode" class="logo-edit-overlay">
          <button type="button" class="action-btn" @click="triggerLogoPicker"><IconImage class="ico" /> Logotipni o'zgartirish</button>
          <input ref="logoInput" type="file" accept="image/*" style="display:none" @change="onLogoChange">
          <input v-model="editForm.cardImage" placeholder="yoki logotip havolasi (URL)" class="detail-input logo-url-input">
        </div>
      </div>

      <div class="clinic-detail-container">

        <div class="title-row">
          <div class="title-left" v-if="!editMode">
            <h1>{{ clinic.name }}</h1>
          </div>
          <input v-else v-model="editForm.name" class="detail-input title-input" placeholder="Klinika nomi" />

          <button class="share-btn" :class="{ 'is-copied': shareToast }" @click="shareClinic">
            <IconCheck v-if="shareToast" class="ico share-btn__icon" />
            <IconShare v-else class="ico share-btn__icon" />
            {{ shareToast ? 'Nusxalandi' : 'Ulashish' }}
          </button>
        </div>

        <!-- ===== MANZIL VA MO'LJAL ===== -->
        <section class="block address-section">
          <div class="address-block">
            <p class="address-line">
              <IconMapPin class="ico addr-icon" />
              <span v-if="!editMode">{{ clinic.address }}</span>
              <input v-else v-model="editForm.address" class="detail-input" placeholder="Manzil" />
            </p>
            <p v-if="clinic.landmark || editMode" class="landmark-line">
              <IconBuilding class="ico addr-icon" />
              <span v-if="!editMode">Mo'ljal: {{ clinic.landmark }}</span>
              <input v-else v-model="editForm.landmark" placeholder="Mo'ljal (masalan: metro yaqinida)" class="detail-input" />
            </p>
          </div>
        </section>

        <!-- ===== KLINIKA HAQIDA ===== -->
        <section class="block">
          <h2 class="block-title">Klinika haqida</h2>
          <div class="description-block">
            <p v-if="!editMode" class="description-text">{{ clinic.description || "Klinika haqida ma'lumot kiritilmagan." }}</p>
            <textarea v-else v-model="editForm.description" rows="5" class="detail-textarea" placeholder="Klinika haqida batafsil..."></textarea>
          </div>
        </section>

        <!-- ===== YO'NALISHLAR ===== -->
        <section class="block">
          <h2 class="block-title">Mutaxassislik yo'nalishlari</h2>
          <div class="specialities-block">
            <div v-if="!editMode" class="chip-row">
              <span v-for="s in specialitiesList(clinic)" :key="s" class="chip">{{ s }}</span>
              <span v-if="!specialitiesList(clinic).length" class="chip chip--muted">—</span>
            </div>
            <div v-else class="edit-input-group">
              <label class="field-label">Yo'nalishlar (vergul bilan ajrating)</label>
              <input
                v-model="editForm.specialities"
                placeholder="Masalan: Kardiolog, Dermatolog, Terapevt"
                class="detail-input"
              />
            </div>
          </div>
        </section>

        <!-- ===== IJTIMOIY TARMOQLAR / ALOQA HAVOLALARI ===== -->
        <section class="block">
          <h2 class="block-title">Ijtimoiy tarmoqlar</h2>
          <div v-if="!editMode" class="social-row">
            <a v-if="clinic.phone" :href="`tel:${clinic.phone}`" class="social-link phone-link"><IconPhone class="ico" /> {{ clinic.phone }}</a>
            <a v-if="clinic.telegram" :href="clinic.telegram" target="_blank" class="social-link tg-link"><IconTelegram class="ico" /> Telegram</a>
            <a v-if="clinic.instagram" :href="clinic.instagram" target="_blank" class="social-link insta-link"><IconInstagram class="ico" /> Instagram</a>
            <a v-if="clinic.youtube" :href="clinic.youtube" target="_blank" class="social-link yt-link"><IconYoutube class="ico" /> YouTube</a>
            <a v-if="clinic.website" :href="clinic.website" target="_blank" class="social-link web-link"><IconGlobe class="ico" /> Veb-sayt</a>
            <span v-if="!clinic.phone && !clinic.telegram && !clinic.instagram && !clinic.youtube && !clinic.website" class="chip chip--muted">—</span>
          </div>
          <div v-else class="social-edit-grid">
            <input v-model="editForm.phone" placeholder="Telefon raqami" class="detail-input">
            <input v-model="editForm.telegram" placeholder="Telegram havolasi" class="detail-input">
            <input v-model="editForm.instagram" placeholder="Instagram havolasi" class="detail-input">
            <input v-model="editForm.youtube" placeholder="YouTube havolasi" class="detail-input">
            <input v-model="editForm.website" placeholder="Veb-sayt havolasi" class="detail-input">
            <input v-model.number="editForm.lat" type="number" step="any" placeholder="Kenglik (lat)" class="detail-input">
            <input v-model.number="editForm.lng" type="number" step="any" placeholder="Uzunlik (lng)" class="detail-input">
          </div>
        </section>

        <section class="block">
          <h2 class="block-title">Ish vaqti</h2>
          <div v-if="!editMode" class="hours-card">
            <IconClock class="ico hours-card__icon" />
            <p class="detail-value">{{ clinic.workingHours || "Ko'rsatilmagan" }}</p>
          </div>
          <input
            v-else
            v-model="editForm.workingHours"
            placeholder="Masalan: 08:00 - 20:00"
            class="detail-input"
          />
        </section>

        <section v-if="galleryList(clinic).length || editMode" class="block">
          <h2 class="block-title">Klinika galereyasi</h2>

          <div v-if="!editMode" class="gallery-grid">
            <div v-for="(img, idx) in galleryList(clinic)" :key="idx" class="gallery-item">
              <img :src="img" alt="" class="gallery-img" />
            </div>
          </div>

          <div v-else class="gallery-edit-zone">
            <div class="gallery-grid" v-if="editGalleryList().length">
              <div v-for="(img, idx) in editGalleryList()" :key="idx" class="gallery-edit-item">
                <img :src="img" class="gallery-img" alt="" />
                <button type="button" class="gallery-remove-btn" @click="removeGalleryImage(idx)"><IconX class="ico ico-sm" /></button>
              </div>
            </div>
            <p v-else class="empty-note">Galereyada hali rasm yo'q</p>

            <div class="gallery-edit-actions">
              <button type="button" class="action-btn btn-secondary" @click="triggerGalleryPicker"><IconUpload class="ico" /> Rasm yuklash</button>
              <input ref="galleryInput" type="file" accept="image/*" style="display:none" @change="onGalleryFileChange">
              <div class="url-add-group">
                <input v-model="newGalleryUrl" placeholder="yoki rasm URL manzili" class="detail-input">
                <button type="button" class="action-btn btn-primary" @click="addGalleryUrl">Qo'shish</button>
              </div>
            </div>
          </div>
        </section>

        <section class="block stats-block">
          <h2 class="block-title">Statistika</h2>
          <div class="stats-grid">
            <div class="stat-card">
              <label>{{ t.clinic.doctors || "Shifokorlar" }}</label>
              <input v-if="editMode" v-model.number="editForm.doctors" type="number" class="detail-input">
              <p v-else class="stat-value">{{ clinic.doctors || 0 }}</p>
            </div>
            <div class="stat-card">
              <label>{{ t.clinic.capacity || "Sig'im" }}</label>
              <input v-if="editMode" v-model="editForm.capacity" class="detail-input">
              <p v-else class="stat-value-text">{{ clinic.capacity || "—" }}</p>
            </div>
            <div class="stat-card">
              <label>{{ t.clinic.email || "Email" }}</label>
              <input v-if="editMode" v-model="editForm.email" class="detail-input">
              <p v-else class="stat-value-text email-text">{{ clinic.email || "—" }}</p>
            </div>
          </div>
        </section>

        <section class="block">
          <h2 class="block-title">Aloqa ma'lumotlari</h2>
          <div class="contact-card">
            <div class="contact-row">
              <span class="contact-row__title"><IconPhone class="ico ico-sm" /> Telefon:</span>
              <span class="contact-row__value">{{ clinic.phone || "—" }}</span>
            </div>
            <div class="contact-row">
              <span class="contact-row__title"><IconMapPin class="ico ico-sm" /> Manzil:</span>
              <span class="contact-row__value">{{ clinic.address || "—" }}</span>
            </div>
          </div>
        </section>

        <section class="bottom-cta">
          <h2>Rejalashtirishga tayyormisiz?</h2>
          <p>To'g'ridan-to'g'ri klinika ma'muriyati bilan bog'laning</p>
          <div class="bottom-cta__actions">
            <button class="cta-primary" @click="handleContactClinic"><IconPhone class="ico" /> Klinika bilan bog'lanish</button>
            <button class="cta-primary" @click="$router.push({ name: 'BookingForm', query: { clinicId: clinic.value.id } })" style="background:#10b981;"><IconPhone class="ico" /> Qabulga yozilish</button>
            <a v-if="hasCoords" :href="`https://www.google.com/maps/search/?api=1&query=${clinic.lat},${clinic.lng}`" target="_blank" class="cta-secondary"><IconMapPin class="ico" /> Google Xaritada ochish</a>
          </div>
        </section>

        <div class="clinic-meta">
          <p v-if="clinic.createdAt" class="meta-item">
            <strong>{{ t.common.created || "Yaratilgan" }}:</strong>
            {{ formatDate(clinic.createdAt) }}
          </p>
          <p v-if="clinic.updatedAt" class="meta-item">
            <strong>{{ t.common.updated || "Yangilangan" }}:</strong>
            {{ formatDate(clinic.updatedAt) }}
          </p>
        </div>
      </div>
    </div>

    <div v-if="contactModal.show" class="modal-overlay" @click.self="closeContactModal">
      <div class="modal-box">
        <template v-if="contactModal.type === 'confirm'">
          <IconCheckCircle class="ico ico-xl modal-icon modal-icon--success" />
          <p class="modal-text">Sizning so'rovingiz qabul qilindi. Admin tez orada siz bilan bog'lanadi!</p>
          <button class="modal-btn" @click="closeContactModal">Tushunarli</button>
        </template>
        <template v-else>
          <IconInfo class="ico ico-xl modal-icon" />
          <p class="modal-text">Klinika bilan bog'lanish uchun telefon raqamingizni kiriting. Ro'yxatdan o'tish shart emas.</p>
          <input v-model="contactPhone" type="tel" placeholder="+998901234567" class="detail-input" />
          <p v-if="contactError" class="modal-text" style="color: #ef4444; margin-top: 10px;">{{ contactError }}</p>
          <div class="modal-actions">
            <button class="modal-btn" @click="submitContactPhoneRequest" :disabled="contactSending">
              {{ contactSending ? 'Yuborilmoqda...' : 'Yuborish' }}
            </button>
            <button class="modal-btn modal-btn--secondary" @click="closeContactModal">Bekor qilish</button>
          </div>
        </template>
      </div>
    </div>

    <div v-if="shareToast" class="toast-notification">
      <IconLink class="ico" /> Havola buferga nusxalandi!
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, defineComponent, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { useTheme } from '../composables/useTheme'
import { useLang } from '../composables/useLang'

const route = useRoute()
const router = useRouter()
const { isDark } = useTheme()
const { t } = useLang()

const API_URL = 'https://69e88ff255d62f3479794c5d.mockapi.io/api/maktab/odam'
const clinicId = route.params.id

const loading = ref(true)
const clinicNotFound = ref(false)
const editMode = ref(false)
const shareToast = ref(false)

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
  capacity: '',
  cardImage: '',
  gallery: '',
  telegram: '',
  instagram: '',
  youtube: '',
  website: '',
  lat: null,
  lng: null
})

// hasCoords hali ham "Google Xaritada ochish" havolasi uchun kerak,
// garchi klinika ichida o'rnatilgan (embedded) xarita olib tashlangan bo'lsa ham.
const hasCoords = computed(() => typeof clinic.value.lat === 'number' && typeof clinic.value.lng === 'number')
const displayCardImage = computed(() => editMode.value ? editForm.value.cardImage : clinic.value.cardImage)

function getInitials(name) {
  if (!name) return '?'
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('')
}

function specialitiesList(item) {
  if (!item || !item.specialities) return []
  return item.specialities.split(',').map(s => s.trim()).filter(Boolean)
}

function galleryList(item) {
  if (!item || !item.gallery) return []
  return item.gallery.split(',').map(s => s.trim()).filter(Boolean)
}

function editGalleryList() {
  if (!editForm.value.gallery) return []
  return editForm.value.gallery.split(',').map(s => s.trim()).filter(Boolean)
}

/* ===== ULASHISH (SHARE) =====
   3 bosqichli fallback zanjiri:
   1) navigator.share — mobil qurilmalarda tizim ulashish oynasini ochadi
   2) navigator.clipboard.writeText — zamonaviy brauzerlarda (faqat https/localhost)
   3) document.execCommand('copy') — eski brauzerlar yoki http (xavfsiz bo'lmagan) kontekst uchun zaxira usul
   Hech biri ishlamasa, foydalanuvchiga havolani qo'lda nusxalashi uchun prompt ko'rsatiladi. */
function legacyCopy(text) {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.focus()
  textarea.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  document.body.removeChild(textarea)
  return ok
}

function showShareToast() {
  shareToast.value = true
  setTimeout(() => {
    shareToast.value = false
  }, 2500)
}

async function shareClinic() {
  const url = window.location.href
  const title = clinic.value.name || 'Klinika'

  if (navigator.share) {
    try {
      await navigator.share({ title, url })
      return
    } catch (err) {
      // Foydalanuvchi ulashish oynasini bekor qilgan bo'lishi mumkin — bu xato emas
      if (err && err.name === 'AbortError') return
      // Boshqa xato bo'lsa, pastdagi nusxalash usullariga o'tamiz
    }
  }

  if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(url)
      showShareToast()
      return
    } catch {
      // clipboard API ishlamadi — zaxira usulga o'tamiz
    }
  }

  if (legacyCopy(url)) {
    showShareToast()
    return
  }

  window.prompt('Havolani nusxalash uchun Ctrl+C bosing:', url)
}

const isAdmin = computed(() => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  return user?.role === 'admin'
})

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    return null
  }
}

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
        updatedAt: foundClinic.updatedAt || new Date().toISOString()
      }
      editForm.value = { ...editForm.value, ...clinic.value }
    } else {
      clinicNotFound.value = true
    }
  } catch (error) {
    console.error('Error loading clinic:', error)
    clinicNotFound.value = true
  } finally {
    loading.value = false
  }
}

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

const cancelEdit = () => {
  editForm.value = { ...editForm.value, ...clinic.value }
  editMode.value = false
}

/* ===== LOGOTIP PICKER ===== */
const logoInput = ref(null)
function triggerLogoPicker() {
  logoInput.value?.click()
}
function onLogoChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  if (file.size > 4 * 1024 * 1024) {
    alert('Fayl hajmi 4 MB dan oshmasligi kerak')
    return
  }
  const reader = new FileReader()
  reader.onload = () => { editForm.value.cardImage = reader.result }
  reader.readAsDataURL(file)
  e.target.value = ''
}

/* ===== GALEREYA ===== */
const galleryInput = ref(null)
const newGalleryUrl = ref('')

function addGalleryUrl() {
  if (!newGalleryUrl.value) return
  const list = editGalleryList()
  list.push(newGalleryUrl.value.trim())
  editForm.value.gallery = list.join(', ')
  newGalleryUrl.value = ''
}

function triggerGalleryPicker() {
  galleryInput.value?.click()
}

function onGalleryFileChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  if (file.size > 4 * 1024 * 1024) {
    alert('Fayl hajmi 4 MB dan oshmasligi kerak')
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    const list = editGalleryList()
    list.push(reader.result)
    editForm.value.gallery = list.join(', ')
  }
  reader.readAsDataURL(file)
  e.target.value = ''
}

function removeGalleryImage(idx) {
  const list = editGalleryList()
  list.splice(idx, 1)
  editForm.value.gallery = list.join(', ')
}

/* ===== CONTACTS ===== */
const contactModal = ref({ show: false, type: '' })
const contactPhone = ref('')
const contactError = ref('')
const contactSending = ref(false)

async function handleContactClinic() {
  const user = getCurrentUser()
  if (!user) {
    contactPhone.value = ''
    contactError.value = ''
    contactModal.value = { show: true, type: 'phone' }
    return
  }

  await submitClinicContact({ userPhone: user.phone || '', userName: user.name, userEmail: user.email })
}

async function submitContactPhoneRequest() {
  contactError.value = ''
  const phone = contactPhone.value.trim()
  if (!phone || !/^[+0-9\s()-]{9,20}$/.test(phone)) {
    contactError.value = 'Iltimos, to‘g‘ri telefon raqamini kiriting'
    return
  }

  await submitClinicContact({ userPhone: phone })
}

async function submitClinicContact({ userPhone, userName = '', userEmail = '' }) {
  contactSending.value = true
  try {
    await axios.post(API_URL, {
      type: 'contact_request',
      clinicId: clinic.value.id,
      clinicName: clinic.value.name,
      userName,
      userEmail,
      userPhone,
      requestedAt: new Date().toISOString()
    })
    contactModal.value = { show: true, type: 'confirm' }
  } catch (e) {
    console.error('Mijoz so\'rovi saqlanmadi:', e)
    contactError.value = 'Xatolik yuz berdi, iltimos yana urinib ko‘ring'
  } finally {
    contactSending.value = false
  }
}

function closeContactModal() {
  contactModal.value = { show: false, type: '' }
  contactPhone.value = ''
  contactError.value = ''
}

const downloadClinicData = () => {
  const dataStr = JSON.stringify(clinic.value, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(dataBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = `clinic_${clinic.value.id}.json`
  link.click()
  URL.revokeObjectURL(url)
}

const uploadClinicData = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target?.result)
      editForm.value = { ...clinic.value, ...data, id: clinic.value.id }
      editMode.value = true
      alert('✅ Fayl yuklandi, o\'zgarishlarni saqlashni bosing')
    } catch (error) {
      alert('❌ Noto\'g\'ri fayl formati')
    }
  }
  reader.readAsText(file)
}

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

/* ===== INLINE SVG ICONLAR =====
   Tashqi icon-kutubxonasiz (loyihada lucide/heroicons kabi paket o'rnatilmagan),
   Navbar.vue komponentidagi uslubga mos ravishda inline SVG iconlar. */
const baseAttrs = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }

const IconArrowLeft = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('path', { d: 'M19 12H5M12 19l-7-7 7-7' }) ])
})
const IconSearch = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('circle', { cx: '11', cy: '11', r: '8' }), h('path', { d: 'M21 21l-4.35-4.35' }) ])
})
const IconEdit = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('path', { d: 'M12 20h9' }), h('path', { d: 'M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z' }) ])
})
const IconCheck = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('polyline', { points: '20 6 9 17 4 12' }) ])
})
const IconX = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('line', { x1: '18', y1: '6', x2: '6', y2: '18' }), h('line', { x1: '6', y1: '6', x2: '18', y2: '18' }) ])
})
const IconDownload = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }), h('polyline', { points: '7 10 12 15 17 10' }), h('line', { x1: '12', y1: '15', x2: '12', y2: '3' }) ])
})
const IconUpload = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }), h('polyline', { points: '17 8 12 3 7 8' }), h('line', { x1: '12', y1: '3', x2: '12', y2: '15' }) ])
})
const IconImage = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('rect', { x: '3', y: '3', width: '18', height: '18', rx: '2', ry: '2' }), h('circle', { cx: '8.5', cy: '8.5', r: '1.5' }), h('polyline', { points: '21 15 16 10 5 21' }) ])
})
const IconShare = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('circle', { cx: '18', cy: '5', r: '3' }), h('circle', { cx: '6', cy: '12', r: '3' }), h('circle', { cx: '18', cy: '19', r: '3' }), h('line', { x1: '8.59', y1: '13.51', x2: '15.42', y2: '17.49' }), h('line', { x1: '15.41', y1: '6.51', x2: '8.59', y2: '10.49' }) ])
})
const IconMapPin = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('path', { d: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z' }), h('circle', { cx: '12', cy: '10', r: '3' }) ])
})
const IconBuilding = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('rect', { x: '4', y: '2', width: '16', height: '20', rx: '1' }), h('line', { x1: '9', y1: '7', x2: '9', y2: '7' }), h('line', { x1: '9', y1: '11', x2: '9', y2: '11' }), h('line', { x1: '9', y1: '15', x2: '9', y2: '15' }), h('line', { x1: '15', y1: '7', x2: '15', y2: '7' }), h('line', { x1: '15', y1: '11', x2: '15', y2: '11' }), h('line', { x1: '15', y1: '15', x2: '15', y2: '15' }), h('line', { x1: '9', y1: '22', x2: '9', y2: '18' }), h('line', { x1: '15', y1: '22', x2: '15', y2: '18' }) ])
})
const IconClock = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('circle', { cx: '12', cy: '12', r: '10' }), h('polyline', { points: '12 6 12 12 16 14' }) ])
})
const IconPhone = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('path', { d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z' }) ])
})
const IconTelegram = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('line', { x1: '22', y1: '2', x2: '11', y2: '13' }), h('polygon', { points: '22 2 15 22 11 13 2 9 22 2' }) ])
})
const IconInstagram = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('rect', { x: '2', y: '2', width: '20', height: '20', rx: '5', ry: '5' }), h('path', { d: 'M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z' }), h('line', { x1: '17.5', y1: '6.5', x2: '17.51', y2: '6.5' }) ])
})
const IconYoutube = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('path', { d: 'M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z' }), h('polygon', { points: '9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02' }) ])
})
const IconGlobe = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('circle', { cx: '12', cy: '12', r: '10' }), h('line', { x1: '2', y1: '12', x2: '22', y2: '12' }), h('path', { d: 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z' }) ])
})
const IconLink = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('path', { d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' }), h('path', { d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' }) ])
})
const IconCheckCircle = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('path', { d: 'M22 11.08V12a10 10 0 1 1-5.93-9.14' }), h('polyline', { points: '22 4 12 14.01 9 11.01' }) ])
})
const IconInfo = defineComponent({ render: () =>
  h('svg', baseAttrs, [ h('circle', { cx: '12', cy: '12', r: '10' }), h('line', { x1: '12', y1: '16', x2: '12', y2: '12' }), h('line', { x1: '12', y1: '8', x2: '12.01', y2: '8' }) ])
})
</script>

<style scoped>
/* ============ DESIGN TOKENS (Premium Modern iOS Fluid Design) ============ */
.clinic-detail {
  --bg: #ffffff;
  --bg-card: #f5f5f7;
  --text: #1d1d1f;
  --text-soft: #424245;
  --text-muted: #6e6e73;
  --accent: #06c;
  --accent-light: rgba(0,102,204,0.1);
  --border: rgba(0, 0, 0, 0.08);
  --shadow-main: 0 8px 30px rgba(0, 0, 0, 0.04);
  --radius-xl: 24px;
  --radius-lg: 16px;
  --radius-sm: 12px;
}

.clinic-detail.dark {
  --bg: #000000;
  --bg-card: #1c1c1e;
  --text: #f5f5f7;
  --text-soft: #d1d1d6;
  --text-muted: #98989d;
  --accent: #2997ff;
  --accent-light: rgba(41, 151, 255, 0.15);
  --border: rgba(255, 255, 255, 0.12);
  --shadow-main: 0 12px 40px rgba(0, 0, 0, 0.5);
}

.clinic-detail {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro", Roboto, Helvetica, Arial, sans-serif;
  transition: all 0.3s ease;
  position: relative;
  padding-bottom: 100px;
}

.clinic-detail-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 24px;
  position: relative;
  z-index: 5;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
.clinic-content { animation: fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1); }

/* ============ ICON BASE ============ */
.ico { width: 16px; height: 16px; flex-shrink: 0; vertical-align: -3px; }
.ico-sm { width: 13px; height: 13px; }
.ico-xl { width: 34px; height: 34px; }

/* ============ FLOATING BACK BUTTON ============ */
.back-btn {
  position: absolute; top: 24px; left: 24px; z-index: 10;
  display: inline-flex; align-items: center; gap: 6px;
  padding: 10px 20px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.8); backdrop-filter: blur(20px);
  border: 1px solid rgba(0,0,0,0.05);
  color: #1d1d1f; cursor: pointer; font-weight: 600; font-size: 14px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  transition: all 0.2s ease;
}
.clinic-detail.dark .back-btn {
  background: rgba(30, 30, 30, 0.7);
  border-color: rgba(255,255,255,0.1);
  color: #fff;
}
.back-btn:hover { transform: scale(1.03); background: var(--bg-card); }

/* ============ ADMIN TOOLBAR ============ */
.admin-toolbar {
  display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
  max-width: 900px; margin: 0 auto; padding: 24px 24px 0;
}
.admin-toolbar__group { display: flex; gap: 8px; }
.action-btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 16px; border-radius: var(--radius-sm); border: 1px solid var(--border);
  font-weight: 600; font-size: 13px; cursor: pointer; background: var(--bg-card); color: var(--text-soft);
  transition: all 0.2s ease;
}
.action-btn:hover { background: var(--bg); color: var(--text); }
.save-btn { background: #34c759; color: #fff; border-color: #34c759; }
.save-btn:hover { background: #28a745; color: #fff; }
.cancel-btn { background: #ff3b30; color: #fff; border-color: #ff3b30; }
.cancel-btn:hover { background: #d92d20; color: #fff; }

/* ============ COVER HEADER ============ */
.cover {
  position: relative; width: 100%; height: 380px; overflow: hidden;
  background: linear-gradient(145deg, #1d1d1f, #424245);
}
.cover__img { width: 100%; height: 100%; object-fit: cover; }
.cover__placeholder {
  width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
  font-size: 80px; font-weight: 800; color: rgba(255,255,255,0.2); letter-spacing: -2px;
}
.cover__fade {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, transparent 40%, var(--bg) 100%);
}
.logo-edit-overlay {
  position: absolute; bottom: 30px; left: 24px; z-index: 6;
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
}

/* ============ TITLE ROW & SHARE ============ */
.title-row {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 24px;
  margin-top: -40px; position: relative; z-index: 10;
}
.title-left h1 { font-size: 36px; font-weight: 700; letter-spacing: -0.03em; margin: 0; line-height: 1.15; }
.title-input { font-size: 26px; font-weight: 700; }

.share-btn {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 10px 20px; border-radius: 999px; background: var(--bg-card);
  border: 1px solid var(--border); color: var(--text); font-size: 14px; font-weight: 600;
  cursor: pointer; box-shadow: var(--shadow-main); transition: all 0.2s ease;
}
.share-btn:hover { border-color: var(--accent); color: var(--accent); transform: translateY(-1px); }
.share-btn.is-copied { border-color: #34c759; color: #34c759; }

/* ============ MANZIL BO'LIMI ============ */
.address-section { margin-top: 20px; }
.address-block { display: flex; flex-direction: column; gap: 6px; }
.address-line, .landmark-line {
  display: flex; align-items: center; gap: 8px; font-size: 16px; color: var(--text-soft); margin: 0;
}
.landmark-line { color: var(--text-muted); font-size: 14.5px; }
.addr-icon { color: var(--accent); }

.description-block { background: var(--bg-card); padding: 24px; border-radius: var(--radius-lg); box-shadow: var(--shadow-main); }
.description-text { font-size: 16px; line-height: 1.65; color: var(--text-soft); margin: 0; white-space: pre-wrap; }

/* ============ CHIPS (Yo'nalishlar) ============ */
.chip-row { display: flex; flex-wrap: wrap; gap: 6px; }
.chip {
  font-size: 13px; font-weight: 500; padding: 6px 14px; border-radius: 999px;
  background: var(--accent-light); color: var(--accent);
}
.chip--muted { background: var(--bg-card); color: var(--text-muted); border: 1px solid var(--border); }

/* ============ SOCIAL & LINK BUTTONS ============ */
.social-row { display: flex; flex-wrap: wrap; gap: 10px; }
.social-link {
  display: inline-flex; align-items: center; gap: 7px;
  font-size: 14px; font-weight: 600; color: var(--text-soft); text-decoration: none;
  padding: 10px 18px; border-radius: var(--radius-sm); border: 1px solid var(--border);
  background: var(--bg-card); transition: all 0.2s ease;
}
.social-link:hover { border-color: var(--accent); color: var(--accent); transform: translateY(-1px); }
.phone-link { background: var(--accent); color: #fff; border-color: var(--accent); }
.phone-link:hover { background: #0062c4; color: #fff; }

.social-edit-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px;
}

/* ============ BLOCK STANDARDS ============ */
.block { margin-top: 40px; }
.block-title { font-size: 22px; font-weight: 700; color: var(--text); margin-bottom: 16px; letter-spacing: -0.01em; }

.hours-card, .contact-card {
  padding: 20px 24px; border-radius: var(--radius-lg); background: var(--bg-card);
  border: 1px solid var(--border); box-shadow: var(--shadow-main); display: flex; align-items: center; gap: 12px;
}
.hours-card__icon { color: var(--accent); width: 20px; height: 20px; }
.contact-card { flex-direction: column; align-items: flex-start; gap: 14px; }
.contact-row { display: flex; align-items: center; font-size: 15px; width: 100%; line-height: 1.4; }
.contact-row__title { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; width: 120px; color: var(--text-muted); flex-shrink: 0; }
.contact-row__value { color: var(--text-soft); }

/* ============ GALLERY BLOKI ============ */
.gallery-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px;
}
.gallery-img {
  width: 100%; height: 140px; object-fit: cover; border-radius: var(--radius-sm);
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.gallery-item { overflow: hidden; border-radius: var(--radius-sm); }
.gallery-item:hover .gallery-img { transform: scale(1.05); }

.gallery-edit-zone { background: var(--bg-card); padding: 20px; border-radius: var(--radius-lg); border: 1px solid var(--border); }
.gallery-edit-item { position: relative; }
.gallery-remove-btn {
  position: absolute; top: 8px; right: 8px; width: 24px; height: 24px; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center;
  background: rgba(255, 59, 48, 0.9); color: #fff; border: none; cursor: pointer;
}
.gallery-edit-actions { display: flex; flex-direction: column; gap: 12px; margin-top: 16px; }
.url-add-group { display: flex; gap: 8px; }

/* ============ STATISTIKA CARDLAR ============ */
.stats-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;
}
.stat-card {
  padding: 20px; border-radius: var(--radius-lg); background: var(--bg-card);
  border: 1px solid var(--border); box-shadow: var(--shadow-main);
}
.stat-card label {
  display: block; font-size: 12px; font-weight: 600; text-transform: uppercase;
  letter-spacing: 0.05em; color: var(--text-muted); margin-bottom: 8px;
}
.stat-value { font-size: 32px; font-weight: 700; color: var(--accent); margin: 0; }
.stat-value-text { font-size: 18px; font-weight: 600; color: var(--text-soft); margin: 0; }
.email-text { word-break: break-all; font-size: 15px; }

/* ============ FORM INPUTS ============ */
.detail-input, .detail-textarea {
  width: 100%; padding: 12px 16px; border-radius: var(--radius-sm); border: 1px solid var(--border);
  background: var(--bg); color: var(--text); font-family: inherit; font-size: 14px;
  box-sizing: border-box; transition: all 0.2s ease;
}
.detail-textarea { resize: vertical; }
.detail-input:focus, .detail-textarea:focus { outline: none; border-color: var(--accent); background: var(--bg-card); }
.edit-input-group { display: flex; flex-direction: column; gap: 6px; }
.field-label { font-size: 13px; font-weight: 600; color: var(--text-muted); }

/* ============ BOTTOM CALL TO ACTION ============ */
.bottom-cta {
  margin-top: 60px; padding: 40px 30px; border-radius: var(--radius-xl); text-align: center;
  background: var(--bg-card); border: 1px solid var(--border); box-shadow: var(--shadow-main);
}
.bottom-cta h2 { font-size: 24px; font-weight: 700; margin: 0 0 8px; }
.bottom-cta p { font-size: 15px; color: var(--text-muted); margin: 0 0 24px; }
.bottom-cta__actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }

.cta-primary {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 14px 32px; border-radius: 999px; background: var(--accent); color: #fff;
  font-weight: 600; font-size: 16px; border: none; cursor: pointer; transition: all 0.2s ease;
}
.cta-primary:hover { opacity: 0.95; transform: translateY(-1px); }
.cta-secondary {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 14px 32px; border-radius: 999px; border: 1px solid var(--border); color: var(--text-soft);
  font-weight: 600; font-size: 16px; text-decoration: none; background: var(--bg); transition: all 0.2s ease;
}
.cta-secondary:hover { border-color: var(--accent); color: var(--accent); }

/* ============ FOOTER META ============ */
.clinic-meta { margin-top: 40px; display: flex; gap: 24px; flex-wrap: wrap; justify-content: center; }
.meta-item { font-size: 13px; color: var(--text-muted); margin: 0; }

/* ============ TOAST & MODAL STATES ============ */
.toast-notification {
  position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
  display: inline-flex; align-items: center; gap: 8px;
  background: rgba(0, 0, 0, 0.85); color: #fff; padding: 12px 24px;
  border-radius: 999px; font-size: 14px; font-weight: 600; z-index: 100;
  box-shadow: 0 8px 24px rgba(0,0,0,0.2); animation: fadeUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.clinic-detail.dark .toast-notification { background: rgba(255, 255, 255, 0.95); color: #000; }

.empty-state, .loading { text-align: center; padding: 140px 24px; color: var(--text-muted); }
.empty-state .ico-xl { margin-bottom: 12px; }
.loading-spinner {
  width: 28px; height: 28px; border-radius: 50%; border: 3px solid var(--border);
  border-top-color: var(--accent); animation: spin 0.8s linear infinite; display: inline-block; margin-bottom: 12px;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ============ MODAL DOCK ============ */
.modal-overlay {
  position: fixed; inset: 0; z-index: 1000;
  background: rgba(0,0,0,0.4); backdrop-filter: blur(8px);
  display: flex; align-items: center; justify-content: center; padding: 24px;
}
.modal-box {
  width: 100%; max-width: 400px; background: var(--bg-card); border-radius: var(--radius-xl);
  padding: 36px 30px; text-align: center; border: 1px solid var(--border);
  box-shadow: 0 30px 60px rgba(0,0,0,0.3); animation: fadeUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.modal-icon { color: var(--accent); margin-bottom: 12px; }
.modal-icon--success { color: #34c759; }
.modal-text { font-size: 16px; font-weight: 500; color: var(--text-soft); margin: 0 0 26px; line-height: 1.5; }
.modal-actions { display: flex; flex-direction: column; gap: 8px; }
.modal-btn {
  width: 100%; padding: 12px 24px; border-radius: 999px; border: none; background: var(--accent); color: #fff;
  font-weight: 600; font-size: 15px; cursor: pointer; transition: all 0.2s ease;
}
.modal-btn--secondary { background: transparent; color: var(--text-muted); border: 1px solid transparent; }
.modal-btn--secondary:hover { color: var(--text-soft); }

/* ============ RESPONSIVE DESIGN ============ */
@media (max-width: 768px) {
  .cover { height: 240px; }
  .title-row { flex-direction: column; gap: 16px; margin-top: -30px; align-items: stretch; }
  .share-btn { justify-content: center; }
  .title-left h1 { font-size: 28px; text-align: center; }
  .address-block { text-align: center; align-items: center; }
  .address-line, .landmark-line { justify-content: center; }
  .stats-grid { grid-template-columns: 1fr; }
  .url-add-group { flex-direction: column; }
}
</style>