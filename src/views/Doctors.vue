<template>
  <div class="page" :class="{ dark: isDark }">

    <h1>{{ t.doctors.title }}</h1>

    <!-- INTRO -->
    <div class="intro-box reveal">
      <h2>{{ t.doctors.introTitle }}</h2>
      <p>{{ t.doctors.introDesc }}</p>
      <div class="intro-stats">
        <div class="stat">
          <strong>{{ doctors.length }}+</strong>
          <span>{{ t.doctors.statDoctors }}</span>
        </div>
        <div class="stat">
          <strong>10K+</strong>
          <span>{{ t.doctors.statPatients }}</span>
        </div>
        <div class="stat">
          <strong>24/7</strong>
          <span>{{ t.doctors.statSupport }}</span>
        </div>
      </div>
    </div>

    <!-- FILTER -->
    <section class="filter-panel">
      <h2 class="filter-title">{{ t.doctors.filterTitle }}</h2>
      <div class="filter-row">
        <div class="search-field">
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="t.doctors.searchPlaceholder"
            class="search-field__input"
          />
        </div>

        <div class="specialty-field" :class="{ 'is-open': isSpecialtyOpen }" ref="specialtyFieldRef">
          <button
            type="button"
            class="specialty-field__trigger"
            :aria-expanded="isSpecialtyOpen"
            aria-haspopup="listbox"
            @click="isSpecialtyOpen = !isSpecialtyOpen"
            @keydown.esc="isSpecialtyOpen = false"
          >
            <span>{{ selectedSpeciality }}</span>
            <span class="specialty-field__arrow">⌄</span>
          </button>
          <ul v-if="isSpecialtyOpen" class="specialty-field__menu" role="listbox">
            <li
              v-for="spec in specialities" :key="spec"
              class="specialty-field__option"
              role="option"
              :aria-selected="spec === selectedSpeciality"
              :class="{ 'is-selected': spec === selectedSpeciality }"
              @click="selectSpeciality(spec)"
            >{{ spec }}</li>
          </ul>
        </div>
      </div>
    </section>

    <div class="found-count" v-if="!isLoading && !loadError">
      <h3>{{ filteredDoctors.length }} {{ t.doctors.foundCount }}</h3>
    </div>

    <!-- YUKLANMOQDA -->
    <div v-if="isLoading" class="grid">
      <div v-for="n in 8" :key="n" class="card card--skeleton">
        <div class="card-avatar skel-block"></div>
        <div class="card-body">
          <div class="skel-line skel-line--title"></div>
          <div class="skel-line skel-line--short"></div>
          <div class="skel-line skel-line--btn"></div>
        </div>
      </div>
    </div>

    <!-- XATOLIK -->
    <div v-else-if="loadError" class="empty-state">
      <h3>Shifokorlar ro'yxati yuklanmadi</h3>
      <p>Server bilan aloqa vaqtincha uzildi. Qaytadan urinib ko'ring.</p>
      <button class="details-btn" style="margin-top:16px" @click="loadDoctors">Qayta urinish</button>
    </div>

    <!-- DOCTORS GRID -->
    <div v-else class="grid">
      <div
        class="card"
        v-for="doc in visibleDoctors"
        :key="doc.id"
        @mousemove="handleTilt"
        @mouseleave="resetTilt"
      >
        <div class="card-avatar">
          <img
            :src="doc.avatar"
            :alt="doc.name"
            class="doctor-img"
            loading="lazy"
            @error="$event.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(doc.name)}&background=f5f5f7&color=06c&size=200`"
          />
        </div>
        <div class="card-body">
          <h3>{{ doc.name }}</h3>
          <p class="card-spec">{{ doc.speciality || t.doctors.defaultSpec }}</p>

          <div class="card-meta">
            <span class="card-badge card-badge--verified">
              <svg viewBox="0 0 24 24" fill="none" width="12" height="12"><path d="m5 13 4 4L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
              Tasdiqlangan
            </span>
            <span v-if="doc.experience" class="card-badge">{{ doc.experience }} yil tajriba</span>
            <span v-if="doc.rating" class="card-badge card-badge--rating"><Icon name="star" :size="13" class="inline-icon" /> {{ doc.rating }}</span>
          </div>

          <p class="card-consult">{{ t.doctors.onlineConsult }}</p>
          <button class="details-btn" @click="goToDoctor(doc.id)">
            {{ t.doctors.detailsBtn || "Batafsil" }}
          </button>
        </div>
      </div>

      <div v-if="filteredDoctors.length === 0" class="empty-state">
        <h3>{{ t.doctors.notFound }}</h3>
        <p>{{ t.doctors.notFoundDesc }}</p>
      </div>
    </div>

    <div v-if="!isLoading && !loadError && hasMore" class="load-more-wrap">
      <button class="load-more-btn" @click="visibleCount += PAGE_SIZE">
        Ko'proq ko'rsatish ({{ filteredDoctors.length - visibleDoctors.length }})
      </button>
    </div>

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
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { useLang } from '../composables/useLang'
import { useTheme } from '../composables/useTheme'
import Icon from '../components/Icon.vue'

