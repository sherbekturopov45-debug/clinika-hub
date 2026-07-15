<template>
  <div class="home" :class="{ dark: isDark }">

    <!-- HERO — Apple uslubida + 3D zarrachali animatsiya fon sifatida -->
    <section class="hero">
      <canvas ref="heroCanvasRef" class="hero-3d" aria-hidden="true"></canvas>

      <p class="hero-eyebrow">{{ t.home.heroEyebrow }}</p>
      <h1 class="hero-title">{{ heroSettings.heroTitle || t.home.heroTitle }}</h1>
      <p class="hero-desc">{{ heroSettings.heroDesc || t.home.heroDesc }}</p>

      <div class="hero-actions">
        <a href="#explore" class="hero-link hero-link--primary">{{ t.home.heroPrimaryBtn }}</a>
        <a href="#highlights" class="hero-link">{{ t.home.heroSecondaryBtn }} &rsaquo;</a>
        <button class="hero-link hero-link--emergency" @click="openEmergency">Tez yordam bilan bog'lanish</button>
      </div>

      <div v-if="banners.length" class="hero-stage">
        <template v-for="(banner, idx) in banners" :key="banner.id">
          <!-- Animatsion banner (video/gif) bo'lsa <video>, oddiy rasm bo'lsa <img> ko'rsatiladi -->
          <video
            v-if="banner.mediaType === 'video'"
            class="hero-stage__img"
            :class="{ 'is-active': idx === activeBanner }"
            :src="banner.image"
            autoplay muted loop playsinline
          ></video>
          <img
            v-else
            :src="banner.image"
            class="hero-stage__img"
            :class="{ 'is-active': idx === activeBanner }"
            alt="banner"
          />
        </template>
        <div class="hero-stage__dots">
          <span
            v-for="(banner, idx) in banners"
            :key="banner.id"
            class="hero-stage__dot"
            :class="{ 'is-active': idx === activeBanner }"
            @click="activeBanner = idx"
          ></span>
        </div>
      </div>

      <button class="scroll-cue" aria-label="Pastga aylantirish" @click="scrollToId('highlights')">
        <span></span>
      </button>
    </section>

    <!-- HIGHLIGHTS — Apple "Get the highlights" tab bo'limi -->
    <section id="highlights" class="highlights reveal">
      <h2 class="section-label">{{ t.home.highlightsLabel }}</h2>
      <div class="highlights-tabs">
        <button
          v-for="(tab, idx) in highlightTabs" :key="tab.key"
          class="highlights-tab"
          :class="{ 'is-active': idx === activeTab }"
          @click="activeTab = idx"
        >{{ tab.label }}</button>
      </div>

      <transition name="fade" mode="out-in">
        <div :key="activeTab" class="highlights-panel">
          <p class="highlights-text">{{ highlightTabs[activeTab].text }}</p>

          <div v-if="currentHighlightImages.length" class="highlights-visual highlights-visual--photo">
            <img
              v-for="(img, idx) in currentHighlightImages"
              :key="img.id"
              :src="img.image"
              class="highlights-visual__img"
              :class="{ 'is-active': idx === highlightImageIndex }"
              alt="highlight"
            />
          </div>
          <div v-else class="highlights-visual" :class="highlightTabs[activeTab].tone"></div>
        </div>
      </transition>
    </section>

    <!-- FILTER / SEARCH -->
    <section id="explore" class="filter-panel reveal">
      <h2 class="section-label">{{ t.home.exploreLabel }}</h2>
      <div class="filter-row">
        <div class="search-field">
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="t.home.searchPlaceholder"
            class="search-field__input"
          />
        </div>

        <div class="region-field" :class="{ 'is-open': isRegionOpen }" ref="regionFieldRef">
          <button type="button" class="region-field__trigger" @click="isRegionOpen = !isRegionOpen">
            <span>{{ selectedRegion }}</span>
            <span class="region-field__arrow">⌄</span>
          </button>
          <ul v-if="isRegionOpen" class="region-field__menu">
            <li
              v-for="region in regions" :key="region"
              class="region-field__option"
              :class="{ 'is-selected': region === selectedRegion }"
              @click="selectRegion(region)"
            >{{ region }}</li>
          </ul>
        </div>
      </div>
    </section>

    <div class="branch-count reveal">
      <h3>
        <template v-if="selectedRegion === 'Hammasi'">{{ t.home.branchCount }}: {{ filteredBranches.length }} ta</template>
        <template v-else>{{ selectedRegion }} {{ t.home.branchCount }}: {{ filteredBranches.length }} ta</template>
      </h3>
    </div>

    <!-- Yuklanmoqda holati -->
    <div v-if="isLoading" class="stats reveal">
      <div v-for="n in 4" :key="n" class="card card--skeleton">
        <div class="skel-line skel-line--title"></div>
        <div class="skel-line"></div>
        <div class="skel-line skel-line--short"></div>
        <div class="skel-line skel-line--btn"></div>
      </div>
    </div>

    <!-- Xatolik holati -->
    <div v-else-if="loadError" class="error-box reveal">
      <h3>Maʼlumotlarni yuklab boʻlmadi</h3>
      <p>Server bilan aloqa vaqtincha uzildi. Internet aloqangizni tekshirib, qayta urinib koʻring.</p>
      <button class="details-btn" @click="loadPageData">Qayta urinish</button>
    </div>

    <div v-else class="stats reveal" :class="{ 'stats--few': filteredBranches.length <= 1 }">
      <div
        v-for="branch in filteredBranches" :key="branch.id"
        class="card"
        @mousemove="handleTilt"
        @mouseleave="resetTilt"
      >
        <h2>{{ branch.name }}</h2>
        <p>{{ branch.address }}</p>
        <p class="card-phone">{{ branch.phone }}</p>
        <button class="details-btn" @click="$router.push(`/clinic/${branch.id}`)">
          {{ t.clinic.details }}
        </button>
      </div>
      <div v-if="filteredBranches.length === 0" class="card card--empty">
        <h2>{{ t.home.branchNotFound }}</h2>
        <p>{{ t.home.branchNotFoundDesc }}</p>
      </div>
    </div>

    <!-- PERKS -->
    <section class="perks reveal">
      <h2 class="perks-title">{{ t.home.perksTitle }}</h2>
      <p class="perks-sub">{{ t.home.perksSub }}</p>

      <div class="perks-grid">
        <div class="perk-card" @mousemove="handleTilt" @mouseleave="resetTilt">
          <svg class="perk-icon" viewBox="0 0 24 24" fill="none"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
          <h3>{{ t.home.perkFastTitle }}</h3>
          <p>{{ t.home.perkFastDesc }}</p>
        </div>
        <div class="perk-card" @mousemove="handleTilt" @mouseleave="resetTilt">
          <svg class="perk-icon" viewBox="0 0 24 24" fill="none"><path d="M12 21s-7-4.35-9.5-8.6C.7 8.9 2.4 5 6 5c2 0 3.3 1.1 4 2 0 0 1.5 0 3 0 .7-.9 2-2 4-2 3.6 0 5.3 3.9 3.5 7.4C19 16.65 12 21 12 21Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
          <h3>{{ t.home.perkDoctorsTitle }}</h3>
          <p>{{ t.home.perkDoctorsDesc }}</p>
        </div>
        <div class="perk-card" @mousemove="handleTilt" @mouseleave="resetTilt">
          <svg class="perk-icon" viewBox="0 0 24 24" fill="none"><path d="M4 21V9l8-5 8 5v12" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 21v-7h6v7" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
          <h3>{{ t.home.perkClinicsTitle }}</h3>
          <p>{{ t.home.perkClinicsDesc }}</p>
        </div>
        <div class="perk-card" @mousemove="handleTilt" @mouseleave="resetTilt">
          <svg class="perk-icon" viewBox="0 0 24 24" fill="none"><path d="M12 2 4 5v6c0 5 3.4 8.7 8 11 4.6-2.3 8-6 8-11V5l-8-3Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
          <h3>{{ t.home.perkTrustTitle }}</h3>
          <p>{{ t.home.perkTrustDesc }}</p>
        </div>
      </div>

      <!-- Fikr qoldirish tugmasi -->
      <div style="text-align: center; margin-top: 40px;">
        <button @click="openFeedbackModal" class="hero-link hero-link--primary" style="padding: 13px 24px; font-size: 15px; display: inline-flex; align-items: center; gap: 8px;">
          <Icon name="thought" :size="16" /> Fikr qoldirish
        </button>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="footer">
      <div class="footer-inner">
        <div class="footer-brand">
          <span class="footer-logo">ClinicMS</span>
          <p class="footer-desc">{{ t.home.heroDesc }}</p>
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
  
  <!-- Emergency modal -->
  <div v-if="showEmergencyModal" class="emergency-overlay" @click.self="closeEmergency">
    <div class="emergency-card">
      <h3>Tez yordam uchun telefon raqamingizni kiriting</h3>
      <p class="hint">Operator siz bilan bog'lanadi — raqamni to'g'ri kiriting</p>
      <input v-model="emPhone" type="tel" placeholder="+998901234567" class="em-input" />
      <p v-if="emError" class="em-error">Noto'g'ri kiritdingiz</p>
          <p v-if="emSuccess" class="em-success">So'rovingiz yuborildi. Rahmat!</p>
      <div class="em-actions">
        <button class="em-btn em-btn--cancel" @click="closeEmergency">Bekor qilish</button>
        <button class="em-btn em-btn--send" :disabled="isSending" @click="submitEmergency">Yuborish</button>
      </div>
    </div>
  </div>

  <!-- Feedback modal (Fikr qoldirish) -->
  <div v-if="showFeedbackModal" class="emergency-overlay" @click.self="closeFeedbackModal">
    <div class="emergency-card">
      <h3 style="display:flex; align-items:center; gap:8px; justify-content:center;"><Icon name="thought" :size="20" /> Fikringiz bizga muhim</h3>
      <p class="hint">Sayt haqida fikr yoki takliflarini qoldiring</p>
      <input v-model="feedbackForm.name" type="text" placeholder="Ismingiz" class="em-input" />
      <input v-model="feedbackForm.email" type="email" placeholder="Email" class="em-input" />
      <textarea v-model="feedbackForm.text" placeholder="Fikringiz..." class="em-input" style="min-height: 100px; resize: vertical;"></textarea>
      <p v-if="feedbackError" class="em-error" style="display:flex; align-items:center; gap:6px; justify-content:center;"><Icon name="alert" :size="15" /> {{ feedbackError }}</p>
      <p v-if="feedbackSuccess" class="em-success">Rahmat! Fikringiz olingan!</p>
      <div class="em-actions">
        <button class="em-btn em-btn--cancel" @click="closeFeedbackModal">Bekor qilish</button>
        <button class="em-btn em-btn--send" :disabled="feedbackSending" @click="submitFeedback">Yuborish</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onActivated, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { useLang } from '../composables/useLang'
