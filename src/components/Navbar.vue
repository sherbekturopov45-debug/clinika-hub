<template>
  <header class="header-container">
    <div class="header" :class="{ dark: isDark }">
      <div class="main-nav">

        <!-- LOGO -->
        <div class="logo" @click="$router.push('/')">
          ClinicMS
        </div>

        <!-- DESKTOP MENU -->
        <nav class="menu" ref="menuRef">
          <!-- Sliding pill (active indicator) -->
          <div class="sliding-pill" :style="pillStyle"></div>

          <router-link
            v-for="item in menuItems"
            :key="item.to"
            :to="item.to"
            :exact-active-class="item.exact ? 'active-link' : ''"
            :active-class="item.exact ? '' : 'active-link'"
            class="nav-item"
            @click="updatePill"
            ref="navLinks"
          >
            <component :is="item.icon" class="nav-icon" />
            <span>{{ t.nav[item.key] }}</span>
          </router-link>

          <router-link
            v-if="user && user.role === 'admin'"
            to="/admin"
            active-class="active-link"
            class="nav-item"
            @click="updatePill"
          >
            <IconShield class="nav-icon" />
            <span>{{ t.nav.admin }}</span>
          </router-link>

          <router-link
            v-if="user && user.role === 'doctor'"
            to="/doctor"
            active-class="active-link"
            class="nav-item"
            @click="updatePill"
          >
            <IconStethoscope class="nav-icon" />
            <span>{{ t.nav.doctor }}</span>
          </router-link>
        </nav>

        <!-- RIGHT SIDE -->
        <div class="right-side">

          <!-- LANG SWITCHER (with sliding pill like nav) -->
          <div class="lang-switcher" ref="langRef">
            <div class="lang-pill" :style="langPillStyle"></div>
            <button
              v-for="lang in languages"
              :key="lang.code"
              class="lang-btn"
              :class="{ active: currentLang === lang.code }"
              @click="handleLangChange(lang.code)"
            >
              {{ lang.short }}
            </button>
          </div>

          <!-- THEME TOGGLE -->
          <button class="icon-circle-btn" @click="toggleTheme" :title="isDark ? t.theme.light : t.theme.dark">
            <SunIcon v-if="isDark" class="theme-icon" />
            <MoonIcon v-else class="theme-icon" />
          </button>

          <!-- AUTH -->
          <div class="auth">
            <span v-if="user" class="user-name">{{ user.name }}</span>
            <router-link v-if="!user" class="signin-btn" to="/signin">{{ t.auth.signin }}</router-link>
            <router-link v-if="!user" class="signup-btn" to="/signup">{{ t.auth.signup }}</router-link>
            <button v-if="user" class="logout-btn" @click="logout">{{ t.auth.logout }}</button>
          </div>
        </div>

        <!-- HAMBURGER -->
        <button class="hamburger" @click="menuOpen = !menuOpen" :class="{ open: menuOpen }">
          <span></span><span></span><span></span>
        </button>
      </div>

      <!-- MOBILE MENU -->
      <div class="mobile-menu" :class="{ open: menuOpen }" @click="menuOpen = false">
        <router-link to="/">{{ t.nav.home }}</router-link>
        <router-link to="/doctors">{{ t.nav.doctors }}</router-link>
        <router-link to="/about">{{ t.nav.about }}</router-link>
        <router-link to="/yangiliklar">{{ t.nav.news }}</router-link>
        <router-link v-if="user && user.role === 'admin'" to="/admin">{{ t.nav.admin }}</router-link>
        <router-link v-if="user && user.role === 'doctor'" to="/doctor">{{ t.nav.doctor }}</router-link>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick, defineComponent, h } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useLang } from '../composables/useLang'
import { useTheme } from '../composables/useTheme'

const { t, currentLang, setLang } = useLang()
const { isDark, toggleTheme, loadTheme } = useTheme()
const router = useRouter()
const route  = useRoute()

