<template>
  <div class="search-box">
    <input
      type="text"
      v-model="search"
      placeholder="Shifokorlarni qidiring..."
    />

    <ul v-if="filteredDoctors.length">
      <li
        v-for="doc in filteredDoctors"
        :key="doc.id"
      >
        👨‍⚕️ {{ doc.name }} - {{ doc.speciality }}
      </li>
    </ul>

    <p v-else-if="search">
      Hech narsa topilmadi
    </p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";

const search = ref("");
const doctors = ref([]);

const API_URL =
  "https://69e893de55d62f3479795c56.mockapi.io/api/maktab/clinika";

// DOCTORLARNI OLISH
const loadDoctors = async () => {
  try {
    const res = await axios.get(API_URL);

    doctors.value = res.data.filter(
      (item) => item.role === "doctor"
    );
  } catch (error) {
    console.log(error);
  }
};

// SEARCH FILTER
const filteredDoctors = computed(() => {
  if (!search.value) return [];

  return doctors.value.filter((doc) =>
    doc.name.toLowerCase().includes(search.value.toLowerCase()) ||
    doc.speciality.toLowerCase().includes(search.value.toLowerCase())
  );
});

onMounted(() => {
  loadDoctors();
});
</script>

<style scoped>
.search-box {
  position: relative;
  width: 300px;
}

input {
  width: 100%;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #ddd;
}

ul {
  position: absolute;
  top: 45px;
  width: 100%;
  background: white;
  border-radius: 8px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  list-style: none;
  padding: 0;
  margin: 0;
}

li {
  padding: 10px;
  cursor: pointer;
}

li:hover {
  background: #f3f4f6;
}
</style>