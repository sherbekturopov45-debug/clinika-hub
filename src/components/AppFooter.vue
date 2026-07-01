<template>
  <footer class="app-footer">
    <div class="footer-container">

      <div class="footer-column">
        <h4>{{ t.home.footerAboutTitle }}</h4>
        <ul>
          <li><router-link to="/about">{{ t.home.footerAbout1 }}</router-link></li>
          <li><router-link to="/doctors">{{ t.home.footerAbout2 }}</router-link></li>
          <li><router-link to="/yangiliklar">{{ t.home.footerAbout3 }}</router-link></li>
          <li><router-link to="/">{{ t.home.footerAbout4 }}</router-link></li>
        </ul>
      </div>

      <div class="footer-column">
        <h4>{{ t.home.footerHelpTitle }}</h4>
        <ul>
          <li><router-link to="/signin">{{ t.home.footerHelp1 }}</router-link></li>
          <li><router-link to="/signup">{{ t.home.footerHelp2 }}</router-link></li>
          <li><router-link to="/doctor">{{ t.home.footerHelp3 }}</router-link></li>
        </ul>
      </div>

      <div class="footer-column">
        <h4>{{ t.home.footerLegalTitle }}</h4>
        <ul>
          <li><router-link to="/admin">{{ t.home.footerLegal1 }}</router-link></li>
          <li><router-link to="/">{{ t.home.footerLegal2 }}</router-link></li>
          <li><router-link to="/">{{ t.home.footerLegal3 }}</router-link></li>
          <li>
            <a href="#" @click.prevent="confirmDeleteAccount" class="delete-account">
              {{ t.home.footerLegal4 }}
            </a>
          </li>
        </ul>
      </div>

    </div>
  </footer>
</template>

<script setup>
import { useLang } from '../composables/useLang' // Mana shu yo'lni to'g'riladik
import { useRouter } from 'vue-router'

const { t } = useLang()
const router = useRouter()

function confirmDeleteAccount() {
  const confirmed = confirm("Haqiqatan ham hisobingizni oʻchirmoqchimisiz?")
  if (confirmed) {
    router.push('/signin')
  }
}
</script>
<style scoped>
.app-footer {
  background: rgba(255, 255, 255, 0.45);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-top: 1px solid rgba(148, 163, 184, 0.15);
  margin-top: 80px;
  padding: 60px 40px;
  width: 100%;
  box-sizing: border-box;
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40px;
}

.footer-column h4 {
  color: #0f172a;
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 20px;
}

.footer-column ul { list-style: none; padding: 0; margin: 0; }
.footer-column ul li { margin-bottom: 15px; }

.footer-column ul li a {
  color: #64748b;
  text-decoration: none;
  font-size: 16px;
  transition: all 0.3s ease;
}

.footer-column ul li a:hover { color: #2563eb; padding-left: 4px; }
.footer-column ul li a.delete-account { color: #94a3b8; }
.footer-column ul li a.delete-account:hover { color: #ef4444; }

@media (max-width: 900px) {
  .footer-container { grid-template-columns: 1fr; gap: 30px; text-align: center; }
}
</style>