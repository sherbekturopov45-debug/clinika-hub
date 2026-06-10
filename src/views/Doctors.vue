<template>
  <div class="page">
    <h1>Our Doctors</h1>

    <div class="grid">
      <div class="card" v-for="doc in doctors" :key="doc.id">
        <h3>{{ doc.name }}</h3>
        <p>{{ doc.speciality }}</p>
        <small>{{ doc.email }}</small>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

const doctors = ref([]);

const API_URL =
  "https://69e893de55d62f3479795c56.mockapi.io/api/maktab/clinika";

const loadDoctors = async () => {
  try {
    const res = await axios.get(API_URL);

    // faqat doctorlarni olib kelamiz
    doctors.value = res.data.filter(
      (user) => user.role === "doctor"
    );
  } catch (error) {
    console.log(error);
  }
};

onMounted(() => {
  loadDoctors();
});
</script>

<style scoped>
.page {
  padding: 100px;
  text-align: center;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-top: 40px;
}

.card {
  padding: 20px;
  background: #f3f4f6;
  border-radius: 12px;
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}
</style>