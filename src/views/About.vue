<template>
  <div class="about" :class="{ dark: isDark }">

    <!-- HERO -->
    <section class="hero">
      <p class="hero-eyebrow">Klinika haqida</p>
      <h1 class="hero-title">{{ t.about.title }}</h1>
      <p class="hero-desc">{{ t.about.desc }}</p>
    </section>

    <!-- STATS ROW -->
    <div class="stats-row reveal">
      <div class="stat-item">
        <strong>15+</strong>
        <span>Yil tajriba</span>
      </div>
      <div class="stat-item">
        <strong>120+</strong>
        <span>Mutaxassis shifokor</span>
      </div>
      <div class="stat-item">
        <strong>50K+</strong>
        <span>Xizmat ko'rsatilgan bemor</span>
      </div>
      <div class="stat-item">
        <strong>24/7</strong>
        <span>Onlayn qo'llab-quvvatlash</span>
      </div>
    </div>

    <!-- GOAL & MISSION -->
    <div class="info-grid reveal">
      <div class="card">
        <span class="card-tag">01</span>
        <h3>{{ t.about.goal }}</h3>
        <p>{{ t.about.goalDesc }}</p>
      </div>
      <div class="card">
        <span class="card-tag">02</span>
        <h3>{{ t.about.mission }}</h3>
        <p>{{ t.about.missionDesc }}</p>
      </div>
    </div>

    <!-- VALUES -->
    <section class="section reveal">
      <h2 class="section-label">Nima uchun biz</h2>
      <h2 class="section-title">Bizning qadriyatlarimiz</h2>
      <div class="values-grid">
        <div class="value-card" v-for="v in values" :key="v.title">
          <h4>{{ v.title }}</h4>
          <p>{{ v.desc }}</p>
        </div>
      </div>
    </section>

    <!-- TEAM -->
    <section class="section reveal">
      <h2 class="section-label">Jamoa</h2>
      <h2 class="section-title">Rahbariyat</h2>
      <div class="team-grid">
        <div class="team-card" v-for="m in team" :key="m.name">
          <div class="team-avatar">{{ m.initials }}</div>
          <h4>{{ m.name }}</h4>
          <p>{{ m.role }}</p>
        </div>
      </div>
    </section>

    <!-- TIMELINE -->
    <section class="section reveal">
      <h2 class="section-label">Yo'limiz</h2>
      <h2 class="section-title">Tarix</h2>
      <div class="timeline">
        <div class="tl-item" v-for="(item, i) in timeline" :key="i">
          <div class="tl-year">{{ item.year }}</div>
          <div class="tl-dot"></div>
          <div class="tl-text">{{ item.text }}</div>
        </div>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="footer">
      <div class="footer-inner">
        <div class="footer-brand">
          <span class="footer-logo">ClinicMS</span>
          <p class="footer-desc">{{ t.about.desc }}</p>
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
          <p>+998 71 200 00 00</p>
          <p>info@clinicms.uz</p>
          <p>Toshkent, O'zbekiston</p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2025 ClinicMS. Barcha huquqlar himoyalangan.</span>
      </div>
    </footer>

  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useLang } from '../composables/useLang'
import { useTheme } from '../composables/useTheme'

const { t } = useLang()
const { isDark } = useTheme()

const values = [
  { title: 'Bemorga g\'amxo\'rlik',   desc: 'Har bir bemorga individual yondashuv va to\'liq e\'tibor.' },
  { title: 'Ilmiy yondashuv',          desc: 'Zamonaviy tibbiy texnologiyalar va ilmiy tadqiqotlarga tayanamiz.' },
  { title: 'Ishonch va shaffoflik',    desc: 'Har bir qaror bemorning to\'liq ma\'lumotga ega bo\'lishi asosida qabul qilinadi.' },
  { title: 'Mavjudlik',                desc: 'Toshkentdan tortib barcha viloyatlargacha xizmat ko\'rsatamiz.' },
  { title: 'Tezkorlik',                desc: 'Murojaat qilgan kuniyoq maslahat olish imkoni mavjud.' },
  { title: 'Xavfsizlik',               desc: 'Bemorlarning shaxsiy ma\'lumotlari va salomatligi bizning ustuvor vazifamiz.' },
]

