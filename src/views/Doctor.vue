<template>
  <div class="doctor">

    <h1>👨‍⚕️ Doctor Dashboard</h1>

    <!-- PROFIL -->
    <div class="card">
      <h2>Profilim</h2>
      <p><b>Ism:</b> {{ doctor.name }}</p>
      <p><b>Email:</b> {{ doctor.email }}</p>
      <p><b>Mutaxassislik:</b> {{ doctor.speciality }}</p>
    </div>

    <!-- YANGI MA'LUMOT QO'SHISH -->
    <div class="card">
      <h2>📌 Yangi ma'lumot qo‘shish</h2>

      <input v-model="title" placeholder="Sarlavha" />
      <textarea v-model="text" placeholder="Matn"></textarea>

      <button @click="addPost">Qo‘shish</button>
    </div>

    <!-- POSTLAR -->
    <div class="card">
      <h2>Mening yozuvlarim</h2>

      <div v-for="p in posts" :key="p.id" class="post">
        <h3>{{ p.title }}</h3>
        <p>{{ p.text }}</p>

        <button class="delete" @click="deletePost(p.id)">
          O‘chirish
        </button>
      </div>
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
  "https://YOUR.mockapi.io/api/clinika/users";

const login = async () => {
  const res = await axios.get(API_URL);

  const user = res.data.find(
    u => u.email === email.value && u.password === password.value
  );

  if (!user) {
    message.value = "Email yoki parol noto‘g‘ri";
    return;
  }

  localStorage.setItem("user", JSON.stringify(user));

  if (user.role === "admin") router.push("/admin");
  else if (user.role === "doctor") router.push("/doctor");
  else router.push("/");
};
</script>

<style scoped>
.doctor {
  padding: 30px;
}

.card {
  background: #f9fafb;
  padding: 20px;
  margin-bottom: 20px;
  border-radius: 12px;
  box-shadow: 0 3px 10px rgba(0,0,0,0.05);
}

input, textarea {
  width: 100%;
  padding: 10px;
  margin-top: 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

button {
  margin-top: 10px;
  padding: 10px;
  border: none;
  background: #2563eb;
  color: white;
  border-radius: 8px;
  cursor: pointer;
}

.delete {
  background: crimson;
  margin-top: 10px;
}

.post {
  border-bottom: 1px solid #ddd;
  padding: 10px 0;
}
</style>