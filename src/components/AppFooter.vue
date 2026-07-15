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
          <li><router-link to="/about">{{ t.home.footerHelp1 }}</router-link></li>
          <li><router-link to="/yangiliklar">{{ t.home.footerHelp2 }}</router-link></li>
          <li><router-link to="/doctors">{{ t.home.footerHelp3 }}</router-link></li>
        </ul>
      </div>

      <div class="footer-column">
        <h4><Icon name="user" :size="16" class="inline-icon" /> Shifokor / Admin</h4>
        <ul>
          <li><router-link to="/signin">Kirish (Sign In)</router-link></li>
          <li><router-link to="/signup">Ro'yxatdan o'tish (Sign Up)</router-link></li>
          <li><router-link to="/doctors">Shifokorlar ro'yxati</router-link></li>
        </ul>
      </div>

      <div class="footer-column">
        <h4><Icon name="phone" :size="16" class="inline-icon" /> Biz bilan bog'lanish</h4>
        <div class="contact-form">
          <input 
            v-model="contactForm.name"
            type="text"
            placeholder="Ismingiz"
            class="contact-input"
          />
          <input 
            v-model="contactForm.phone"
            type="tel"
            placeholder="Telefon raqamingiz"
            class="contact-input"
          />
          <input 
            v-model="contactForm.email"
            type="email"
            placeholder="Email (ixtiyoriy)"
            class="contact-input"
          />
          <button 
            @click="submitContactForm"
            :disabled="contactFormSending"
            class="contact-submit-btn"
          >
            {{ contactFormSending ? "Yuborilmoqda..." : "Yuborish" }}
          </button>
          <p v-if="contactFormSuccess" class="contact-success"><Icon name="check-circle" :size="16" class="inline-icon" /> Admin sizga bog'lanadi!</p>
          <p v-if="contactFormError" class="contact-error"><Icon name="x-circle" :size="16" class="inline-icon" /> {{ contactFormError }}</p>
        </div>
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
import { ref } from 'vue'
import axios from 'axios'
import { useLang } from '../composables/useLang'
import { useRouter } from 'vue-router'
import Icon from './Icon.vue'

const { t } = useLang()
const router = useRouter()

const API_URL = "https://69e88ff255d62f3479794c5d.mockapi.io/api/maktab/odam"

// Contact form
const contactForm = ref({
  name: '',
  phone: '',
  email: ''
})
const contactFormSending = ref(false)
const contactFormSuccess = ref(false)
const contactFormError = ref('')

function validatePhone(ph) {
  if (!ph) return false
  const cleaned = ph.replace(/[^0-9+]/g, "")
  return /^\+?\d{9,13}$/.test(cleaned)
}

const submitContactForm = async () => {
  contactFormError.value = ''
  
  if (!contactForm.value.name.trim()) {
    contactFormError.value = 'Ismingizni kiriting'
    return
  }
  
  if (!validatePhone(contactForm.value.phone)) {
    contactFormError.value = 'Telefon raqamini to\'g\'ri kiriting'
    return
  }

  contactFormSending.value = true
  try {
    await axios.post(API_URL, {
      type: 'contact_request',
      userName: contactForm.value.name,
      userPhone: contactForm.value.phone,
      userEmail: contactForm.value.email,
      requestedAt: new Date().toISOString()
    })
    
    contactFormSuccess.value = true
    contactForm.value = { name: '', phone: '', email: '' }
    setTimeout(() => { contactFormSuccess.value = false }, 3000)
  } catch (error) {
    console.error('Contact form yuborilmadi:', error)
    contactFormError.value = 'Xatolik bor, qayta urinib ko\'ring'
  } finally {
    contactFormSending.value = false
  }
}

function confirmDeleteAccount() {
  const confirmed = confirm("Haqiqatan ham hisobingizni oʻchirmoqchimisiz?")
  if (confirmed) {
    router.push('/signin')
  }
}
</script>
<style scoped>
.inline-icon { vertical-align: -3px; margin-right: 4px; }
h4 .inline-icon { color: var(--accent, #06c); }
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
  max-width: 1400px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 32px;
}

.footer-column h4 {
  color: #1d1d1f;
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 20px;
}

.footer-column ul { 
  list-style: none; 
  padding: 0; 
  margin: 0; 
}

.footer-column ul li { 
  margin-bottom: 15px; 
}

.footer-column ul li a {
  color: #64748b;
  text-decoration: none;
  font-size: 16px;
  transition: all 0.3s ease;
}

.footer-column ul li a:hover { 
  color: #06c; 
  padding-left: 4px; 
}

.footer-column ul li a.delete-account { 
  color: #94a3b8; 
}

.footer-column ul li a.delete-account:hover { 
  color: #ff3b30; 
}

/* Contact Form */
.contact-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.contact-input {
  padding: 10px 12px;
  border: 1px solid #dbe3ee;
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  background: rgba(255, 255, 255, 0.8);
  color: #1d1d1f;
  transition: all 0.3s ease;
}

.contact-input:focus {
  outline: none;
  border-color: #06c;
  background: white;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.contact-submit-btn {
  padding: 10px 16px;
  background: #06c;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: inherit;
}

.contact-submit-btn:hover:not(:disabled) {
  background: #2997ff;
  transform: translateY(-2px);
}

.contact-submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.contact-success {
  color: #34c759;
  font-size: 12px;
  font-weight: 600;
  margin: 0;
  text-align: center;
}

.contact-error {
  color: #ff3b30;
  font-size: 12px;
  font-weight: 600;
  margin: 0;
  text-align: center;
}

@media (max-width: 1400px) {
  .footer-container {
    grid-template-columns: repeat(3, 1fr);
    gap: 30px;
  }
}

@media (max-width: 1200px) {
  .footer-container { 
    grid-template-columns: repeat(2, 1fr); 
    gap: 30px; 
  }
}

@media (max-width: 768px) {
  .footer-container { 
    grid-template-columns: 1fr; 
    gap: 30px; 
    text-align: center; 
  }
  
  .contact-form {
    max-width: 100%;
  }
}
</style>