<template>
  <div class="admin" :class="{ dark: isDark }">

    <h1>{{ t.admin.title }}</h1>

    <!-- SO'ROVLAR -->
    <div class="card">
      <h2>{{ t.admin.requestsTitle }}</h2>

      <div v-for="user in pendingUsers" :key="user.id" class="request">
        <h3>{{ user.name }}</h3>
        <p>{{ user.email }}</p>
        <span>{{ user.role }}</span>

        <div class="actions">
          <button class="approve" @click="approveUser(user.id)">{{ t.admin.approveBtn }}</button>
          <button class="delete"  @click="rejectUser(user.id)">{{ t.admin.rejectBtn }}</button>
        </div>
      </div>
    </div>

    <!-- DOCTORLAR -->
    <div class="card">
      <h2>{{ t.admin.doctorListTitle }}</h2>

      <table>
        <thead>
          <tr>
            <th>{{ t.admin.colName }}</th>
            <th>{{ t.admin.colEmail }}</th>
            <th>{{ t.admin.colSpeciality }}</th>
            <th>{{ t.admin.colAction }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="doctor in doctors" :key="doctor.id">
            <td>{{ doctor.name }}</td>
            <td>{{ doctor.email }}</td>
            <td>{{ doctor.speciality }}</td>
            <td>
              <button class="delete" @click="deleteDoctor(doctor.id)">{{ t.admin.deleteBtn }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- BOSH SAHIFA SOZLAMALARI (HERO MATNI) -->
    <div class="card">
      <h2>{{ t.admin.heroSettingsTitle }}</h2>

      <input v-model="heroForm.heroTitle" :placeholder="t.admin.heroTitlePlaceholder" />
      <textarea v-model="heroForm.heroDesc" :placeholder="t.admin.heroDescPlaceholder"></textarea>

      <button @click="saveHeroSettings">
        {{ heroSaving ? t.admin.savingBtn : t.admin.saveBtn }}
      </button>
      <p v-if="heroSaved" class="save-success">{{ t.admin.savedMsg }}</p>
    </div>

    <!-- BANNER RASMLARI / ANIMATSIYALARI -->
    <div class="card">
      <h2>{{ t.admin.bannerSectionTitle }}</h2>
      <p class="section-hint">Rasm, GIF yoki video (animatsion banner) faylini kompyuteringizdan tanlang, yoki tayyor havola kiriting.</p>

      <!-- Fayldan tanlash: drag & drop yoki bosib tanlash -->
      <div
        class="dropzone"
        :class="{ 'is-dragover': isDragOver, 'has-file': !!bannerPreview }"
        @click="triggerFilePicker"
        @dragover.prevent="isDragOver = true"
        @dragleave.prevent="isDragOver = false"
        @drop.prevent="onBannerDrop"
      >
        <input
          ref="bannerFileInput"
          type="file"
          accept="image/*,video/mp4,video/webm"
          class="dropzone__input"
          @change="onBannerFileChange"
        />

        <template v-if="!bannerPreview">
          <svg class="dropzone__icon" viewBox="0 0 24 24" fill="none"><path d="M12 16V4M12 4 7 9M12 4l5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
          <p class="dropzone__text"><b>Faylni shu yerga tashlang</b> yoki bosib tanlang</p>
          <p class="dropzone__hint">PNG, JPG, GIF yoki MP4/WebM video · 4 MB gacha</p>
        </template>

        <template v-else>
          <video v-if="bannerMediaType === 'video'" :src="bannerPreview" class="dropzone__preview" muted loop autoplay playsinline></video>
          <img v-else :src="bannerPreview" class="dropzone__preview" alt="tanlangan banner" />
          <button type="button" class="dropzone__clear" @click.stop="clearBannerFile">Bekor qilish</button>
        </template>
      </div>

      <p v-if="bannerFileError" class="field-error">{{ bannerFileError }}</p>

      <div class="or-divider"><span>yoki havola orqali</span></div>

      <input v-model="newBannerUrl" :placeholder="t.admin.bannerUrlPlaceholder" :disabled="!!bannerPreview" />
      <button @click="addBanner" :disabled="(!bannerPreview && !newBannerUrl) || bannerSaving">
        {{ bannerSaving ? "Saqlanmoqda..." : t.admin.bannerAddBtn }}
      </button>

      <div class="banner-list">
        <div v-for="banner in banners" :key="banner.id" class="banner-item">
          <video v-if="banner.mediaType === 'video'" :src="banner.image" muted loop autoplay playsinline></video>
          <img v-else :src="banner.image" alt="banner" />
          <button class="delete" @click="deleteBanner(banner.id)">{{ t.admin.deleteBtn }}</button>
        </div>
        <p v-if="banners.length === 0" class="empty-note">{{ t.admin.bannerEmpty }}</p>
      </div>
    </div>

    <!-- ASOSIYLARI (HIGHLIGHTS) RASMLARI -->
    <div class="card">
      <h2>{{ t.admin.highlightSectionTitle }}</h2>
      <p class="section-hint">{{ t.admin.highlightSectionHint }}</p>

      <div class="highlight-tab-select">
        <button
          v-for="tab in highlightTabOptions" :key="tab.key"
          class="highlight-tab-btn"
          :class="{ 'is-active': tab.key === selectedHighlightTab }"
          @click="selectedHighlightTab = tab.key"
        >{{ tab.label }}</button>
      </div>

      <input v-model="newHighlightImageUrl" :placeholder="t.admin.highlightUrlPlaceholder" />
      <button @click="addHighlightImage">{{ t.admin.highlightAddBtnPrefix }} "{{ currentHighlightTabLabel }}"</button>

      <div class="banner-list">
        <div v-for="img in currentHighlightImages" :key="img.id" class="banner-item">
          <img :src="img.image" alt="highlight" />
          <button class="delete" @click="deleteHighlightImage(img.id)">{{ t.admin.deleteBtn }}</button>
        </div>
        <p v-if="currentHighlightImages.length === 0" class="empty-note">
          {{ t.admin.highlightEmptyPrefix }} "{{ currentHighlightTabLabel }}"
        </p>
      </div>
    </div>

    <div class="card">
      <h2>{{ t.admin.addClinicTitle }}</h2>

      <select v-model="selectedRegion" class="clinic-select">
        <option>Toshkent sh.</option>
        <option>Toshkent vil.</option>
        <option>Andijon</option>
        <option>Namangan</option>
        <option>Farg'ona</option>
        <option>Samarqand</option>
        <option>Buxoro</option>
        <option>Navoiy</option>
        <option>Jizzax</option>
        <option>Sirdaryo</option>
        <option>Qashqadaryo</option>
        <option>Surxondaryo</option>
        <option>Xorazm</option>
        <option>Qoraqalpog'iston</option>
      </select>

      <input v-model="clinic.name" :placeholder="t.admin.clinicNamePlaceholder" />
      <input v-model="clinic.phone" :placeholder="t.admin.clinicPhonePlaceholder" />
      <input v-model="clinic.adminPhone" :placeholder="t.admin.clinicAdminPhonePlaceholder" />
      <input v-model="clinic.address" :placeholder="t.admin.clinicAddressPlaceholder" />
      <input v-model="clinic.image" :placeholder="t.admin.clinicImagePlaceholder" />
      <input v-model="clinic.workStart" :placeholder="t.admin.clinicWorkStartPlaceholder" />
      <input v-model="clinic.workEnd" :placeholder="t.admin.clinicWorkEndPlaceholder" />
      <textarea v-model="clinic.description" :placeholder="t.admin.clinicDescPlaceholder"></textarea>
      <textarea v-model="clinic.services" :placeholder="t.admin.clinicServicesPlaceholder"></textarea>
      <textarea v-model="clinic.prices" :placeholder="t.admin.clinicPricesPlaceholder"></textarea>

      <button @click="addClinic">{{ t.admin.clinicAddBtn }}</button>
    </div>

    <div class="card">
      <h2>{{ t.admin.allClinicsTitle }}</h2>

      <div
        v-for="item in clinics"
        :key="item.id"
        class="request"
      >
        <img
          :src="item.image"
          style="width:100%;height:180px;object-fit:cover;border-radius:10px"
        />
        <h3>{{ item.name }}</h3>
        <p>{{ item.region }}</p>
        <p>{{ item.address }}</p>
        <p>{{ item.phone }}</p>
        <p>{{ item.workStart }} - {{ item.workEnd }}</p>
        <button class="delete" @click="deleteClinic(item.id)">{{ t.admin.deleteBtn2 }}</button>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";
import { useLang } from '../composables/useLang'
import { useTheme } from '../composables/useTheme'

const { t } = useLang()
const { isDark } = useTheme()

const API_URL = "https://69e88ff255d62f3479794c5d.mockapi.io/api/maktab/odam";

const doctors      = ref([]);
const pendingUsers = ref([]);

const loadDoctors = async () => {
  const res = await axios.get(API_URL);
  doctors.value = res.data.filter(
    user => user.role === "doctor" && user.approved === true
  );
};

const loadPendingUsers = async () => {
  const res = await axios.get(API_URL);
  pendingUsers.value = res.data.filter(
    user => (user.role === "doctor" || user.role === "admin") && user.approved === false
  );
};

const deleteDoctor = async (id) => {
  await axios.delete(`${API_URL}/${id}`);
  loadDoctors();
};

const approveUser = async (id) => {
  const user = pendingUsers.value.find(u => u.id === id);
  await axios.put(`${API_URL}/${id}`, { ...user, approved: true });
  loadPendingUsers();
  loadDoctors();
};

const rejectUser = async (id) => {
  await axios.delete(`${API_URL}/${id}`);
  loadPendingUsers();
};

onMounted(()=>{
  loadPendingUsers()
  loadClinics()
  loadHeroSettings()
  loadBanners()
  loadHighlightImages()
})
const selectedRegion = ref("Toshkent sh.")

const clinic = ref({
  name: "",
  region: "",
  address: "",
  phone: "",
  adminPhone: "",
  workStart: "",
  workEnd: "",
  image: "",
  description: "",
  prices: "",
  services: "",
  showHome: true
})

const clinics = ref([])
const loadClinics = async () => {
  const res = await axios.get(API_URL)
  clinics.value = res.data.filter(item => item.type === "clinic")
}
const addClinic = async () => {
  if (!clinic.value.name) return

  await axios.post(API_URL,{
      type:"clinic",
      name:clinic.value.name,
      region:selectedRegion.value,
      address:clinic.value.address,
      phone:clinic.value.phone,
      adminPhone:clinic.value.adminPhone,
      workStart:clinic.value.workStart,
      workEnd:clinic.value.workEnd,
      image:clinic.value.image,
      description:clinic.value.description,
      prices:clinic.value.prices,
      services:clinic.value.services,
      showHome:true
  })

  clinic.value={
      name:"",
      region:"",
      address:"",
      phone:"",
      adminPhone:"",
      workStart:"",
      workEnd:"",
      image:"",
      description:"",
      prices:"",
      services:"",
      showHome:true
  }

  loadClinics()
}
const deleteClinic = async(id)=>{
   await axios.delete(`${API_URL}/${id}`)
   loadClinics()
}

/* === BOSH SAHIFA SOZLAMALARI (HERO) === */
const heroForm    = ref({ heroTitle: "", heroDesc: "" })
const heroSaving  = ref(false)
const heroSaved   = ref(false)
let heroSettingsId = null

const loadHeroSettings = async () => {
  const res = await axios.get(API_URL)
  const settings = res.data.find(item => item.type === "settings")
  if (settings) {
    heroSettingsId = settings.id
    heroForm.value = {
      heroTitle: settings.heroTitle || "",
      heroDesc: settings.heroDesc || ""
    }
  }
}

const saveHeroSettings = async () => {
  heroSaving.value = true
  heroSaved.value = false
  try {
    if (heroSettingsId) {
      await axios.put(`${API_URL}/${heroSettingsId}`, {
        type: "settings",
        heroTitle: heroForm.value.heroTitle,
        heroDesc: heroForm.value.heroDesc
      })
    } else {
      const res = await axios.post(API_URL, {
        type: "settings",
        heroTitle: heroForm.value.heroTitle,
        heroDesc: heroForm.value.heroDesc
      })
      heroSettingsId = res.data.id
    }
    heroSaved.value = true
    setTimeout(() => heroSaved.value = false, 2000)
  } catch (error) {
    console.error("Sozlamalar saqlanmadi:", error)
  } finally {
    heroSaving.value = false
  }
}

/* === BANNER RASMLARI / ANIMATSIYALARI (fayldan yuklash + URL) ===
   MUHIM ESLATMA: mockapi.io faqat JSON saqlaydi, haqiqiy fayl serveri emas.
   Shu sababli tanlangan fayl base64 (Data URL) ko'rinishida "image" maydoniga
   yoziladi. Bu kichik fayllar (bir necha MB) uchun ishlaydi, lekin katta
   videolar yoki ko'p banner uchun mos emas — production loyihada fayllarni
   haqiqiy storage xizmatiga (masalan Firebase Storage, Cloudinary, S3)
   yuklab, faqat havolasini shu yerga saqlash to'g'riroq bo'ladi. */
const banners        = ref([])
const newBannerUrl    = ref("")
const bannerFileInput = ref(null)
const bannerPreview   = ref("")
const bannerMediaType = ref("image")
const bannerFileError = ref("")
const isDragOver       = ref(false)

const MAX_IMAGE_SIZE = 4 * 1024 * 1024  // 4 MB — rasm/GIF uchun
const MAX_VIDEO_SIZE = 1.2 * 1024 * 1024 // 1.2 MB — video uchun (base64'da ~1.6 MB bo'ladi, mockapi shuni ko'tara oladi)

const loadBanners = async () => {
  const res = await axios.get(API_URL)
  banners.value = res.data.filter(item => item.type === "banner")
}

function triggerFilePicker() {
  if (bannerPreview.value) return
  bannerFileInput.value?.click()
}

function readBannerFile(file) {
  bannerFileError.value = ""
  if (!file) return

  const isVideo = file.type.startsWith('video/')
  const isImage = file.type.startsWith('image/')
  if (!isVideo && !isImage) {
    bannerFileError.value = "Faqat rasm (jpg, png, gif) yoki video (mp4, webm) fayllarini tanlang."
    return
  }
  if (file.size > (isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE)) {
    bannerFileError.value = isVideo
      ? "Video hajmi 1.2 MB dan oshmasligi kerak (mockapi.io katta fayllarni qabul qilmaydi). Buning o'rniga videoni YouTube/Cloudinary'ga yuklab, havolasini pastdagi 'yoki havola orqali' maydoniga kiriting."
      : "Fayl hajmi 4 MB dan oshmasligi kerak."
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    bannerPreview.value = reader.result
    bannerMediaType.value = isVideo ? 'video' : 'image'
    newBannerUrl.value = "" // fayl tanlanganda URL maydoni o'chiriladi
  }
  reader.onerror = () => {
    bannerFileError.value = "Faylni o'qib bo'lmadi, qaytadan urinib ko'ring."
  }
  reader.readAsDataURL(file)
}

function onBannerFileChange(e) {
  const file = e.target.files?.[0]
  readBannerFile(file)
}

function onBannerDrop(e) {
  isDragOver.value = false
  const file = e.dataTransfer.files?.[0]
  readBannerFile(file)
}

function clearBannerFile() {
  bannerPreview.value = ""
  bannerMediaType.value = "image"
  bannerFileError.value = ""
  if (bannerFileInput.value) bannerFileInput.value.value = ""
}

function guessMediaTypeFromUrl(url) {
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(url) ? 'video' : 'image'
}

const bannerSaving = ref(false)

const addBanner = async () => {
  const usingFile = !!bannerPreview.value
  const image = usingFile ? bannerPreview.value : newBannerUrl.value
  if (!image) return

  const mediaType = usingFile ? bannerMediaType.value : guessMediaTypeFromUrl(newBannerUrl.value)
  bannerFileError.value = ""
  bannerSaving.value = true

  try {
    await axios.post(API_URL, {
      type: "banner",
      image,
      mediaType
    })
    newBannerUrl.value = ""
    clearBannerFile()
    await loadBanners()
  } catch (error) {
    // mockapi.io haqiqiy fayl serveri emas — base64'ga aylantirilgan video/rasm
    // juda katta bo'lsa, so'rov shu yerda rad etiladi (odatda 413 yoki tarmoq xatosi).
    console.error("Banner qo'shilmadi:", error)
    if (usingFile && mediaType === 'video') {
      bannerFileError.value = "Video saqlanmadi — fayl hajmi serverga nisbatan katta bo'lishi mumkin. Videoni biror hosting (masalan YouTube, Cloudinary) ga yuklab, havolasini 'yoki havola orqali' maydoniga joylashtirib ko'ring."
    } else {
      bannerFileError.value = "Banner saqlanmadi. Internet aloqasini tekshirib, qayta urinib ko'ring."
    }
  } finally {
    bannerSaving.value = false
  }
}

const deleteBanner = async (id) => {
  await axios.delete(`${API_URL}/${id}`)
  loadBanners()
}

/* === ASOSIYLARI (HIGHLIGHTS) RASMLARI === */
const highlightTabOptions = computed(() => [
  { key: 'fast', label: t.value.home.highlightFastLabel },
  { key: 'doctors', label: t.value.home.highlightDoctorsLabel },
  { key: 'clinics', label: t.value.home.highlightClinicsLabel },
  { key: 'care', label: t.value.home.highlightCareLabel }
])

const selectedHighlightTab = ref('fast')
const newHighlightImageUrl = ref("")
const highlightImages = ref([])

const currentHighlightTabLabel = computed(() => {
  const tab = highlightTabOptions.value.find(opt => opt.key === selectedHighlightTab.value)
  return tab ? tab.label : ""
})

const currentHighlightImages = computed(() =>
  highlightImages.value.filter(img => img.tabKey === selectedHighlightTab.value)
)

const loadHighlightImages = async () => {
  const res = await axios.get(API_URL)
  highlightImages.value = res.data.filter(item => item.type === "highlight")
}

const addHighlightImage = async () => {
  if (!newHighlightImageUrl.value) return
  await axios.post(API_URL, {
    type: "highlight",
    tabKey: selectedHighlightTab.value,
    image: newHighlightImageUrl.value
  })
  newHighlightImageUrl.value = ""
  loadHighlightImages()
}

const deleteHighlightImage = async (id) => {
  await axios.delete(`${API_URL}/${id}`)
  loadHighlightImages()
}
</script>

<style scoped>
.admin {
  --bg: #f8fafc;
  --bg-dark: #1e293b;
  --surface: white;
  --surface-dark: #2d3748;
  --text: #0f172a;
  --text-dark: #f1f5f9;
  --text-muted: #64748b;
  --text-muted-dark: #cbd5e1;
  --border: #dbeafe;
  --border-dark: #334155;
  --accent: #2563eb;
  
  min-height: 100vh;
  padding: 40px;
  background: var(--bg);
  color: var(--text);
  transition: background 0.3s ease, color 0.3s ease;
}

.admin.dark {
  background: var(--bg-dark);
  color: var(--text-dark);
}

h1 {
  text-align: center;
  color: #2563eb;
  margin-bottom: 30px;
}

.card {
  background: var(--surface);
  color: var(--text);
  padding: 25px;
  border-radius: 16px;
  margin-bottom: 25px;
  box-shadow: 0 10px 25px rgba(0,0,0,.08);
  transition: background 0.3s ease, color 0.3s ease;
}

.admin.dark .card {
  background: var(--surface-dark);
  color: var(--text-dark);
  box-shadow: 0 10px 25px rgba(0,0,0,.3);
}

.card h2 { 
  margin-bottom: 15px;
  color: var(--text);
}

.admin.dark .card h2 {
  color: var(--text-dark);
}

input {
  width: 100%;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
  box-sizing: border-box;
  background: var(--surface);
  color: var(--text);
  transition: all 0.3s ease;
}

.admin.dark input {
  background: #374151;
  border-color: var(--border-dark);
  color: var(--text-dark);
}

input:focus {
  outline: none;
  border-color: var(--accent);
}

input:disabled {
  opacity: .5;
  cursor: not-allowed;
}

textarea {
  width: 100%;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
  box-sizing: border-box;
  font-family: inherit;
  resize: vertical;
  min-height: 80px;
  background: var(--surface);
  color: var(--text);
  transition: all 0.3s ease;
}

.admin.dark textarea {
  background: #374151;
  border-color: var(--border-dark);
  color: var(--text-dark);
}

textarea:focus {
  outline: none;
  border-color: var(--accent);
}

.clinic-select {
  width: 100%;
  padding: 13px 18px;
  margin-bottom: 12px;
  border: 1px solid rgba(148, 163, 184, 0.3);
  border-radius: 14px;
  box-sizing: border-box;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  cursor: pointer;
  font-family: inherit;
  font-size: 15px;
  font-weight: 500;
  color: #1e40af;
  transition: all 0.25s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.5);
}

.admin.dark .clinic-select {
  background: rgba(55, 65, 81, 0.7);
  border-color: rgba(148, 163, 184, 0.3);
  color: #93c5fd;
}

.clinic-select:hover {
  background: rgba(255, 255, 255, 0.85);
  border-color: rgba(59, 130, 246, 0.5);
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.7);
}

