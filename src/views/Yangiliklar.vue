<template>
  <div class="news-page">

    <h1>📰 Yangiliklar</h1>
    <p class="subtitle">Klinika yangiliklari va e’lonlar</p>

    <!-- ADMIN FORM -->
    <div class="form" v-if="isAdmin">
      <input v-model="title" placeholder="Sarlavha" />
      <textarea v-model="text" placeholder="Yangilik matni"></textarea>

      <button @click="addNews">➕ Yangilik qo‘shish</button>
    </div>

    <!-- NEWS GRID -->
    <div class="grid">
      <div class="card" v-for="item in news" :key="item.id">

        <div v-if="editId !== item.id">
          <h3>{{ item.title }}</h3>
          <p>{{ item.text }}</p>

          <div class="actions" v-if="isAdmin">
            <button @click="startEdit(item)">✏️</button>
            <button class="del" @click="deleteNews(item.id)">🗑</button>
          </div>
        </div>

        <!-- EDIT MODE -->
        <div v-else>
          <input v-model="editTitle" />
          <textarea v-model="editText"></textarea>

          <button @click="saveEdit(item.id)">💾 Saqlash</button>
          <button @click="cancelEdit">❌</button>
        </div>

      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

const API_URL =
  "https://69e893de55d62f3479795c56.mockapi.io/api/maktab/clinika";

const news = ref([]);
const title = ref("");
const text = ref("");

const editId = ref(null);
const editTitle = ref("");
const editText = ref("");

const user = JSON.parse(localStorage.getItem("user") || "{}");
const isAdmin = user.role === "admin";

const loadNews = async () => {
  const res = await axios.get(API_URL);
  news.value = res.data.filter(n => n.type === "news");
};

const addNews = async () => {
  await axios.post(API_URL, {
    title: title.value,
    text: text.value,
    type: "news"
  });

  title.value = "";
  text.value = "";
  loadNews();
};

const deleteNews = async (id) => {
  await axios.delete(`${API_URL}/${id}`);
  loadNews();
};

const startEdit = (item) => {
  editId.value = item.id;
  editTitle.value = item.title;
  editText.value = item.text;
};

const cancelEdit = () => {
  editId.value = null;
};

const saveEdit = async (id) => {
  await axios.put(`${API_URL}/${id}`, {
    title: editTitle.value,
    text: editText.value,
    type: "news"
  });

  editId.value = null;
  loadNews();
};

onMounted(loadNews);
</script>

<style scoped>
/* 🌤 BACKGROUND (QORA EMAS) */
.news-page {
  min-height: 100vh;
  padding: 40px;

  background: linear-gradient(135deg, #f8fafc, #e0f2fe);
  color: #111827;
}

/* TITLE */
h1 {
  font-size: 34px;
  font-weight: 700;
  color: #1e3a8a;
}

.subtitle {
  color: #64748b;
  margin-bottom: 25px;
}

/* FORM */
.form {
  max-width: 500px;
  display: grid;
  gap: 10px;
  margin-bottom: 30px;

  padding: 20px;
  border-radius: 14px;

  background: white;
  border: 1px solid #e5e7eb;
  box-shadow: 0 10px 25px rgba(0,0,0,0.05);
}

input, textarea {
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  color: #111;
  outline: none;
}

input:focus,
textarea:focus {
  border-color: #3b82f6;
}

/* GRID */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

/* CARD */
.card {
  padding: 20px;
  border-radius: 14px;

  background: white;
  border: 1px solid #e5e7eb;
  box-shadow: 0 8px 20px rgba(0,0,0,0.05);

  transition: 0.3s;
}

.card:hover {
  transform: translateY(-6px);
  box-shadow: 0 15px 30px rgba(0,0,0,0.08);
}

/* ACTION BUTTONS */
.actions {
  margin-top: 10px;
  display: flex;
  gap: 10px;
}

/* BUTTON */
button {
  padding: 7px 12px;
  border: none;
  border-radius: 8px;
  background: #2563eb;
  color: white;
  cursor: pointer;
  transition: 0.2s;
}

button:hover {
  background: #1d4ed8;
}

/* DELETE */
.del {
  background: #ef4444;
}

.del:hover {
  background: #dc2626;
}
</style>