import { useTheme } from '../composables/useTheme'
import Icon from '../components/Icon.vue'

const { t } = useLang()
const { isDark } = useTheme()

const API_URL = "https://69e88ff255d62f3479794c5d.mockapi.io/api/maktab/odam"

const regions = ref([
  'Hammasi',
  'Toshkent sh.', 'Toshkent vil.', 'Andijon', 'Buxoro',
  'Fargʻona', 'Jizzax', 'Xorazm', 'Namangan',
  'Navoiy', 'Qashqadaryo', 'Samarqand', 'Sirdaryo', 'Surxondaryo'
])

const selectedRegion = ref('Hammasi')
const searchQuery    = ref('')
const isRegionOpen   = ref(false)
const regionFieldRef = ref(null)
const clinics        = ref([])
const isLoading       = ref(true)
const loadError       = ref(false)

const heroSettings = ref({ heroTitle: '', heroDesc: '' })
const banners      = ref([])
const activeBanner = ref(0)
let bannerTimer = null

const activeTab = ref(0)
const highlightTabs = computed(() => [
  { key: 'fast', label: t.value.home.highlightFastLabel, text: t.value.home.highlightFastText, tone: 'tone-blue' },
  { key: 'doctors', label: t.value.home.highlightDoctorsLabel, text: t.value.home.highlightDoctorsText, tone: 'tone-purple' },
  { key: 'clinics', label: t.value.home.highlightClinicsLabel, text: t.value.home.highlightClinicsText, tone: 'tone-green' },
  { key: 'care', label: t.value.home.highlightCareLabel, text: t.value.home.highlightCareText, tone: 'tone-orange' }
])