.admin.dark .clinic-select:hover {
  background: rgba(55, 65, 81, 0.9);
  border-color: rgba(147, 197, 253, 0.5);
}

.clinic-select:focus {
  outline: none;
  border-color: rgba(59, 130, 246, 0.8);
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15), 0 8px 25px rgba(59, 130, 246, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.8);
}

.admin.dark .clinic-select:focus {
  background: rgba(55, 65, 81, 1);
  border-color: rgba(147, 197, 253, 0.8);
}

.clinic-select option {
  background: white;
  color: #1e40af;
  padding: 10px 12px;
  font-weight: 500;
}

.admin.dark .clinic-select option {
  background: #2d3748;
  color: #93c5fd;
}

button {
  border: none;
  padding: 12px 18px;
  border-radius: 10px;
  cursor: pointer;
  color: white;
  background: #2563eb;
  transition: all 0.3s ease;
}

button:hover { opacity: .9; }
button:disabled { opacity: .45; cursor: not-allowed; }

.request {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 15px;
  margin-bottom: 15px;
  transition: all 0.3s ease;
}

.admin.dark .request {
  border-color: var(--border-dark);
  background: #2d3748;
}

.request h3,
.request p {
  color: var(--text);
}

.admin.dark .request h3,
.admin.dark .request p {
  color: var(--text-dark);
}

