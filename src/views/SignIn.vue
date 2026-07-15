<template>
  <div class="auth" :class="{ dark: isDark }">
    <div class="card">
      <h1>{{ t.signin.title }}</h1>

      <input v-model="email"    type="email"    :placeholder="t.signin.emailPlaceholder" />
      <input v-model="password" type="password" :placeholder="t.signin.passwordPlaceholder" />

      <button @click="login">{{ t.signin.loginBtn }}</button>

      <p class="msg">{{ message }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";
import { useLang } from '../composables/useLang'
import { useTheme } from '../composables/useTheme'

const { t } = useLang()
const { isDark } = useTheme()
const router = useRouter();

const email    = ref("");
const password = ref("");
const message  = ref("");

const API_URL = "https://69e88ff255d62f3479794c5d.mockapi.io/api/maktab/odam";

function routeAfterLogin(user) {
  localStorage.setItem("user", JSON.stringify(user));
  // Kechikishsiz, birdaniga yo'naltiriladi.
  // "/home" degan route umuman mavjud emas edi (router/index.js da Home "/" ga bog'langan) —
  // shu sabab oddiy foydalanuvchi login qilganda hech qayerga o'tmay qolar edi.
  if (user.role === "admin")        router.push("/admin");
  else if (user.role === "doctor")  router.push("/doctor");
  else                              router.push("/");
}

/* faqat @gmail.com bilan tugaydigan email manzillarga ruxsat beriladi */
function isGmail(value) {
  return /^[^\s@]+@gmail\.com$/i.test(value.trim());
}

const login = async () => {
  if (!email.value.trim() || !password.value.trim()) {
    message.value = t.value.signin.errorEmpty;
    return;
  }

  if (!isGmail(email.value)) {
    message.value = "Email manzili @gmail.com bilan tugashi kerak";
    return;
  }

  try {
    const res = await axios.get(API_URL);
    const user = res.data.find(
      u => u.email === email.value && u.password === password.value
    );

    if (!user) {
      message.value = t.value.signin.errorWrong;
      return;
    }

    if ((user.role === "admin" || user.role === "doctor") && user.approved === false) {
      message.value = t.value.signin.errorPending;
      return;
    }

    routeAfterLogin(user);

  } catch (error) {
    console.log(error);
    message.value = t.value.signin.errorServer;
  }
};
</script>

<style scoped>
* { box-sizing: border-box; }

.auth {
  --bg: linear-gradient(180deg, #ffffff 0%, #fbfbfd 50%, #f5f5f7 100%);
  --bg-dark: #000000;
  --card-bg: rgba(255,255,255,0.75);
  --card-bg-dark: rgba(28,28,30,0.75);
  --border: 1px solid rgba(0,0,0,0.08);
  --border-dark: 1px solid rgba(255,255,255,0.12);
  --text: #1d1d1f;
  --text-dark: #f5f5f7;
  --input-bg: rgba(255,255,255,.85);
  --input-bg-dark: #1c1c1e;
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
  padding: 40px;
  border-radius: 28px;
  background: var(--card-bg);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: var(--border);
  box-shadow: 0 20px 50px rgba(0,0,0,0.08);
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.auth.dark .card {
  background: var(--card-bg-dark);
  border: var(--border-dark);
  box-shadow: 0 20px 50px rgba(0,0,0,0.3);
}

.card::before {
  content: "";
  position: absolute;
  width: 280px; height: 280px;
  top: -120px; right: -120px;
  border-radius: 50%;
  background: rgba(59,130,246,.12);
  filter: blur(90px);
}

h1 {
  text-align: center;
  margin-bottom: 25px;
  font-size: 42px;
  font-weight: 800;
  background: linear-gradient(90deg, #1d1d1f, #2997ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  transition: .3s;
}

.auth.dark h1 {
  background: linear-gradient(90deg, #60a5fa, #93c5fd);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

h1:hover { transform: translateY(-3px); }

input {
  width: 100%;
  padding: 14px 16px;
  margin-bottom: 14px;
  border-radius: 14px;
  border: 1px solid #dbe3ee;
  background: var(--input-bg);
  font-size: 14px;
  color: var(--text);
  transition: .3s;
  font-family: inherit;
}

.auth.dark input {
  background: var(--input-bg-dark);
  border-color: rgba(148,163,184,.3);
  color: var(--text-dark);
}

input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 4px rgba(59,130,246,.12);
  transform: translateY(-2px);
}

.auth.dark input:focus {
  border-color: #93c5fd;
  box-shadow: 0 0 0 4px rgba(147,197,253,.1);
}

button {
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 14px;
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  background: linear-gradient(90deg, #06c, #2997ff);
  transition: .35s;
}

button:hover { 
  transform: translateY(-3px) scale(1.02); 
  box-shadow: 0 12px 25px rgba(59,130,246,.25); 
}

.msg {
  margin-top: 15px;
  text-align: center;
  font-weight: 600;
  color: var(--accent);
}

.auth.dark .msg {
  color: #93c5fd;
}

@media (max-width: 600px) {
  .auth { padding: 20px; }
  .card { padding: 28px; }
  h1 { font-size: 30px; }
}
</style>