const highlightImages    = ref([])
const highlightImageIndex = ref(0)
let highlightImageTimer = null

const currentHighlightImages = computed(() => {
  const tabKey = highlightTabs.value[activeTab.value].key
  return highlightImages.value.filter(img => img.tabKey === tabKey)
})

function startHighlightImageRotation() {
  if (highlightImageTimer) clearInterval(highlightImageTimer)
  highlightImageTimer = setInterval(() => {
    const total = currentHighlightImages.value.length
    if (total > 1) {
      highlightImageIndex.value = (highlightImageIndex.value + 1) % total
    }
  }, 3500)
}

watch(activeTab, () => {
  highlightImageIndex.value = 0
  startHighlightImageRotation()
})

function selectRegion(region) {
  selectedRegion.value = region
  isRegionOpen.value   = false
}

function handleClickOutside(event) {
  if (regionFieldRef.value && !regionFieldRef.value.contains(event.target))
    isRegionOpen.value = false
}

function scrollToId(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/* 3D tilt — kartalar va perk bloklar uchun umumiy handler */
function handleTilt(e) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  el.style.transform = `perspective(700px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`
}
function resetTilt(e) {
  e.currentTarget.style.transform = ''
}

/* Ilgari bu yerda 4 ta alohida funksiya (loadClinics, loadHeroSettings, loadBanners,
   loadHighlightImages) har biri butun API jadvalini qaytadan yuklab olar edi.
   Endi bitta so'rov bilan barcha turdagi ma'lumotlar olinadi — tezlik uchun. */