const team = [
  { initials: 'AK', name: 'Aziz Karimov',   role: 'Bosh direktor' },
  { initials: 'NR', name: 'Nilufar Rahimova', role: 'Tibbiy direktor' },
  { initials: 'JS', name: 'Jasur Sobirov',   role: 'IT va Innovatsiyalar' },
  { initials: 'DY', name: 'Dilnoza Yusupova', role: 'Mijozlar bilan ishlash' },
]

const timeline = [
  { year: '2010', text: 'ClinicMS Toshkentda birinchi klinika sifatida tashkil etildi.' },
  { year: '2014', text: 'Viloyatlarda 5 ta filial ochildi, xizmat ko\'lami kengaydi.' },
  { year: '2018', text: 'Onlayn maslahat tizimi ishga tushirildi, 10 000+ foydalanuvchi.' },
  { year: '2021', text: 'Mobil ilova va raqamli tibbiy karta tizimi joriy etildi.' },
  { year: '2024', text: 'Barcha 13 viloyatda vakillik; 50 000+ bemorga xizmat ko\'rsatildi.' },
]

onMounted(() => {
  window.scrollTo(0, 0)
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: 0.12 })
  document.querySelectorAll('.about .reveal').forEach(el => observer.observe(el))
})
</script>

<style>
html { scroll-behavior: smooth; }
</style>

<style scoped>
/* ============ APPLE-STYLE TOKENS — Home.vue bilan bir xil ============ */
.about {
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
.about.dark {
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

.about {
  min-height: 100vh;
  max-width: 1400px;
  margin: auto;
  padding: 0;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  transition: background 0.45s ease, color 0.45s ease;
}

.reveal { opacity: 0; transform: translateY(24px); transition: opacity 0.8s cubic-bezier(.2,.7,.2,1), transform 0.8s cubic-bezier(.2,.7,.2,1); }
.reveal.is-visible { opacity: 1; transform: none; }

.section-label {
  font-size: 13px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase;
  color: var(--text-muted); text-align: center; margin-bottom: 8px;
}

/* ============ HERO ============ */
.hero { text-align: center; padding: 100px 22px 0; }
.hero-eyebrow { font-size: 17px; font-weight: 600; color: var(--accent); margin-bottom: 6px; }
.hero-title {
  font-size: 48px; font-weight: 700; letter-spacing: -0.015em; line-height: 1.1;
  color: var(--text); max-width: 780px; margin: 0 auto;
}
.about.dark .hero-title {
  background: linear-gradient(135deg, #f5f6fa 40%, #b9c2cf 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.hero-desc {
  font-size: 19px; font-weight: 400; line-height: 1.5; color: var(--text-muted);
  max-width: 620px; margin: 16px auto 0;
}

/* ============ STATS ROW ============ */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  max-width: 1100px;
  margin: 60px auto 0;
  padding: 0 22px;
}
.stat-item {
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  padding: 26px 16px; border-radius: 18px;
  background: var(--surface); border: 1px solid var(--border);
  transition: background 0.35s ease, transform 0.25s ease, border-color 0.25s ease;
}
.stat-item:hover { transform: translateY(-4px); border-color: var(--accent); }
.stat-item strong { font-size: 28px; font-weight: 700; color: var(--accent); }
.stat-item span { font-size: 13px; color: var(--text-muted); text-align: center; }

/* ============ GOAL & MISSION CARDS ============ */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
  max-width: 1100px;
  margin: 56px auto 0;
  padding: 0 22px;
}
.card {
  padding: 30px; border-radius: 18px;
  background: var(--surface); border: 1px solid var(--border);
  transition: transform 0.3s ease, box-shadow 0.3s ease, border-color .3s ease;
}
.card:hover { transform: translateY(-4px); box-shadow: 0 18px 36px var(--shadow-sm); border-color: var(--accent); }
.card-tag {
  display: inline-block; font-size: 12px; font-weight: 700; color: var(--accent);
  border: 1px solid var(--border); border-radius: 999px; padding: 3px 12px; margin-bottom: 14px;
}
.card h3 { font-size: 19px; font-weight: 700; color: var(--text); margin: 0 0 8px; }
.card p { color: var(--text-muted); line-height: 1.7; font-size: 14.5px; margin: 0; }

/* ============ SECTIONS ============ */
.section { margin-top: 110px; padding: 0 22px; text-align: center; }
.section-title { font-size: 32px; font-weight: 700; letter-spacing: -0.01em; color: var(--text); margin: 4px 0 40px; }

/* ============ VALUES ============ */
.values-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 14px; max-width: 1100px; margin: 0 auto; text-align: left;
}
.value-card {
  padding: 24px 22px; border-radius: 16px;
  background: var(--surface); border: 1px solid var(--border);
  transition: transform 0.25s ease, border-color .25s ease;
}
.value-card:hover { transform: translateY(-4px); border-color: var(--accent); }
.value-card h4 { font-size: 16px; font-weight: 600; color: var(--text); margin: 0 0 8px; }
.value-card p { font-size: 13.5px; color: var(--text-muted); line-height: 1.6; margin: 0; }

