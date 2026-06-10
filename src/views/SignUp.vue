<template>
  <div class="auth">
    <div class="card">
      <h1>Sign Up</h1>

      <input v-model="name" type="text" placeholder="Full Name" />
      <input v-model="email" type="email" placeholder="Email" />
      <input v-model="password" type="password" placeholder="Password" />

      <button @click="register">
        Create account
      </button>

      <p class="msg">{{ message }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import axios from "axios";

const name = ref("");
const email = ref("");
const password = ref("");
const message = ref("");

const API_URL =
  "https://69e893de55d62f3479795c56.mockapi.io/api/maktab/clinika";

const register = async () => {
  if (
    !name.value.trim() ||
    !email.value.trim() ||
    !password.value.trim()
  ) {
    message.value = "Barcha maydonlarni to'ldiring";
    return;
  }

  try {
    await axios.post(API_URL, {
      name: name.value,
      email: email.value,
      password: password.value,
      role: "user"   // 👈 faqat user
    });

    message.value = "✅ User muvaffaqiyatli qo'shildi";

    name.value = "";
    email.value = "";
    password.value = "";
  } catch (error) {
    console.log(error);
    message.value = "❌ Xatolik yuz berdi";
  }
};
</script>

<style scoped>
.auth {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f5f7fa;
}

.card {
  width: 400px;
  padding: 30px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

h1 {
  text-align: center;
  margin-bottom: 20px;
}

input {
  width: 100%;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-sizing: border-box;
}

button {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: #2563eb;
  color: white;
  cursor: pointer;
}

button:hover {
  background: #1d4ed8;
}

.msg {
  margin-top: 15px;
  text-align: center;
  font-weight: 600;
}
</style>