const loadPageData = async () => {
  isLoading.value = true
  loadError.value = false
  try {
    const res = await axios.get(API_URL)
    const data = res.data

    clinics.value = data.filter(item => item.type === "clinic" && item.showHome === true)

    const settings = data.find(item => item.type === "settings")
    if (settings) {
      heroSettings.value = {
        heroTitle: settings.heroTitle || '',
        heroDesc: settings.heroDesc || ''
      }
    }

    banners.value = data.filter(item => item.type === "banner")
    highlightImages.value = data.filter(item => item.type === "highlight")
  } catch (error) {
    console.error("Bosh sahifa ma'lumotlari yuklanmadi:", error)
    loadError.value = true
  } finally {
    isLoading.value = false
  }
}

function startBannerRotation() {
  if (bannerTimer) clearInterval(bannerTimer)
  bannerTimer = setInterval(() => {
    if (banners.value.length > 1) {
      activeBanner.value = (activeBanner.value + 1) % banners.value.length
    }
  }, 4000)
}

let observer = null
function setupRevealAnimation() {
  observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: 0.12 })

  document.querySelectorAll('.home .reveal').forEach(el => observer.observe(el))
}

/* ---------- 3D hero animatsiyasi (toza canvas, hech qanday tashqi kutubxonasiz) ---------- */
const heroCanvasRef = ref(null)
let heroRaf = null
let heroResizeHandler = null
let heroMoveHandler = null