/* ============ TEAM ============ */
.team-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 14px; max-width: 1100px; margin: 0 auto;
}
.team-card {
  padding: 30px 20px; border-radius: 18px; text-align: center;
  background: var(--surface); border: 1px solid var(--border);
  transition: transform 0.25s ease, border-color .25s ease;
}
.team-card:hover { transform: translateY(-4px); border-color: var(--accent); }
.team-avatar {
  width: 56px; height: 56px; border-radius: 50%;
  background: rgba(0,102,204,0.08); color: var(--accent);
  font-size: 17px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 14px;
}
.about.dark .team-avatar { background: rgba(41,151,255,0.16); }
.team-card h4 { font-size: 15px; font-weight: 600; color: var(--text); margin: 0 0 4px; }
.team-card p { font-size: 13px; color: var(--text-muted); margin: 0; }

/* ============ TIMELINE ============ */
.timeline {
  position: relative;
  padding-left: 24px;
  border-left: 2px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 30px;
  max-width: 700px;
  margin: 0 auto;
  text-align: left;
}
.tl-item {
  display: grid;
  grid-template-columns: 72px 20px 1fr;
  align-items: start;
  gap: 16px;
}
.tl-year { font-size: 15px; font-weight: 700; color: var(--accent); padding-top: 2px; text-align: right; }
.tl-dot {
  width: 11px; height: 11px; border-radius: 50%;
  background: var(--accent);
  margin-top: 4px;
  flex-shrink: 0;
}
.tl-text { font-size: 14.5px; color: var(--text-soft); line-height: 1.6; }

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
@media (max-width: 900px) {
  .stats-row { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 768px) {
  .hero { padding: 60px 18px 0; }
  .hero-title { font-size: 32px; }
  .hero-desc { font-size: 16px; }
  .stats-row { grid-template-columns: repeat(2, 1fr); margin-top: 40px; }
  .info-grid { margin-top: 40px; }
  .section { margin-top: 70px; }
  .section-title { font-size: 24px; }
  .timeline { padding-left: 0; border-left: none; }
  .tl-item { grid-template-columns: 56px 14px 1fr; gap: 10px; }
  .footer-inner { grid-template-columns: 1fr; gap: 28px; }
}
@media (max-width: 480px) {
  .values-grid { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .reveal { opacity: 1; transform: none; transition: none; }
}
</style>