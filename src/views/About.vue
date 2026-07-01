<template>
  <div class="about" :class="{ dark: isDark }">

    <!-- HERO -->
    <section class="hero">
      <div class="hero-glow"></div>
      <div class="hero-content">
        <span class="eyebrow">Klinika haqida</span>
        <h1>{{ t.about.title }}</h1>
        <p>{{ t.about.desc }}</p>
      </div>
    </section>

    <!-- STATS ROW -->
    <div class="stats-row">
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
    <div class="info-grid">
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
    <section class="section">
      <span class="eyebrow center">Nima uchun biz</span>
      <h2 class="section-title">Bizning qadriyatlarimiz</h2>
      <div class="values-grid">
        <div class="value-card" v-for="v in values" :key="v.title">
          <h4>{{ v.title }}</h4>
          <p>{{ v.desc }}</p>
        </div>
      </div>
    </section>

    <!-- TEAM -->
    <section class="section">
      <span class="eyebrow center">Jamoa</span>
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
    <section class="section">
      <span class="eyebrow center">Yo'limiz</span>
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
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700;9..144,800&family=Inter:wght@400;500;600;700&display=swap');

/* ── Design tokens ── */
.about {
  --bg:          #f6f3ed;
  --bg2:         #ece5d8;
  --surface:     #ffffff;
  --surface-b:   #fffdfa;
  --border:      rgba(23,45,38,0.10);
  --text:        #16231e;
  --text-muted:  #5c6b64;
  --text-soft:   #33443c;
  --accent:      #0b6b57;
  --accent-l:    #2f9c82;
  --accent-warm: #c8752f;
  --accent-bg:   rgba(11,107,87,0.08);
  --accent-glow: rgba(47,156,130,0.20);
  --shadow:      rgba(23,45,38,0.09);
  --shadow-sm:   rgba(23,45,38,0.05);

  --font-display: 'Fraunces', serif;
  --font-body: 'Inter', sans-serif;
}

/* ── DARK MODE — deep clinical teal palette ── */
.about.dark {
  --bg:          #071411;
  --bg2:         #0c1f19;
  --surface:     rgba(18,40,33,0.65);
  --surface-b:   rgba(9,26,21,0.80);
  --border:      rgba(90,201,168,0.14);
  --text:        #e7f3ee;
  --text-muted:  #86a99c;
  --text-soft:   #c1ddd2;
  --accent:      #35c9a0;
  --accent-l:    #6be0bc;
  --accent-warm: #e0954f;
  --accent-bg:   rgba(53,201,160,0.12);
  --accent-glow: rgba(53,201,160,0.28);
  --shadow:      rgba(0,10,7,0.55);
  --shadow-sm:   rgba(0,10,7,0.30);
}

* { box-sizing: border-box; }

.about {
  min-height: 100vh;
  padding: 60px 40px 0;
  background: linear-gradient(180deg, var(--bg) 0%, var(--bg2) 100%);
  color: var(--text);
  font-family: var(--font-body);
  transition: background 0.35s ease, color 0.35s ease;
}

/* ── Eyebrow label ── */
.eyebrow {
  display: inline-block;
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--accent-warm);
  margin-bottom: 14px;
}
.eyebrow.center { display: block; text-align: center; }

/* ── Hero ── */
.hero {
  max-width: 900px;
  margin: 0 auto 50px;
  padding: 64px 56px;
  border-radius: 26px;
  background: var(--surface-b);
  border: 1px solid var(--border);
  box-shadow: 0 20px 50px var(--shadow);
  text-align: center;
  position: relative;
  overflow: hidden;
  transition: background 0.35s ease;
}
.hero-glow {
  position: absolute;
  width: 360px; height: 360px;
  background: var(--accent-glow);
  border-radius: 50%;
  top: -160px; right: -110px;
  filter: blur(100px);
  pointer-events: none;
}
.hero-content { position: relative; }
.hero-content h1 {
  font-family: var(--font-display);
  font-size: 46px;
  font-weight: 700;
  line-height: 1.15;
  margin: 0 0 18px;
  color: var(--text);
}
.hero-content p {
  color: var(--text-muted);
  line-height: 1.8;
  font-size: 16px;
  max-width: 640px;
  margin: 0 auto;
}

/* ── Stats row ── */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 40px;
}
.stat-item {
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  padding: 26px 16px; border-radius: 18px;
  background: var(--surface); border: 1px solid var(--border);
  box-shadow: 0 4px 16px var(--shadow-sm);
  transition: background 0.35s ease, transform 0.25s ease, border-color 0.25s ease;
}
.stat-item:hover { transform: translateY(-4px); border-color: var(--accent-l); }
.stat-item strong {
  font-family: var(--font-display);
  font-size: 30px; font-weight: 700; color: var(--accent);
}
.stat-item span { font-size: 13px; color: var(--text-muted); text-align: center; }

/* ── Goal & Mission cards ── */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 56px;
}
.card {
  padding: 34px;
  border-radius: 22px;
  background: var(--surface-b);
  border: 1px solid var(--border);
  box-shadow: 0 10px 30px var(--shadow);
  transition: transform 0.3s ease, box-shadow 0.3s ease, background 0.35s ease;
}
.card:hover { transform: translateY(-6px); box-shadow: 0 20px 45px var(--shadow); }
.card-tag {
  display: inline-block;
  font-family: var(--font-display);
  font-size: 13px;
  font-weight: 700;
  color: var(--accent-warm);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 3px 12px;
  margin-bottom: 16px;
}
.card h3 {
  font-family: var(--font-display);
  font-size: 21px; font-weight: 700; color: var(--text);
  margin: 0 0 10px;
}
.card p { color: var(--text-muted); line-height: 1.7; font-size: 15px; margin: 0; }

