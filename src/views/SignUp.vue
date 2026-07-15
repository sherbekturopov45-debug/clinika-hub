<template>
  <div class="auth" :class="{ dark: isDark }">
    <div class="card">
      <h1>{{ t.signup.title }}</h1>

      <input v-model="name"     type="text"     :placeholder="t.signup.namePlaceholder" />
      <input v-model="email"    type="email"    :placeholder="t.signup.emailPlaceholder" />
      <input v-model="password" type="password" :placeholder="t.signup.passwordPlaceholder" />

      <!-- PHONE NUMBER (country code + flag) -->
      <div class="phone-group" ref="countryRef">
        <button
          type="button"
          class="country-trigger"
          :class="{ open: countryOpen }"
          @click="countryOpen = !countryOpen"
        >
          <span class="flag">{{ selectedCountry.flag }}</span>
          <span class="dial">{{ selectedCountry.dial }}</span>
          <svg class="chevron" :class="{ rotated: countryOpen }" width="12" height="12" viewBox="0 0 24 24" fill="none">
            <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>

        <input
          :value="phoneDigits"
          @input="onPhoneInput"
          type="tel"
          inputmode="numeric"
          class="phone-input"
          :placeholder="selectedCountry.placeholder"
        />

        <transition name="role-menu">
          <ul v-if="countryOpen" class="country-menu">
            <li
              v-for="c in countryOptions" :key="c.code"
              class="country-option"
              :class="{ active: c.code === selectedCountry.code }"
              @click="selectCountry(c)"
            >
              <span class="flag">{{ c.flag }}</span>
              <span>{{ c.name }}</span>
              <span class="dial-muted">{{ c.dial }}</span>
            </li>
          </ul>
        </transition>
      </div>
      <p v-if="phoneError" class="field-error">{{ phoneError }}</p>

      <!-- CUSTOM ROLE DROPDOWN -->
      <div class="role-select" ref="roleRef">
        <button
          type="button"
          class="role-trigger"
          :class="{ open: roleOpen }"
          @click="roleOpen = !roleOpen"
        >
          <span>{{ selectedRoleLabel }}</span>
          <svg class="chevron" :class="{ rotated: roleOpen }" width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>

        <transition name="role-menu">
          <ul v-if="roleOpen" class="role-menu">
            <li
              v-for="opt in roleOptions"
              :key="opt.value"
              class="role-option"
              :class="{ active: role === opt.value }"
              @click="selectRole(opt.value)"
            >
              {{ opt.label }}
            </li>
          </ul>
        </transition>
      </div>

      <button class="submit-btn" @click="register">{{ t.signup.submitBtn }}</button>

      <p class="msg">{{ message }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import axios from "axios";
import { useLang } from '../composables/useLang'
import { useTheme } from '../composables/useTheme'

const { t } = useLang()
const { isDark } = useTheme()

const name     = ref("");
const email    = ref("");
const password = ref("");
const role     = ref("doctor");
const message  = ref("");

const API_URL = "https://69e88ff255d62f3479794c5d.mockapi.io/api/maktab/odam";

/* faqat @gmail.com bilan tugaydigan email manzillarga ruxsat beriladi */
function isGmail(value) {
  return /^[^\s@]+@gmail\.com$/i.test(value.trim());
}

/* ===== TELEFON (davlat kodi + bayroq) ===== */
const countryOptions = [
  { code: 'UZ', name: "O'zbekiston", dial: '+998', flag: '🇺🇿', maxDigits: 9, placeholder: '90 123-45-67' },
  { code: 'RU', name: 'Rossiya',     dial: '+7',   flag: '🇷🇺', maxDigits: 10, placeholder: '912 345-67-89' },
  { code: 'US', name: 'AQSH',        dial: '+1',   flag: '🇺🇸', maxDigits: 10, placeholder: '(212) 555-0134' },
]

const selectedCountry = ref(countryOptions[0])
const phoneDigits = ref('')
const phoneError = ref('')
const countryOpen = ref(false)
const countryRef = ref(null)

function selectCountry(c) {
  selectedCountry.value = c
  phoneDigits.value = ''
  phoneError.value = ''
  countryOpen.value = false
}

function onPhoneInput(e) {
  // faqat raqamlarni qabul qiladi, ammo uzunlikni kesib tashlamaydi -
  // shunda ortiqcha raqam kiritilsa ham xatolikni ko'rsatish mumkin
  const digits = e.target.value.replace(/\D/g, '')
  phoneDigits.value = digits
  phoneError.value = ''
}

const fullPhone = computed(() => `${selectedCountry.value.dial}${phoneDigits.value}`)

/* har bir davlat uchun telefon raqami uzunligi aniq mos kelishi kerak:
   kam bo'lsa ham, ko'p bo'lsa ham xatolik chiqadi */
function validatePhone() {
  const required = selectedCountry.value.maxDigits
  const len = phoneDigits.value.length

  if (len < required) {
    phoneError.value = "Telefon raqami juda qisqa"
    return false
  }
  if (len > required) {
    phoneError.value = "Telefon raqami juda uzun"
    return false
  }
  phoneError.value = ""
  return true
}

/* ===== ROL TANLASH ===== */
const roleOpen = ref(false);
const roleRef  = ref(null);

const roleOptions = computed(() => [
  { value: "doctor", label: t.value.signup.roleDoctor },
  { value: "admin",  label: t.value.signup.roleAdmin },
])

const selectedRoleLabel = computed(() => {
  const found = roleOptions.value.find((o) => o.value === role.value);
  return found ? found.label : t.value.signup.roleSelect;
});

const selectRole = (value) => {
  role.value = value;
  roleOpen.value = false;
};

const handleClickOutside = (e) => {
  if (roleRef.value && !roleRef.value.contains(e.target)) {
    roleOpen.value = false;
  }
  if (countryRef.value && !countryRef.value.contains(e.target)) {
    countryOpen.value = false;
  }
};

onMounted(() => document.addEventListener("click", handleClickOutside));
onUnmounted(() => document.removeEventListener("click", handleClickOutside));

const register = async () => {
  if (!name.value.trim() || !email.value.trim() || !password.value.trim()) {
    message.value = t.value.signup.errorEmpty;
    return;
  }

  if (!isGmail(email.value)) {
    message.value = "Email manzili @gmail.com bilan tugashi kerak";
    return;
  }

  if (!validatePhone()) {
    return;
  }

  try {
    // Doctor va admin'ni admin tasdiqlab bershi kerak, shuning uchun approved: false
    await axios.post(API_URL, {
      name: name.value,
      email: email.value,
      password: password.value,
      phone: fullPhone.value,
      role: role.value,
      avatar: `https://i.pravatar.cc/300?u=${email.value}`,
      approved: false
    });

    message.value = t.value.signup.successPending;

    name.value = "";
    email.value = "";
    password.value = "";
    phoneDigits.value = "";
    role.value = "doctor";
  } catch (error) {
    console.log(error);
    message.value = t.value.signup.errorMsg;
  }
};
</script>

<style scoped>
* { box-sizing: border-box; }

.auth {
  --bg: linear-gradient(180deg, #ffffff 0%, #fbfbfd 50%, #f5f5f7 100%);
  --bg-dark: #000000;
  --card-bg: rgba(255,255,255,.75);
  --card-bg-dark: rgba(28,28,30,0.75);
  --border: 1px solid rgba(0,0,0,0.08);
  --border-dark: 1px solid rgba(255,255,255,0.12);
  --text: #1d1d1f;
  --text-dark: #f5f5f7;
  --input-bg: rgba(255,255,255,.8);
  --input-bg-dark: #1c1c1e;
  --input-border: rgba(0,0,0,0.08);
  --input-border-dark: rgba(255,255,255,0.15);
  --accent: #06c;
  --accent-dark: #2997ff;
  
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
  background: var(--bg);
  transition: background 0.3s ease;
}

.auth.dark {
  background: var(--bg-dark);
}

.card {
  width: 100%;
  max-width: 460px;
  padding: 35px;
  border-radius: 28px;
  background: var(--card-bg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: var(--border);
  box-shadow: 0 20px 50px rgba(15,23,42,.08);
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.auth.dark .card {
  background: var(--card-bg-dark);
  border: var(--border-dark);
  box-shadow: 0 20px 50px rgba(0,0,0,.3);
}

.card::before {
  content: "";
  position: absolute;
  width: 220px; height: 220px;
  top: -100px; right: -100px;
  border-radius: 50%;
  background: rgba(59,130,246,.12);
  filter: blur(70px);
}

h1 {
  text-align: center;
  margin-bottom: 25px;
  font-size: 36px;
  font-weight: 800;
  background: linear-gradient(90deg, #1e293b, #06c);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.auth.dark h1 {
  background: linear-gradient(90deg, #2997ff, #2997ff);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

input {
  width: 100%;
  padding: 14px;
  margin-bottom: 14px;
  border-radius: 14px;
  border: 1px solid var(--input-border);
  background: var(--input-bg);
  font-size: 14px;
  color: var(--text);
  transition: .3s;
  font-family: inherit;
}

.auth.dark input {
  background: var(--input-bg-dark);
  border-color: var(--input-border-dark);
  color: var(--text-dark);
}

input:focus {
  outline: none;
  border-color: #06c;
  box-shadow: 0 0 0 4px rgba(59,130,246,.12);
}

.auth.dark input:focus {
  border-color: #2997ff;
  box-shadow: 0 0 0 4px rgba(147,197,253,.1);
}

/* ===== PHONE GROUP ===== */
.phone-group {
  position: relative;
  display: flex;
  gap: 8px;
  margin-bottom: 6px;
}
.country-trigger {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
  border-radius: 14px;
  border: 1px solid var(--input-border);
  background: var(--input-bg);
  color: var(--text);
  cursor: pointer;
  font-family: inherit;
  font-size: 14px;
}
.auth.dark .country-trigger {
  background: var(--input-bg-dark);
  border-color: var(--input-border-dark);
  color: var(--text-dark);
}
.country-trigger.open { border-color: #06c; }
.flag { font-size: 18px; line-height: 1; }
.dial { font-weight: 600; }
.dial-muted { margin-left: auto; color: #94a3b8; font-size: 12px; }

.phone-input { flex: 1; margin-bottom: 0; }

.country-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  min-width: 240px;
  z-index: 20;
  list-style: none;
  margin: 0; padding: 8px;
  border-radius: 14px;
  border: 1px solid rgba(148,163,184,.18);
  background: rgba(255,255,255,.97);
  backdrop-filter: blur(16px);
  box-shadow: 0 20px 40px rgba(15,23,42,.12);
}
.auth.dark .country-menu {
  background: rgba(30,41,59,.95);
  border-color: rgba(148,163,184,.15);
  box-shadow: 0 20px 40px rgba(0,0,0,.3);
}
.country-option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 14px;
  color: #334155;
  cursor: pointer;
  transition: background .2s ease, color .2s ease;
}
.auth.dark .country-option { color: #cbd5e1; }
.country-option:hover { background: #eff6ff; color: var(--accent); }
.auth.dark .country-option:hover { background: rgba(147,197,253,.1); color: #2997ff; }
.country-option.active { background: linear-gradient(90deg, #06c, #2997ff); color: white; font-weight: 600; }
.country-option.active .dial-muted { color: rgba(255,255,255,.8); }

.field-error {
  color: #ff3b30;
  font-size: 13px;
  margin: -2px 0 14px;
  font-weight: 500;
}

.role-select { position: relative; margin-bottom: 14px; }

.role-trigger {
  width: 100%;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid var(--input-border);
  background: var(--input-bg);
  font-size: 14px;
  color: var(--text);
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: .3s;
  font-family: inherit;
}

.auth.dark .role-trigger {
  background: var(--input-bg-dark);
  border-color: var(--input-border-dark);
  color: var(--text-dark);
}

.role-trigger:hover { border-color: #2997ff; }
.role-trigger.open  { border-color: #06c; box-shadow: 0 0 0 4px rgba(59,130,246,.12); }

.auth.dark .role-trigger.open {
  border-color: #2997ff; 
  box-shadow: 0 0 0 4px rgba(147,197,253,.1);
}

.chevron { color: #64748b; transition: transform .25s ease; }
.chevron.rotated { transform: rotate(180deg); }

.auth.dark .chevron {
  color: #cbd5e1;
}

.role-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0; right: 0;
  z-index: 20;
  list-style: none;
  margin: 0; padding: 8px;
  border-radius: 14px;
  border: 1px solid rgba(148,163,184,.18);
  background: rgba(255,255,255,.97);
  backdrop-filter: blur(16px);
  box-shadow: 0 20px 40px rgba(15,23,42,.12);
  transition: all 0.3s ease;
}

.auth.dark .role-menu {
  background: rgba(30,41,59,.95);
  border-color: rgba(148,163,184,.15);
  box-shadow: 0 20px 40px rgba(0,0,0,.3);
}

.role-option {
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 14px;
  color: #334155;
  cursor: pointer;
  transition: background .2s ease, color .2s ease;
}

.auth.dark .role-option {
  color: #cbd5e1;
}

.role-option:hover  { background: #eff6ff; color: var(--accent); }

.auth.dark .role-option:hover {
  background: rgba(147,197,253,.1);
  color: #2997ff;
}

.role-option.active { 
  background: linear-gradient(90deg, #06c, #2997ff); 
  color: white; 
  font-weight: 600; 
}

.role-menu-enter-active,
.role-menu-leave-active { transition: opacity .18s ease, transform .18s ease; }
.role-menu-enter-from,
.role-menu-leave-to     { opacity: 0; transform: translateY(-6px); }

.submit-btn {
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 14px;
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  background: linear-gradient(90deg, #06c, #2997ff);
  transition: .3s;
}

.submit-btn:hover { 
  transform: translateY(-2px); 
  box-shadow: 0 12px 25px rgba(59,130,246,.25); 
}

.msg { 
  margin-top: 15px; 
  text-align: center; 
  font-weight: 600; 
  color: var(--accent); 
}

.auth.dark .msg {
  color: #2997ff;
}

@media (max-width: 600px) {
  .auth { padding: 20px; }
  .card { padding: 25px; }
  h1 { font-size: 28px; }
}
</style>