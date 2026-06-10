<template>
  <div class="contact">

    <h1>Biz bilan bog‘laning</h1>

    <p class="subtitle">
      Savol yoki takliflaringiz bo‘lsa, bizga yozing
    </p>

    <form @submit.prevent="sendMessage" class="form">

      <input
        v-model="name"
        type="text"
        placeholder="Ismingiz"
      />

      <input
        v-model="email"
        type="email"
        placeholder="Email manzilingiz"
      />

      <textarea
        v-model="message"
        placeholder="Xabaringiz"
      ></textarea>

      <button type="submit">
        Yuborish
      </button>

      <p class="msg">{{ status }}</p>

    </form>

  </div>
</template>

<script setup>
import { ref } from "vue";
import axios from "axios";

const name = ref("");
const email = ref("");
const message = ref("");
const status = ref("");

const API_URL =
  "https://69e893de55d62f3479795c56.mockapi.io/api/maktab/clinika";

// SEND MESSAGE
const sendMessage = async () => {
  if (!name.value || !email.value || !message.value) {
    status.value = "❌ Barcha maydonlarni to‘ldiring";
    return;
  }

  try {
    await axios.post(API_URL, {
      type: "contact-message",
      name: name.value,
      email: email.value,
      message: message.value,
      date: new Date()
    });

    status.value = "✅ Xabaringiz yuborildi";

    name.value = "";
    email.value = "";
    message.value = "";

  } catch (error) {
    console.log(error);
    status.value = "❌ Xatolik yuz berdi";
  }
};
</script>

<style scoped>
.contact {
  padding: 100px;
  max-width: 600px;
  margin: auto;
  text-align: center;
}

h1 {
  font-size: 32px;
  margin-bottom: 10px;
}

.subtitle {
  color: #666;
  margin-bottom: 30px;
}

.form {
  background: #fff;
  padding: 25px;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
}

input,
textarea {
  width: 100%;
  margin: 10px 0;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  outline: none;
  transition: 0.2s;
}

input:focus,
textarea:focus {
  border-color: #2563eb;
}

textarea {
  min-height: 120px;
  resize: none;
}

button {
  width: 100%;
  background: #2563eb;
  color: white;
  padding: 12px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  margin-top: 10px;
  transition: 0.3s;
}

button:hover {
  background: #1d4ed8;
}

.msg {
  margin-top: 10px;
  font-weight: bold;
  color: #333;
}
</style>