const { t } = useLang()
const { isDark } = useTheme()
const router = useRouter()

const doctors            = ref([])
const searchQuery        = ref('')
const selectedSpeciality = ref('Barchasi')
const isSpecialtyOpen    = ref(false)
const specialtyFieldRef  = ref(null)
const isLoading          = ref(true)
const loadError          = ref(false)

const PAGE_SIZE     = 12
const visibleCount  = ref(PAGE_SIZE)

const API_URL = 'https://69e88ff255d62f3479794c5d.mockapi.io/api/maktab/odam'

const loadDoctors = async () => {
  isLoading.value = true
  loadError.value = false
  try {
    const res = await axios.get(API_URL)
    doctors.value = res.data.filter(u => u.role === 'doctor' && u.approved === true)
  } catch (e) {
    console.error(e)
    loadError.value = true
  } finally {
    isLoading.value = false
  }
}

const goToDoctor = (id) => router.push(`/doctor/${id}`)

const specialities = computed(() => {
  const unique = new Set(doctors.value.map(d => d.speciality).filter(Boolean))
  return ['Barchasi', ...unique]
})

const filteredDoctors = computed(() => {
  const q = searchQuery.value.toLowerCase()
  return doctors.value.filter(d => {
    const matchSpec   = selectedSpeciality.value === 'Barchasi' || d.speciality === selectedSpeciality.value
    const matchSearch = (d.name || '').toLowerCase().includes(q) || (d.speciality || '').toLowerCase().includes(q)
    return matchSpec && matchSearch
  })
})

const visibleDoctors = computed(() => filteredDoctors.value.slice(0, visibleCount.value))
const hasMore = computed(() => visibleCount.value < filteredDoctors.value.length)

function selectSpeciality(spec) {
  selectedSpeciality.value = spec
  isSpecialtyOpen.value = false
  visibleCount.value = PAGE_SIZE
}

function handleClickOutside(e) {
  if (specialtyFieldRef.value && !specialtyFieldRef.value.contains(e.target))
    isSpecialtyOpen.value = false
}

/* 3D tilt — Home.vue dagi kartalar bilan bir xil uslub */
function handleTilt(e) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  el.style.transform = `perspective(800px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`
}
function resetTilt(e) {
  e.currentTarget.style.transform = ''
}

onMounted(() => {
  window.scrollTo(0, 0)
  loadDoctors()
  document.addEventListener('click', handleClickOutside)

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: 0.12 })
  document.querySelectorAll('.page .reveal').forEach(el => observer.observe(el))
})
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>

<style>
html { scroll-behavior: smooth; }
</style>