.request span {
  display: inline-block;
  margin-top: 8px;
  background: #dbeafe;
  color: #2563eb;
  padding: 4px 10px;
  border-radius: 20px;
  transition: all 0.3s ease;
}

.admin.dark .request span {
  background: rgba(147, 197, 253, 0.2);
  color: #93c5fd;
}

.actions { margin-top: 15px; display: flex; gap: 10px; }
.approve { background: #22c55e; }
.delete  { background: #ef4444; }

table { width: 100%; border-collapse: collapse; }

tbody tr {
  transition: all 0.3s ease;
}

th, td {
  border-bottom: 1px solid #e2e8f0;
  padding: 12px;
  text-align: left;
  color: var(--text);
}

.admin.dark th,
.admin.dark td {
  border-color: var(--border-dark);
  color: var(--text-dark);
}

th { 
  background: #eff6ff; 
}

.admin.dark th {
  background: #1f2937;
}

/* Hero sozlamalari saqlandi xabari */
.save-success {
  color: #22c55e;
  font-weight: 600;
  font-size: 14px;
  margin-top: 8px;
}

/* ============ BANNER DROPZONE (fayldan tanlash) ============ */
.section-hint {
  font-size: 13px;
  color: var(--text-muted);
  margin: -6px 0 16px;
  line-height: 1.5;
}

.dropzone {
  position: relative;
  border: 1.5px dashed var(--border);
  border-radius: 14px;
  padding: 28px 18px;
  text-align: center;
  cursor: pointer;
  background: rgba(37, 99, 235, 0.02);
  transition: border-color .25s ease, background .25s ease, transform .15s ease;
  margin-bottom: 14px;
}
.admin.dark .dropzone {
  border-color: var(--border-dark);
  background: rgba(147, 197, 253, 0.04);
}
.dropzone:hover { border-color: var(--accent); background: rgba(37, 99, 235, 0.05); }
.dropzone.is-dragover {
  border-color: var(--accent);
  background: rgba(37, 99, 235, 0.09);
  transform: scale(1.01);
}
.dropzone.has-file { cursor: default; padding: 14px; }
.dropzone__input { position: absolute; inset: 0; opacity: 0; pointer-events: none; }
.dropzone__icon { width: 30px; height: 30px; color: var(--accent); margin-bottom: 10px; }
.dropzone__text { font-size: 14px; color: var(--text); margin: 0; }
.dropzone__text b { font-weight: 600; }
.dropzone__hint { font-size: 12px; color: var(--text-muted); margin: 6px 0 0; }
.dropzone__preview {
  width: 100%; max-height: 220px; object-fit: cover; border-radius: 10px; display: block;
}
.dropzone__clear {
  margin-top: 12px; background: #ef4444; font-size: 13px; padding: 8px 16px;
}

.field-error {
  color: #ef4444; font-size: 13px; margin: -6px 0 14px; font-weight: 500;
}

.or-divider {
  display: flex; align-items: center; gap: 12px; margin: 4px 0 14px;
  color: var(--text-muted); font-size: 12px; text-transform: uppercase; letter-spacing: .05em;
}
.or-divider::before, .or-divider::after {
  content: ""; flex: 1; height: 1px; background: var(--border);
}
.admin.dark .or-divider::before, .admin.dark .or-divider::after { background: var(--border-dark); }

/* Banner rasmlari ro'yxati */
.banner-list {
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 14px;
}
.banner-item {
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
  background: var(--surface);
}
.admin.dark .banner-item {
  border-color: var(--border-dark);
  background: #374151;
}
.banner-item img,
.banner-item video {
  width: 100%;
  height: 100px;
  object-fit: cover;
  display: block;
}
.banner-item button {
  width: 100%;
  border-radius: 0;
  font-size: 13px;
  padding: 8px;
}
.empty-note {
  color: var(--text-muted);
  font-size: 14px;
  grid-column: 1 / -1;
}

/* Asosiylari (highlights) bo'limi */
.highlight-tab-select {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
.highlight-tab-btn {
  padding: 9px 16px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-muted);
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.25s ease;
}
.admin.dark .highlight-tab-btn {
  border-color: var(--border-dark);
}
.highlight-tab-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}
.highlight-tab-btn.is-active {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}
</style>