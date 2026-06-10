<template>
  <div class="auth">
    <div class="card">
      <h1>Sign In</h1>

      <input v-model="email" type="email" placeholder="Email" />
      <input v-model="password" type="password" placeholder="Password" />

      <button @click="login">Login</button>

      <p class="msg">{{ message }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";

const router = useRouter();

const email = ref("");
const password = ref("");
const message = ref("");

const API_URL =
  "https://69e893de55d62f3479795c56.mockapi.io/api/maktab/clinika";

const login = async () => {
  if (!email.value || !password.value) {
    message.value = "Barcha maydonlarni to'ldiring";
    return;
  }

  try {
    // 1. SERVERDAN HAMMA USERLARNI OLAMIZ
    const res = await axios.get(API_URL);

    // 2. EMAIL + PASSWORD BO'YICHA TOPAMIZ
    const user = res.data.find(
      (u) =>
        u.email === email.value &&
        u.password === password.value
    );

    // 3. TOPILMASA
    if (!user) {
      message.value = "Email yoki parol noto'g'ri";
      return;
    }

    // 4. LOCALSTORAGE GA SAQLAYMIZ
    localStorage.setItem("user", JSON.stringify(user));

    // 5. MESSAGE
    message.value = `Welcome ${user.name}`;

    // 6. ROLE BO'YICHA ROUTE QILISH
    if (user.role === "admin") {
      router.push("/admin");   // ADMIN PAGE
    } 
    else if (user.role === "doctor") {
      router.push("/doctor");  // DOCTOR PAGE
    } 
    else {
      router.push("/home");    // USER PAGE
    }

  } catch (error) {
    console.log(error);
    message.value = "Server error";
  }
};
</script>

<style scoped>
.auth {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f4f6f9;
}

.card {
  width: 380px;
  padding: 30px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,.1);
}

h1 {
  text-align: center;
  margin-bottom: 20px;
}

input {
  width: 100%;
  margin-bottom: 12px;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-sizing: border-box;
}

button {
  width: 100%;
  padding: 12px;
  background: #16a34a;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

button:hover {
  background: #15803d;
}

.msg {
  margin-top: 15px;
  text-align: center;
}
</style>