<style scoped>
/* ============ APPLE-STYLE TOKENS — Home.vue bilan bir xil ============ */
.page {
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
.page.dark {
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

.page {
  min-height: 100vh;
  padding: 80px 32px 0;
  max-width: 1400px;
  margin: 0 auto;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  animation: fadePage .5s ease;
  transition: background 0.45s ease, color 0.45s ease;
}
@keyframes fadePage {
  from { opacity:0; transform:translateY(16px); }
  to   { opacity:1; transform:translateY(0); }
}

.reveal { opacity:0; transform: translateY(20px); transition: opacity .7s cubic-bezier(.2,.7,.2,1), transform .7s cubic-bezier(.2,.7,.2,1); }
.reveal.is-visible { opacity:1; transform:none; }

h1 {
  text-align: center;
  font-size: 48px;
  font-weight: 700;
  letter-spacing: -0.015em;
  margin-bottom: 40px;
  color: var(--text);
}
.page.dark h1 {
  background: linear-gradient(135deg, #f5f6fa 40%, #b9c2cf 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}

/* Intro */
.intro-box {
  max-width: 900px;
  margin: 0 auto 50px;
  padding: 36px;
  text-align: center;
  border-radius: 22px;
  background: var(--surface);
  border: 1px solid var(--border);
  transition: background 0.35s ease;
  box-shadow: 0 24px 48px var(--shadow-sm);
}
.intro-box h2 { color: var(--text); margin-bottom: 10px; font-size: 22px; font-weight: 700; }
.intro-box p  { color: var(--text-muted); line-height: 1.7; }

.intro-stats { display:flex; justify-content:center; gap:40px; flex-wrap:wrap; margin-top:26px; }
.stat { display:flex; flex-direction:column; align-items:center; }
.stat strong { font-size:28px; font-weight:700; color: var(--accent); }
.stat span   { font-size:13px; color:var(--text-muted); margin-top:4px; }

/* Filter */
.filter-panel {
  position: relative; z-index: 50;
  max-width: 720px; margin: 0 auto 30px; padding: 0;
  text-align: center;
}
.filter-title { font-size:13px; font-weight:600; letter-spacing:0.06em; text-transform:uppercase; color:var(--text-muted); margin-bottom:20px; }
.filter-row { display:flex; align-items:flex-start; gap:14px; flex-wrap:wrap; justify-content: center; }

.search-field { position:relative; flex:1 1 300px; min-width:0; text-align: left; }
.search-field__input {
  width:100%; padding:13px 18px; border-radius:14px;
  border:1px solid var(--border); font-size:16px; color:var(--text); outline:none;
  background:var(--surface); transition:border-color .2s ease, background .3s ease;
}
.search-field__input::placeholder { color:var(--text-muted); }
.search-field__input:focus { border-color:var(--accent); background:var(--bg); }

.specialty-field { position:relative; flex:0 1 260px; min-width:220px; text-align: left; }
.specialty-field__trigger {
  width:100%; display:flex; align-items:center; justify-content:space-between;
  gap:10px; padding:13px 16px; border-radius:14px; border:1px solid var(--border);
  font-family:inherit; font-size:16px; font-weight:500; color:var(--text);
  background:var(--surface); cursor:pointer; transition:border-color .2s ease;
}
.specialty-field__trigger:hover { border-color: var(--accent); }
.specialty-field.is-open .specialty-field__trigger { border-color: var(--accent); }
.specialty-field__arrow { font-size:13px; color: var(--text-muted); transition:transform .2s ease; }
.specialty-field.is-open .specialty-field__arrow { transform:rotate(180deg); }
.specialty-field__menu {
  position:absolute; top:calc(100% + 8px); left:0; right:0; z-index:30;
  list-style:none; margin:0; padding:6px; max-height:260px; overflow-y:auto;
  border-radius:14px; border:1px solid var(--border); background:var(--bg);
  box-shadow:0 18px 40px var(--shadow-sm);
}
.specialty-field__option { padding:10px 13px; border-radius:10px; font-size:14px; font-weight:500; color:var(--text-soft); cursor:pointer; transition:background .15s ease; }
.specialty-field__option:hover { background:var(--surface); }
.specialty-field__option.is-selected { background: var(--accent); color:#fff; font-weight:600; }
.specialty-field__menu::-webkit-scrollbar { width:5px; }
.specialty-field__menu::-webkit-scrollbar-thumb { background:var(--border); border-radius:8px; }

/* Found count */
.found-count { text-align:center; margin:36px 0 24px; }
.found-count h3 { font-size:19px; font-weight:600; color:var(--text-soft); }

/* ── Doctor cards ── */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 18px;
  padding-bottom: 20px;
}

.card {
  border-radius: 20px;
  background: var(--surface);
  border: 1px solid var(--border);
  overflow: hidden;
  transition: transform 0.3s cubic-bezier(.2,.7,.2,1), box-shadow 0.3s ease, border-color .3s ease;
  display: flex;
  flex-direction: column;
  will-change: transform;
}

.card:hover {
  box-shadow: 0 18px 40px var(--shadow-sm);
  border-color: var(--accent);
}

.card-avatar {
  width: 100%;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background: var(--bg2);
  flex-shrink: 0;
}

.doctor-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  display: block;
  transition: transform 0.35s ease;
}
.card:hover .doctor-img { transform: scale(1.04); }

.card-body {
  padding: 16px 16px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 4px;
}

.card-body h3 {
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
  margin: 0;
}

.card-spec {
  font-size: 13px;
  color: var(--text-muted);
  margin: 0;
}

.card-meta { display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin-top:8px; }
.card-badge {
  padding: 4px 11px;
  border-radius: 999px;
  background: var(--bg2);
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 600;
  display: inline-flex; align-items: center; gap: 4px;
}
.card-badge--verified { background: rgba(41,151,255,0.12); color: var(--accent); }
.card-badge--rating { background: rgba(255,159,10,0.14); color: #c98106; display: inline-flex; align-items: center; gap: 3px; }
.card-badge--rating .inline-icon { margin-right: 0; color: #ff9f0a; }
.page.dark .card-badge--rating { color: #ffb84d; }

.card-consult {
  font-size: 12px;
  color: var(--accent);
  margin: 8px 0 0;
}

.details-btn {
  margin-top: 12px;
  padding: 9px 22px;
  border-radius: 980px;
  background: var(--accent);
  color: #fff;
  border: none;
  font-weight: 500;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.2s ease, transform .2s ease;
}
.details-btn:hover { background: var(--accent-l); transform: translateY(-1px); }

/* Skeleton */
.card--skeleton { cursor: default; }
.skel-block { background: linear-gradient(90deg, var(--border) 25%, rgba(255,255,255,0.35) 50%, var(--border) 75%); background-size:200% 100%; animation: shimmer 1.4s infinite; }
.page.dark .skel-block { background: linear-gradient(90deg, var(--border) 25%, rgba(255,255,255,0.2) 50%, var(--border) 75%); background-size:200% 100%; }
.skel-line { height: 10px; border-radius: 6px; margin: 8px auto; background: linear-gradient(90deg, var(--border) 25%, rgba(255,255,255,0.35) 50%, var(--border) 75%); background-size:200% 100%; animation: shimmer 1.4s infinite; }
.page.dark .skel-line { background: linear-gradient(90deg, var(--border) 25%, rgba(255,255,255,0.2) 50%, var(--border) 75%); background-size:200% 100%; }
.skel-line--title { width: 70%; height: 13px; }
.skel-line--short { width: 50%; }
.skel-line--btn { width: 60%; height: 24px; border-radius: 980px; margin-top: 12px; }
@keyframes shimmer { 0%{ background-position: 200% 0; } 100%{ background-position: -200% 0; } }

/* Load more */
.load-more-wrap { display:flex; justify-content:center; margin: 8px 0 50px; }
.load-more-btn {
  padding: 12px 26px; border-radius: 980px; border: 1px solid var(--border);
  background: var(--surface); color: var(--text); font-weight: 500; font-size: 14px;
  cursor: pointer; transition: border-color .25s ease, background .25s ease;
}
.load-more-btn:hover { border-color: var(--accent); color: var(--accent); }

/* Empty */
.empty-state {
  grid-column: 1/-1; text-align:center; padding:60px 20px;
  border-radius:20px; background:var(--surface);
  border:1px solid var(--border);
}
.empty-state h3 { color:var(--text); margin-bottom:8px; font-weight: 600; }
.empty-state p  { color:var(--text-muted); }

/* ── Footer ── */
.footer {
  margin-top: 100px;
  padding: 50px 40px;
  background: var(--surface);
  border-top: 1px solid var(--border);
  transition: background 0.35s ease, border-color 0.35s ease;
  color: var(--text);
}
.footer-inner {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 40px;
  padding-bottom: 40px;
  max-width: 1200px; margin: 0 auto;
}
.footer-logo {
  font-size: 19px; font-weight: 700; color: var(--text);
}
.footer-desc { margin-top:10px; font-size:13px; color:var(--text-muted); line-height:1.7; max-width:280px; }
.footer-heading { display:block; font-size:12px; font-weight:600; color:var(--text-muted); margin-bottom:14px; }
.footer-links { display:flex; flex-direction:column; gap:8px; }
.footer-links a { text-decoration:none; font-size:13px; color:var(--text-soft); transition:color .2s; }
.footer-links a:hover { color: var(--accent); text-decoration: underline; }
.footer-contact { display:flex; flex-direction:column; gap:8px; }
.footer-contact p { font-size:13px; color:var(--text-soft); margin:0; }
.footer-bottom {
  border-top:1px solid var(--border); padding:20px 0; max-width: 1200px; margin: 0 auto;
  font-size:12px; color:var(--text-muted); text-align:center;
}

@media (max-width: 768px) {
  .page { padding: 50px 18px 0; }
  h1 { font-size: 30px; }
  .intro-box, .filter-panel { padding: 24px 18px; }
  .filter-row { flex-direction: column; }
  .specialty-field { flex: 1 1 auto; }
  .grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 14px; }
  .footer-inner { grid-template-columns: 1fr; gap: 28px; }
}
@media (prefers-reduced-motion: reduce) {
  .reveal { opacity: 1; transform: none; transition: none; }
}
</style>