/* ── Sections ── */
.section { margin-bottom: 64px; }
.section-title {
  font-family: var(--font-display);
  font-size: 28px; font-weight: 700; color: var(--text);
  margin: 0 0 32px; text-align: center;
}

/* ── Values ── */
.values-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}
.value-card {
  padding: 26px 22px; border-radius: 18px;
  background: var(--surface); border: 1px solid var(--border);
  border-left: 3px solid var(--accent-l);
  box-shadow: 0 4px 14px var(--shadow-sm);
  transition: transform 0.25s, background 0.35s;
}
.value-card:hover { transform: translateY(-5px); }
.value-card h4 {
  font-family: var(--font-display);
  font-size: 16px; font-weight: 700; color: var(--text); margin: 0 0 8px;
}
.value-card p { font-size: 13.5px; color: var(--text-muted); line-height: 1.6; margin: 0; }

/* ── Team ── */
.team-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
}
.team-card {
  padding: 30px 20px; border-radius: 18px; text-align: center;
  background: var(--surface); border: 1px solid var(--border);
  box-shadow: 0 4px 14px var(--shadow-sm);
  transition: transform 0.25s, background 0.35s;
}
.team-card:hover { transform: translateY(-5px); }
.team-avatar {
  width: 58px; height: 58px; border-radius: 50%;
  background: var(--accent-bg); color: var(--accent);
  font-family: var(--font-display);
  font-size: 18px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 14px;
  border: 2px solid var(--accent-l);
}
.team-card h4 {
  font-family: var(--font-display);
  font-size: 16px; font-weight: 700; color: var(--text); margin: 0 0 4px;
}
.team-card p { font-size: 13px; color: var(--text-muted); margin: 0; }

/* ── Timeline (pulse line) ── */
.timeline {
  position: relative;
  padding-left: 24px;
  border-left: 2px dashed var(--border);
  display: flex;
  flex-direction: column;
  gap: 30px;
  max-width: 700px;
  margin: 0 auto;
}
.tl-item {
  display: grid;
  grid-template-columns: 72px 20px 1fr;
  align-items: start;
  gap: 16px;
}
.tl-year {
  font-family: var(--font-display);
  font-size: 15px; font-weight: 700; color: var(--accent);
  padding-top: 2px; text-align: right;
}
.tl-dot {
  width: 12px; height: 12px; border-radius: 50%;
  background: var(--accent-l);
  border: 2px solid var(--surface-b);
  box-shadow: 0 0 0 3px var(--accent-bg);
  margin-top: 4px;
  flex-shrink: 0;
}
.tl-text { font-size: 15px; color: var(--text-soft); line-height: 1.6; }

/* ── Footer ── */
.footer {
  margin-top: 80px;
  padding: 60px 40px 0;
  background: var(--bg);
  border-top: 1px solid var(--border);
  transition: background 0.35s, border-color 0.35s;
  color: var(--text);
  position: relative;
  overflow: hidden;
}
.about.dark .footer {
  background: linear-gradient(180deg, var(--bg2) 0%, var(--bg) 100%);
}
.about.dark .footer::before {
  content: "";
  position: absolute;
  top: -120px;
  left: 50%;
  transform: translateX(-50%);
  width: 480px;
  height: 240px;
  background: radial-gradient(ellipse at center, var(--accent-glow), transparent 70%);
  pointer-events: none;
}

.footer-inner {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 48px;
  padding-bottom: 44px;
  position: relative;
  z-index: 1;
}

.footer-logo {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--accent);
  display: inline-block;
}

.footer-desc {
  margin-top: 12px;
  font-size: 14.5px;
  color: var(--text-muted);
  line-height: 1.75;
  max-width: 290px;
}

.footer-heading {
  display: block;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
  margin-bottom: 18px;
  position: relative;
}
.footer-heading::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: -8px;
  width: 24px;
  height: 2px;
  border-radius: 2px;
  background: var(--accent-l);
}

.footer-links {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.footer-links a {
  text-decoration: none;
  font-size: 14px;
  color: var(--text-soft);
  transition: color 0.2s ease, padding-left 0.2s ease;
  width: fit-content;
}
.footer-links a:hover { color: var(--accent); padding-left: 4px; }

.footer-contact {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.footer-contact p {
  font-size: 14px;
  color: var(--text-soft);
  margin: 0;
}

.footer-bottom {
  border-top: 1px solid var(--border);
  padding: 22px 0;
  font-size: 13px;
  color: var(--text-muted);
  text-align: center;
  transition: border-color 0.35s;
  position: relative;
  z-index: 1;
}

@media (prefers-reduced-motion: reduce) {
  .stat-item, .card, .value-card, .team-card {
    transition: none;
  }
}

@media (max-width: 900px) {
  .stats-row { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 768px) {
  .about { padding: 40px 20px 0; }
  .hero { padding: 44px 26px; }
  .hero-content h1 { font-size: 32px; }
  .stats-row { grid-template-columns: repeat(2, 1fr); }
  .footer { padding: 48px 24px 0; }
  .footer-inner { grid-template-columns: 1fr; gap: 32px; }
  .timeline { padding-left: 0; border-left: none; }
  .tl-item { grid-template-columns: 56px 14px 1fr; gap: 10px; }
}
@media (max-width: 480px) {
  .stats-row { grid-template-columns: 1fr 1fr; }
  .values-grid { grid-template-columns: 1fr 1fr; }
}
</style>