function initHero3D() {
  const canvas = heroCanvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  let w = 0, h = 0

  function resize() {
    const rect = canvas.getBoundingClientRect()
    w = rect.width; h = rect.height
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  resize()
  heroResizeHandler = resize
  window.addEventListener('resize', resize)

  const COUNT = 220
  const points = []
  for (let i = 0; i < COUNT; i++) {
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(Math.random() * 2 - 1)
    points.push({
      x: Math.sin(phi) * Math.cos(theta),
      y: Math.sin(phi) * Math.sin(theta),
      z: Math.cos(phi)
    })
  }

  let rotY = 0
  let rotX = 0.35
  let targetMX = 0, targetMY = 0, mx = 0, my = 0

  function onMove(e) {
    const rect = canvas.getBoundingClientRect()
    targetMX = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    targetMY = ((e.clientY - rect.top) / rect.height - 0.5) * 2
  }
  heroMoveHandler = onMove
  window.addEventListener('mousemove', onMove)

  function drawRing(tilt, phase, color) {
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.rotate(phase)
    ctx.scale(1, tilt)
    ctx.beginPath()
    ctx.ellipse(0, 0, Math.min(w, h) * 0.34, Math.min(w, h) * 0.34, 0, 0, Math.PI * 2)
    ctx.strokeStyle = color
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.restore()
  }

  function frame() {
    heroRaf = requestAnimationFrame(frame)
    if (!w || !h) return
    ctx.clearRect(0, 0, w, h)

    mx += (targetMX - mx) * 0.04
    my += (targetMY - my) * 0.04

    if (!reducedMotion) {
      rotY += 0.0026 + mx * 0.0009
      rotX = 0.35 + my * 0.2
    }

    const accent = isDark.value ? '41,151,255' : '6,102,204'
    drawRing(0.34, rotY * 0.6, `rgba(${accent},0.22)`)
    drawRing(0.5, -rotY * 0.4 + 1.1, `rgba(${accent},0.14)`)

    const cosY = Math.cos(rotY), sinY = Math.sin(rotY)
    const cosX = Math.cos(rotX), sinX = Math.sin(rotX)
    const cx = w / 2, cy = h / 2
    const scale = Math.min(w, h) * 0.34

    const projected = points.map(p => {
      let x = p.x * cosY - p.z * sinY
      let z = p.x * sinY + p.z * cosY
      let y = p.y * cosX - z * sinX
      z = p.y * sinX + z * cosX
      const persp = 2.4 / (2.4 - z)
      return { x: cx + x * scale * persp, y: cy + y * scale * persp, z, persp }
    }).sort((a, b) => a.z - b.z)

    projected.forEach(p => {
      const alpha = Math.min(Math.max(0.18 + (p.persp - 0.6) * 0.55, 0.08), 0.95)
      const size = Math.max(0.6, 1.7 * p.persp)
      ctx.beginPath()
      ctx.arc(p.x, p.y, size, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${accent},${alpha})`
      ctx.fill()
    })
  }
  frame()
}

function destroyHero3D() {
  if (heroRaf) cancelAnimationFrame(heroRaf)
  if (heroResizeHandler) window.removeEventListener('resize', heroResizeHandler)
  if (heroMoveHandler) window.removeEventListener('mousemove', heroMoveHandler)
}

/* Sahifa boshqa sahifaga o'tib qaytganida har doim tepadan boshlanishi uchun */
function resetScroll() {
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
}

onMounted(async () => {
  resetScroll()
  document.addEventListener('click', handleClickOutside)
  await loadPageData()
  startBannerRotation()
  startHighlightImageRotation()
  initHero3D()
  nextTick(setupRevealAnimation)
})
onActivated(() => {
  // komponent <keep-alive> ichida saqlanadigan bo'lsa ham tepadan boshlanadi
  resetScroll()
})
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  if (bannerTimer) clearInterval(bannerTimer)
  if (highlightImageTimer) clearInterval(highlightImageTimer)
  if (observer) observer.disconnect()
  destroyHero3D()
})


const filteredBranches = computed(() =>
  clinics.value.filter(c => {
    const matchesRegion = selectedRegion.value === 'Hammasi' || c.region === selectedRegion.value
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      c.address.toLowerCase().includes(searchQuery.value.toLowerCase())
    return matchesRegion && matchesSearch
  })
)

/* === Emergency / Tez yordam modal === */
const router = useRouter()
const showEmergencyModal = ref(false)
const emPhone = ref('')
const emError = ref(false)
const emSuccess = ref(false)
const isSending = ref(false)

function openEmergency() {
  emPhone.value = ''
  emError.value = false
  emSuccess.value = false
  showEmergencyModal.value = true
}
function closeEmergency() {
  showEmergencyModal.value = false
}

function validatePhone(ph) {
  if (!ph) return false
  const cleaned = ph.replace(/[^0-9+]/g, '')
  return /^\+?\d{9,13}$/.test(cleaned)
}

async function submitEmergency() {
  emError.value = false
  const phone = emPhone.value.trim()
  if (!validatePhone(phone)) {
    emError.value = true
    return
  }
  isSending.value = true
  try {
    await axios.post(API_URL, {
      type: 'contact_request',
      userPhone: phone,
      requestedAt: new Date().toISOString()
    })
    // success — show brief success state, admin will see requests when they open Admin
    emSuccess.value = true
    setTimeout(() => {
      closeEmergency()
    }, 1100)
  } catch (err) {
    console.error('Emergency request failed', err)
    emError.value = true
  } finally {
    isSending.value = false
  }
}

/* === Feedback modal (Fikr qoldirish) === */
const showFeedbackModal = ref(false)
const feedbackForm = ref({
  name: '',
  email: '',
  text: ''
})
const feedbackError = ref(false)
const feedbackSuccess = ref(false)
const feedbackSending = ref(false)

function openFeedbackModal() {
  feedbackForm.value = { name: '', email: '', text: '' }
  feedbackError.value = false
  feedbackSuccess.value = false
  showFeedbackModal.value = true
}

function closeFeedbackModal() {
  showFeedbackModal.value = false
}

async function submitFeedback() {
  feedbackError.value = false
  const form = feedbackForm.value
  
  if (!form.name.trim() || !form.email.trim() || !form.text.trim()) {
    feedbackError.value = "Barcha feldlarni to'ldiring"
    return
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    feedbackError.value = "Email noto'g'ri"
    return
  }

  feedbackSending.value = true
  try {
    await axios.post(API_URL, {
      type: 'comment',
      userName: form.name,
      userEmail: form.email,
      page: 'Home',
      text: form.text,
      createdAt: new Date().toISOString(),
      approved: false
    })
    feedbackSuccess.value = true
    setTimeout(() => closeFeedbackModal(), 1200)
  } catch (err) {
    console.error('Feedback qo\'shilmadi', err)
    feedbackError.value = "Xatolik bor, qayta urinib ko'ring"
  } finally {
    feedbackSending.value = false
  }
}
</script>

<style>
/* Global: smooth scroll faqat shu sahifa ichidagi anchorlar uchun emas, butun saytga ta'sir qilishi kerak
   bo'lsa, buni asosiy global.css fayliga ko'chiring. Hozircha xavfsiz tarzda shu yerda qoldirildi. */
html { scroll-behavior: smooth; }
</style>

<style scoped>
/* ============ APPLE-STYLE TOKENS — BARCHA SAHIFALAR UCHUN UMUMIY ============ */
.home {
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
  --glass:       rgba(255,255,255,0.6);
}
/* DARK MODE — Apple "true black" uslubi: neytral qora/kul rang, tomiri ko'k emas */
.home.dark {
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
  --glass:       rgba(28,28,30,0.6);
}

.home {
  min-height: 100vh;
  max-width: 1400px;
  margin: auto;
  padding: 0;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  transition: background 0.45s ease, color 0.45s ease;
  position: relative;
}

.reveal { opacity: 0; transform: translateY(24px); transition: opacity 0.8s cubic-bezier(.2,.7,.2,1), transform 0.8s cubic-bezier(.2,.7,.2,1); }
.reveal.is-visible { opacity: 1; transform: none; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.35s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.section-label {
  font-size: 13px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase;
  color: var(--text-muted); text-align: center; margin-bottom: 8px;
}

/* ============ HERO ============ */
.hero {
  position: relative;
  text-align: center;
  padding: 100px 22px 0;
  overflow: hidden;
}
.hero-3d {
  position: absolute;
  top: -40px; left: 50%; transform: translateX(-50%);
  width: min(900px, 100%); height: 520px;
  pointer-events: none;
  z-index: 0;
}
.hero-eyebrow, .hero-title, .hero-desc, .hero-actions, .hero-stage, .scroll-cue { position: relative; z-index: 1; }
.hero-eyebrow {
  font-size: 17px; font-weight: 600; color: var(--accent); margin-bottom: 6px;
}
.hero-title {
  font-size: 56px; font-weight: 700; letter-spacing: -0.015em; line-height: 1.07;
  color: var(--text); max-width: 920px; margin: 0 auto;
}
.home.dark .hero-title {
  background: linear-gradient(135deg, #f5f6fa 40%, #b9c2cf 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.hero-desc {
  font-size: 21px; font-weight: 400; line-height: 1.45; color: var(--text-muted);
  max-width: 620px; margin: 18px auto 0;
}
.hero-actions {
  display: flex; gap: 28px; justify-content: center; align-items: center;
  margin-top: 26px;
}
.hero-link {
  font-size: 19px; color: var(--accent); text-decoration: none;
  transition: color .25s ease;
}
.hero-link:hover { text-decoration: underline; }
.hero-link--primary {
  background: var(--accent); color: #fff; padding: 11px 22px; border-radius: 980px;
  font-weight: 500; font-size: 17px; transition: background 0.25s ease, transform .25s ease, box-shadow .25s ease;
}
.hero-link--primary:hover { background: var(--accent-l); text-decoration: none; transform: translateY(-2px); box-shadow: 0 10px 24px rgba(41,151,255,.35); }

.hero-stage {
  position: relative; margin: 56px auto 0; max-width: 1200px;
  border-radius: 28px; overflow: hidden; height: 460px;
  background: var(--surface);
  box-shadow: 0 30px 60px var(--shadow-sm);
}
.hero-stage__img {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  opacity: 0; transition: opacity 1.1s ease;
}
.hero-stage__img.is-active { opacity: 1; }
.hero-stage__dots {
  position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%);
  display: flex; gap: 8px; z-index: 4;
}
.hero-stage__dot {
  width: 7px; height: 7px; border-radius: 50%; background: rgba(255,255,255,0.55);
  cursor: pointer; transition: background 0.25s ease, transform 0.25s ease;
}
.hero-stage__dot.is-active { background: #fff; transform: scale(1.3); }

.scroll-cue {
  display: inline-flex; align-items: center; justify-content: center;
  width: 38px; height: 38px; border-radius: 50%; border: 1px solid var(--border);
  background: var(--glass); backdrop-filter: blur(6px);
  margin: 46px auto 0; cursor: pointer; transition: border-color .25s ease, transform .25s ease;
}
.scroll-cue:hover { border-color: var(--accent); transform: translateY(2px); }
.scroll-cue span {
  display: block; width: 7px; height: 7px; border-right: 1.5px solid var(--text-muted);
  border-bottom: 1.5px solid var(--text-muted); transform: rotate(45deg) translate(-1px,-1px);
  animation: cueBounce 1.8s ease-in-out infinite;
}
@keyframes cueBounce { 0%,100%{ transform: rotate(45deg) translate(-1px,-1px);} 50%{ transform: rotate(45deg) translate(2px,2px);} }

/* ============ HIGHLIGHTS ============ */
.highlights { padding: 110px 22px 0; text-align: center; }
.highlights-tabs {
  display: flex; justify-content: center; gap: 8px; flex-wrap: wrap;
  margin: 10px 0 40px;
}
.highlights-tab {
  font-size: 15px; font-weight: 500; padding: 9px 18px; border-radius: 980px;
  border: 1px solid var(--border); background: transparent; color: var(--text-soft);
  cursor: pointer; transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}
.highlights-tab:hover { border-color: var(--accent); }
.highlights-tab.is-active { background: var(--text); color: var(--bg); border-color: var(--text); }
.home.dark .highlights-tab.is-active { background: var(--accent); color: #fff; border-color: var(--accent); }

.highlights-panel {
  max-width: 980px; margin: 0 auto;
}
.highlights-text {
  font-size: 28px; font-weight: 600; line-height: 1.35; letter-spacing: -0.01em;
  color: var(--text); max-width: 760px; margin: 0 auto 36px;
}
.highlights-visual {
  height: 340px; border-radius: 24px;
  background: linear-gradient(135deg, var(--accent), var(--accent-l));
  box-shadow: 0 24px 50px var(--shadow-sm);
}
.highlights-visual.tone-blue   { background: linear-gradient(135deg, #2997ff, #84d8ff); }
.highlights-visual.tone-purple { background: linear-gradient(135deg, #a855f7, #f0abfc); }
.highlights-visual.tone-green  { background: linear-gradient(135deg, #34c759, #a3e8b0); }
.highlights-visual.tone-orange { background: linear-gradient(135deg, #ff9f0a, #ffd479); }

.highlights-visual--photo {
  position: relative; overflow: hidden; background: var(--surface);
}
.highlights-visual__img {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  opacity: 0; transition: opacity 1s ease;
}
.highlights-visual__img.is-active { opacity: 1; }

/* ============ FILTER / SEARCH ============ */
.filter-panel {
  padding: 110px 22px 0; text-align: center;
  position: relative;
  z-index: 5; /* keyingi bo'limlar (masalan .stats) ustidan region dropdown ko'rinishini kafolatlaydi */
}
.filter-row {
  display: flex; justify-content: center; align-items: flex-start; gap: 14px; flex-wrap: wrap;
  max-width: 720px; margin: 30px auto 0;
}
.filter-row * { box-sizing: border-box; }

.search-field { flex: 1 1 320px; min-width: 0; text-align: left; }
.search-field__input {
  width: 100%; padding: 13px 18px; border-radius: 14px;
  border: 1px solid var(--border); font-size: 16px; color: var(--text); outline: none;
  background: var(--surface); transition: border-color 0.2s ease, background 0.3s ease;
}
.search-field__input::placeholder { color: var(--text-muted); }
.search-field__input:focus { border-color: var(--accent); background: var(--bg); }

.region-field { position: relative; flex: 0 1 240px; min-width: 220px; text-align: left; }
.region-field__trigger {
  width: 100%; display: flex; align-items: center; justify-content: space-between;
  gap: 10px; padding: 13px 16px; border-radius: 14px; border: 1px solid var(--border);
  font-family: inherit; font-size: 16px; font-weight: 500; color: var(--text);
  background: var(--surface); cursor: pointer; transition: border-color 0.2s ease;
}
.region-field__trigger:hover { border-color: var(--accent); }
.region-field.is-open .region-field__trigger { border-color: var(--accent); }
.region-field__arrow { font-size: 13px; color: var(--text-muted); transition: transform 0.2s ease; }
.region-field.is-open .region-field__arrow { transform: rotate(180deg); }
.region-field__menu {
  position: absolute; top: calc(100% + 8px); left: 0; right: 0; z-index: 30;
  list-style: none; margin: 0; padding: 6px; max-height: 280px; overflow-y: auto;
  border-radius: 14px; border: 1px solid var(--border); background: var(--bg);
  box-shadow: 0 18px 40px var(--shadow-sm);
}
.region-field__option { padding: 10px 13px; border-radius: 10px; font-size: 14px; font-weight: 500; color: var(--text-soft); cursor: pointer; transition: background 0.15s ease; }
.region-field__option:hover { background: var(--surface); }
.region-field__option.is-selected { background: var(--accent); color: #fff; font-weight: 600; }
.region-field__menu::-webkit-scrollbar { width: 5px; }
.region-field__menu::-webkit-scrollbar-thumb { background: var(--border); border-radius: 8px; }

.branch-count { margin-top: 50px; text-align: center; }
.branch-count h3 { font-size: 19px; font-weight: 600; color: var(--text-soft); }

/* ============ KLINIKA KARTALARI ============ */
.stats {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 230px));
  gap: 16px; margin: 24px auto 0; max-width: 1200px; padding: 0 22px;
  justify-content: center;
}
.stats--few { display: flex; flex-wrap: wrap; justify-content: center; }
.card {
  padding: 22px 18px; border-radius: 18px; background: var(--surface);
  border: 1px solid var(--border); text-align: center;
  transition: transform 0.3s cubic-bezier(.2,.7,.2,1), box-shadow 0.3s ease, border-color .3s ease;
  cursor: pointer; will-change: transform;
}
.stats--few .card { width: 230px; flex: 0 0 auto; }
.card:hover { box-shadow: 0 18px 36px var(--shadow-sm); border-color: var(--accent); }
.card h2 { font-size: 16px; font-weight: 600; color: var(--text); line-height: 1.3; }
.card p  { margin-top: 6px; font-size: 13px; color: var(--text-muted); line-height: 1.4; }
.card-phone { color: var(--accent) !important; font-weight: 500; font-size: 13px; }
.details-btn {
  margin-top: 14px; padding: 9px 18px; border-radius: 980px; background: var(--accent);
  color: #fff; border: none; font-weight: 500; font-size: 13px; cursor: pointer;
  transition: background 0.2s ease, transform .2s ease;
}
.details-btn:hover { background: var(--accent-l); transform: translateY(-1px); }
.card--empty { grid-column: 1/-1; cursor: default; color: var(--text); width: 100%; }
.card--empty:hover { transform: none; box-shadow: none; }
.card--empty h2 { color: var(--text); }
.card--empty p { color: var(--text-muted); }

/* Skeleton / yuklanish holati */
.card--skeleton { cursor: default; }
.card--skeleton:hover { transform: none; box-shadow: none; }
.skel-line {
  height: 11px; border-radius: 6px; margin: 10px auto;
  background: linear-gradient(90deg, var(--border) 25%, rgba(255,255,255,0.35) 50%, var(--border) 75%);
  background-size: 200% 100%; animation: shimmer 1.4s infinite;
}
.home.dark .skel-line { background: linear-gradient(90deg, var(--border) 25%, rgba(255,255,255,0.2) 50%, var(--border) 75%); background-size: 200% 100%; }
.skel-line--title { width: 70%; height: 14px; }
.skel-line--short { width: 50%; }
.skel-line--btn { width: 60%; height: 26px; border-radius: 980px; margin-top: 16px; }
@keyframes shimmer { 0%{ background-position: 200% 0; } 100%{ background-position: -200% 0; } }

/* Xatolik holati */
.error-box {
  max-width: 480px; margin: 30px auto 0; padding: 30px 26px; text-align: center;
  border-radius: 18px; border: 1px solid var(--border); background: var(--surface);
}
.error-box h3 { font-size: 18px; font-weight: 600; color: var(--text); }
.error-box p { margin: 8px 0 18px; font-size: 14px; color: var(--text-muted); line-height: 1.6; }

/* ============ PERKS ============ */
.perks { margin-top: 130px; padding: 0 22px; text-align: center; }
.perks-title { font-size: 40px; font-weight: 700; letter-spacing: -0.01em; color: var(--text); }
.perks-sub { font-size: 19px; color: var(--text-muted); margin-top: 8px; }
.perks-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 2px; margin-top: 46px; max-width: 1100px; margin-left: auto; margin-right: auto;
  border-radius: 22px; overflow: hidden;
}
.perk-card {
  padding: 38px 26px; background: var(--surface); text-align: left;
  transition: background 0.25s ease, transform .3s cubic-bezier(.2,.7,.2,1);
  will-change: transform;
}
.perk-card:hover { background: var(--bg2); }
.perk-icon { width: 26px; height: 26px; color: var(--accent); margin-bottom: 14px; }
.perk-card h3 { font-size: 19px; font-weight: 600; color: var(--text); margin-bottom: 8px; }
.perk-card p { font-size: 14px; color: var(--text-muted); line-height: 1.6; }

/* ============ FOOTER ============ */
.footer {
  margin-top: 110px; padding: 50px 40px;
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
  .hero-title { font-size: 34px; }
  .hero-desc { font-size: 17px; }
  .hero-3d { height: 340px; top: -10px; }
  .hero-stage { height: 220px; margin-top: 36px; border-radius: 18px; }
  .highlights { padding: 70px 18px 0; }
  .highlights-text { font-size: 21px; }
  .highlights-visual { height: 200px; }
  .filter-panel { padding: 70px 18px 0; }
  .perks { margin-top: 80px; }
  .perks-title { font-size: 28px; }
  .footer-inner { grid-template-columns: 1fr; gap: 28px; }
}
@media (min-width: 1600px) {
  .hero-title { font-size: 68px; }
}
@media (prefers-reduced-motion: reduce) {
  .reveal { opacity: 1; transform: none; transition: none; }
  .scroll-cue span { animation: none; }
}

/* Emergency button + modal styles */
.hero-link--emergency {
  background: linear-gradient(90deg,#ff5f6d,#ff9a76);
  color: #fff; padding: 11px 18px; border-radius: 14px; font-weight: 600;
  box-shadow: 0 12px 30px rgba(255,95,109,0.18); border: none; cursor: pointer;
}
.hero-link--emergency:hover { transform: translateY(-2px); }

.emergency-overlay {
  position: fixed; inset: 0; background: rgba(2,6,23,0.5); display: flex; align-items: center; justify-content: center; z-index: 1200;
}
.emergency-card {
  width: min(520px, 92%); background: var(--surface); color: var(--text); border-radius: 14px; padding: 22px; box-shadow: 0 30px 60px rgba(6,16,46,0.35);
}
.emergency-card h3 { margin: 0 0 8px; font-size: 20px; }
.emergency-card .hint { margin: 0 0 14px; color: var(--text-muted); font-size: 13px }
.em-input { width: 100%; padding: 12px 14px; border-radius: 10px; border: 1px solid var(--border); margin-bottom: 8px; font-size: 15px }
.em-error { color: #ff3b30; font-size: 13px; margin-bottom: 8px }
.em-actions { display:flex; gap:10px; justify-content:flex-end }
.em-btn { padding: 9px 14px; border-radius: 10px; border: none; cursor: pointer; font-weight:600 }
.em-btn--cancel { background: transparent; border: 1px solid var(--border); color: var(--text) }
.em-btn--send { background: linear-gradient(90deg,#ff5f6d,#ff9a76); color:#fff }
</style>