const user      = ref(null)
const menuOpen  = ref(false)
const menuRef   = ref(null)
const langRef   = ref(null)

// ── Nav pill ─────────────────────────────────────────────────────────────
const pillLeft  = ref(0)
const pillWidth = ref(0)
const pillReady = ref(false)

const pillStyle = computed(() => ({
  left:  pillLeft.value + 'px',
  width: pillWidth.value + 'px',
  opacity: pillReady.value ? 1 : 0,
  transition: pillReady.value
    ? 'left 0.42s cubic-bezier(0.34,1.45,0.64,1), width 0.42s cubic-bezier(0.34,1.45,0.64,1)'
    : 'none',
}))

// ── Lang pill ─────────────────────────────────────────────────────────────
const langPillLeft  = ref(0)
const langPillWidth = ref(0)
const langPillReady = ref(false)

const langPillStyle = computed(() => ({
  left:  langPillLeft.value + 'px',
  width: langPillWidth.value + 'px',
  opacity: langPillReady.value ? 1 : 0,
  transition: langPillReady.value
    ? 'left 0.42s cubic-bezier(0.34,1.45,0.64,1), width 0.42s cubic-bezier(0.34,1.45,0.64,1)'
    : 'none',
}))

const languages = [
  { code: 'uz', short: 'UZ' },
  { code: 'en', short: 'EN' },
  { code: 'ru', short: 'RU' },
]

const menuItems = [
  { to: '/',            key: 'home',    exact: true,  icon: 'IconHome' },
  { to: '/doctors',     key: 'doctors', exact: false, icon: 'IconUsers' },
  { to: '/about',       key: 'about',   exact: false, icon: 'IconInfo' },
  { to: '/yangiliklar', key: 'news',    exact: false, icon: 'IconNews' },
]

