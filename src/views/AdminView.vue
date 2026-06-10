<template>
  <div class="admin">

    <h1>🏥 Admin Panel</h1>

    <!-- FORM -->
    <div class="form">
      <input v-model="name" placeholder="Shifokor ismi" />
      <input v-model="email" placeholder="Email" />
      <input v-model="password" placeholder="Parol" />
      <input v-model="speciality" placeholder="Mutaxassislik" />

      <button @click="addDoctor">
        ➕ Shifokor qo‘shish
      </button>
    </div>

    <!-- TABLE TITLE -->
    <h2>👨‍⚕️ Shifokorlar ro‘yxati</h2>

    <!-- TABLE -->
    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Ism</th>
            <th>Email</th>
            <th>Mutaxassislik</th>
            <th>Amal</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="doctor in doctors" :key="doctor.id">
            <td>{{ doctor.name }}</td>
            <td>{{ doctor.email }}</td>
            <td>{{ doctor.speciality }}</td>

            <td>
              <button class="delete" @click="deleteDoctor(doctor.id)">
                O‘chirish
              </button>
            </td>
          </tr>
        </tbody>

      </table>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

const API_URL =
  "https://69e893de55d62f3479795c56.mockapi.io/api/maktab/clinika";

const doctors = ref([]);

const name = ref("");
const email = ref("");
const password = ref("");
const speciality = ref("");

// SHIFOKORLARNI OLISH
const loadDoctors = async () => {
  const res = await axios.get(API_URL);
  doctors.value = res.data.filter(u => u.role === "doctor");
};

// SHIFOKOR QO‘SHISH
const addDoctor = async () => {
  await axios.post(API_URL, {
    name: name.value,
    email: email.value,
    password: password.value,
    speciality: speciality.value,
    role: "doctor"
  });

  name.value = "";
  email.value = "";
  password.value = "";
  speciality.value = "";

  await loadDoctors();
};

// O‘CHIRISH
const deleteDoctor = async (id) => {
  await axios.delete(`${API_URL}/${id}`);
  await loadDoctors();
};

onMounted(loadDoctors);
</script>

<style scoped>
/* 🌑 ORQA FON */
.admin {
  min-height: 100vh;
  padding: 40px;
  background: #0b0f1a;
  color: white;
}

/* Sarlavha */
h1 {
  font-size: 32px;
  margin-bottom: 25px;
  color: #60a5fa;
}

/* FORM */
.form {
  display: grid;
  gap: 12px;
  max-width: 420px;
  margin-bottom: 40px;

  padding: 20px;
  border-radius: 14px;

  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

input {
  padding: 12px;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.1);
  background: rgba(255,255,255,0.05);
  color: white;
  outline: none;
}

input::placeholder {
  color: #94a3b8;
}

/* BUTTON */
button {
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(90deg, #3b82f6, #6366f1);
  color: white;
  cursor: pointer;
  transition: 0.3s;
}

button:hover {
  transform: scale(1.03);
}

/* TABLE */
.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;

  background: rgba(255,255,255,0.03);
  border-radius: 12px;
  overflow: hidden;
}

th {
  background: rgba(255,255,255,0.08);
  color: #93c5fd;
  padding: 12px;
}

td {
  padding: 12px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  color: #e2e8f0;
}

/* DELETE */
.delete {
  background: #ef4444;
  padding: 8px 12px;
  border-radius: 6px;
}

.delete:hover {
  background: #dc2626;
}
</style>