// ── Inline SVG icon components ────────────────────────────────────────────
const IconHome = defineComponent({ render: () =>
  h('svg', { viewBox:'0 0 24 24', class:'nav-icon', fill:'none', stroke:'currentColor', 'stroke-width':'1.9', 'stroke-linecap':'round', 'stroke-linejoin':'round' }, [
    h('path', { d:'m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }),
    h('polyline', { points:'9 22 9 12 15 12 15 22' }),
  ])
})
const IconUsers = defineComponent({ render: () =>
  h('svg', { viewBox:'0 0 24 24', class:'nav-icon', fill:'none', stroke:'currentColor', 'stroke-width':'1.9', 'stroke-linecap':'round', 'stroke-linejoin':'round' }, [
    h('path', { d:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }),
    h('circle', { cx:'9', cy:'7', r:'4' }),
    h('path', { d:'M22 21v-2a4 4 0 0 0-3-3.87' }),
    h('path', { d:'M16 3.13a4 4 0 0 1 0 7.75' }),
  ])
})
const IconInfo = defineComponent({ render: () =>
  h('svg', { viewBox:'0 0 24 24', class:'nav-icon', fill:'none', stroke:'currentColor', 'stroke-width':'1.9', 'stroke-linecap':'round', 'stroke-linejoin':'round' }, [
    h('circle', { cx:'12', cy:'12', r:'10' }),
    h('line', { x1:'12', y1:'16', x2:'12', y2:'12' }),
    h('line', { x1:'12', y1:'8', x2:'12.01', y2:'8' }),
  ])
})
const IconNews = defineComponent({ render: () =>
  h('svg', { viewBox:'0 0 24 24', class:'nav-icon', fill:'none', stroke:'currentColor', 'stroke-width':'1.9', 'stroke-linecap':'round', 'stroke-linejoin':'round' }, [
    h('path', { d:'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z' }),
    h('path', { d:'M16 8h2' }), h('path', { d:'M16 12h2' }), h('path', { d:'M16 16h2' }),
    h('path', { d:'M6 8h6v8H6z' }),
  ])
})
const IconShield = defineComponent({ render: () =>
  h('svg', { viewBox:'0 0 24 24', class:'nav-icon', fill:'none', stroke:'currentColor', 'stroke-width':'1.9', 'stroke-linecap':'round', 'stroke-linejoin':'round' }, [
    h('path', { d:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' }),
  ])
})
const IconStethoscope = defineComponent({ render: () =>
  h('svg', { viewBox:'0 0 24 24', class:'nav-icon', fill:'none', stroke:'currentColor', 'stroke-width':'1.9', 'stroke-linecap':'round', 'stroke-linejoin':'round' }, [
    h('path', { d:'M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3' }),
    h('path', { d:'M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4' }),
    h('circle', { cx:'20', cy:'10', r:'2' }),
  ])
})
const SunIcon = defineComponent({ render: () =>
  h('svg', { viewBox:'0 0 24 24', class:'theme-icon', fill:'none', stroke:'currentColor', 'stroke-width':'2', 'stroke-linecap':'round', 'stroke-linejoin':'round' }, [
    h('circle', { cx:'12', cy:'12', r:'5' }),
    ...[['12','1','12','3'],['12','21','12','23'],['4.22','4.22','5.64','5.64'],
        ['18.36','18.36','19.78','19.78'],['1','12','3','12'],['21','12','23','12'],
        ['4.22','19.78','5.64','18.36'],['18.36','5.64','19.78','4.22']
    ].map(([x1,y1,x2,y2]) => h('line', { x1, y1, x2, y2 })),
  ])
})
const MoonIcon = defineComponent({ render: () =>
  h('svg', { viewBox:'0 0 24 24', class:'theme-icon', fill:'none', stroke:'currentColor', 'stroke-width':'2', 'stroke-linecap':'round', 'stroke-linejoin':'round' }, [
    h('path', { d:'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' }),
  ])
})

// ── Nav pill position ─────────────────────────────────────────────────────
function updatePill() {
  nextTick(() => {
    if (!menuRef.value) return
    const activeEl = menuRef.value.querySelector('.active-link')
    if (!activeEl) return
    const menuRect = menuRef.value.getBoundingClientRect()
    const elRect   = activeEl.getBoundingClientRect()
    pillLeft.value  = elRect.left - menuRect.left
    pillWidth.value = elRect.width
    pillReady.value = true
  })
}

// ── Lang pill position ────────────────────────────────────────────────────
function updateLangPill() {
  nextTick(() => {
    if (!langRef.value) return
    const activeEl = langRef.value.querySelector('.lang-btn.active')
    if (!activeEl) return
    const containerRect = langRef.value.getBoundingClientRect()
    const elRect        = activeEl.getBoundingClientRect()
    langPillLeft.value  = elRect.left - containerRect.left
    langPillWidth.value = elRect.width
    langPillReady.value = true
  })
}

// Til o'zgarganda nav pill ham qayta hisoblanishi kerak:
// chunki nav item matni (Home/Bosh sahifa) o'zgarsa kengligi ham o'zgaradi
function handleLangChange(code) {
  setLang(code)
  nextTick(() => {
    updatePill()
    updateLangPill()
  })
}

// ── Auth ──────────────────────────────────────────────────────────────────
const loadUser = () => {
  const saved = localStorage.getItem('user')
  user.value = saved ? JSON.parse(saved) : null
}

const logout = () => {
  localStorage.removeItem('user')
  user.value = null
  router.push('/')
}

// ── Watchers ──────────────────────────────────────────────────────────────
watch(() => route.path, () => {
  loadUser()
  updatePill()
})

watch(currentLang, () => {
  nextTick(() => {
    updatePill()
    updateLangPill()
  })
})

onMounted(() => {
  loadUser()
  loadTheme()
  updatePill()
  updateLangPill()
  window.addEventListener('resize', () => {
    updatePill()
    updateLangPill()
  })
})
</script>

<style scoped>
/* ── Container ── */
.header-container {
  position: sticky;
  top: 0;
  z-index: 1000;
  width: 100%;
  display: flex;
  justify-content: center;
  padding: 14px 0;
  pointer-events: none;
}

/* ── Main header card (liquid glass capsule) ── */
.header {
  pointer-events: auto;
  width: 90%;
  max-width: 1200px;
  background: rgba(245, 240, 255, 0.48);
  border: 1px solid rgba(255, 255, 255, 0.65);
  border-radius: 999px;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.75),
    0 12px 40px rgba(100, 60, 180, 0.10),
    0 2px 8px rgba(0, 0, 0, 0.05);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  transition: background 0.3s, box-shadow 0.3s;
  overflow: hidden;
}

.header.dark {
  background: rgba(15, 10, 30, 0.58);
  border: 1px solid rgba(255, 255, 255, 0.10);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.35);
}

/* ── Main nav grid ── */
.main-nav {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  padding: 5px 20px;
  height: 54px;
  gap: 16px;
}

/* ── Logo ── */
.logo {
  font-size: 17px;
  font-weight: 700;
  color: #1e1040;
  cursor: pointer;
  letter-spacing: -0.02em;
  padding-left: 6px;
}
.header.dark .logo { color: #f0ecff; }

/* ── Menu wrapper ── */
.menu {
  display: flex;
  gap: 2px;
  align-items: center;
  justify-content: center;
  background: rgba(120, 80, 200, 0.07);
  padding: 5px;
  border-radius: 999px;
  width: fit-content;
  margin: 0 auto;
  position: relative;
}
.header.dark .menu {
  background: rgba(255, 255, 255, 0.07);
}

/* ── Sliding pill (nav active bg) ── */
.sliding-pill {
  position: absolute;
  top: 5px;
  height: calc(100% - 10px);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 3px 12px rgba(80, 40, 160, 0.12), inset 0 1px 0 #fff;
  pointer-events: none;
  z-index: 0;
}
.header.dark .sliding-pill {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.18);
  box-shadow: none;
}

/* ── Nav items ── */
.nav-item {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
  color: rgba(90, 55, 130, 0.58);
  font-size: 13.5px;
  font-weight: 500;
  padding: 7px 16px;
  border-radius: 999px;
  transition: color 0.22s ease;
  white-space: nowrap;
}
.header.dark .nav-item { color: rgba(200, 180, 240, 0.55); }

.nav-item:hover:not(.active-link) { color: rgba(60, 20, 100, 0.88); }
.header.dark .nav-item:hover:not(.active-link) { color: rgba(230, 220, 255, 0.88); }

.nav-item.active-link { color: #1e0e40; font-weight: 600; }
.header.dark .nav-item.active-link { color: #f0eaff; }

/* ── Nav icon ── */
.nav-icon {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.nav-item.active-link .nav-icon { transform: scale(1.15); }

/* ── Right side ── */
.right-side {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* ── Lang switcher (sliding pill version) ── */
.lang-switcher {
  display: flex;
  gap: 2px;
  background: rgba(120, 80, 200, 0.07);
  padding: 3px;
  border-radius: 999px;
  position: relative;
}
.header.dark .lang-switcher { background: rgba(255, 255, 255, 0.07); }

/* Lang sliding pill */
.lang-pill {
  position: absolute;
  top: 3px;
  height: calc(100% - 6px);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 3px 12px rgba(80, 40, 160, 0.12), inset 0 1px 0 #fff;
  pointer-events: none;
  z-index: 0;
}
.header.dark .lang-pill {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.18);
  box-shadow: none;
}

.lang-btn {
  position: relative;
  z-index: 1;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 11px;
  font-weight: 600;
  padding: 5px 9px;
  border-radius: 999px;
  color: rgba(90, 55, 130, 0.55);
  transition: color 0.22s;
  letter-spacing: 0.02em;
}
.lang-btn.active { color: #1e0e40; }
.header.dark .lang-btn { color: rgba(200, 180, 240, 0.55); }
.header.dark .lang-btn.active { color: #f0eaff; }

/* ── Icon circle button (theme toggle) ── */
.icon-circle-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.60);
  background: rgba(255, 255, 255, 0.32);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(90, 55, 130, 0.70);
  transition: background 0.2s, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.icon-circle-btn:hover { background: rgba(255, 255, 255, 0.55); transform: scale(1.08); }
.header.dark .icon-circle-btn {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.14);
  color: rgba(200, 180, 240, 0.75);
}
.theme-icon { width: 15px; height: 15px; }

/* ── Auth ── */
.auth { display: flex; align-items: center; gap: 8px; }

.user-name { font-size: 13px; font-weight: 600; color: #1e0e40; }
.header.dark .user-name { color: #f0eaff; }

.signin-btn {
  text-decoration: none;
  color: rgba(90, 55, 130, 0.65);
  font-size: 13px;
  font-weight: 500;
  padding: 6px 10px;
}
.header.dark .signin-btn { color: rgba(200, 180, 240, 0.65); }

.signup-btn {
  text-decoration: none;
  padding: 6px 14px;
  border-radius: 999px;
  color: #fff;
  background: #2d1060;
  font-size: 13px;
  font-weight: 500;
  transition: opacity 0.2s;
}
.signup-btn:hover { opacity: 0.85; }
.header.dark .signup-btn { background: #e8e0ff; color: #1a0a40; }

.logout-btn {
  border: none;
  padding: 6px 14px;
  border-radius: 999px;
  cursor: pointer;
  color: #c0392b;
  background: rgba(220, 50, 50, 0.09);
  font-size: 13px;
  font-weight: 500;
  transition: background 0.2s;
}
.logout-btn:hover { background: rgba(220, 50, 50, 0.16); }

/* ── Hamburger ── */
.hamburger {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 34px;
  height: 34px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
}
.hamburger span {
  display: block;
  height: 1.8px;
  width: 20px;
  background: #1e0e40;
  border-radius: 2px;
  transition: all 0.26s cubic-bezier(0.4, 0, 0.2, 1);
  margin: 0 auto;
}
.header.dark .hamburger span { background: #e8e0ff; }
.hamburger.open span:nth-child(1) { transform: translateY(6.8px) rotate(45deg); }
.hamburger.open span:nth-child(2) { opacity: 0; transform: scaleX(0); }
.hamburger.open span:nth-child(3) { transform: translateY(-6.8px) rotate(-45deg); }

/* ── Mobile menu ── */
.mobile-menu {
  display: none;
  flex-direction: column;
  padding: 0 24px;
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.32s ease, padding-bottom 0.32s;
}
.mobile-menu.open { max-height: 320px; padding-bottom: 16px; }
.mobile-menu a {
  text-decoration: none;
  color: rgba(90, 55, 130, 0.70);
  font-size: 14px;
  font-weight: 500;
  padding: 11px 0;
  border-bottom: 1px solid rgba(120, 80, 200, 0.08);
  transition: color 0.18s;
}
.mobile-menu a:last-child { border-bottom: none; }
.header.dark .mobile-menu a {
  color: rgba(200, 180, 240, 0.65);
  border-bottom-color: rgba(255, 255, 255, 0.06);
}

/* ── Responsive ── */
@media (max-width: 900px) {
  .menu { display: none; }
  .hamburger { display: flex; }
  .mobile-menu { display: flex; }
  .main-nav { grid-template-columns: 1fr auto auto; }
}
@media (max-width: 600px) {
  .header-container { padding: 10px 0; }
  .header { width: 94%; border-radius: 24px; }
  .auth .signin-btn, .auth .signup-btn { display: none; }
}
</style>