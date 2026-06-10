<template>
  <header class="header">

    <div class="main-nav">

      <!-- LOGO -->
      <div class="logo">
        🏥 ClinicMS
      </div>

      <!-- MENU -->
      <nav class="menu">
        <router-link to="/">Home</router-link>
        <router-link to="/doctors">Doctors</router-link>
        <router-link to="/about">About</router-link>
        <router-link to="/contact">Contact</router-link>
         <router-link to="/yangiliklar">Yangiliklar</router-link>


        <!-- 👇 ADMIN FAAT LOGIN BO‘LGANDA CHIQADI -->
        <router-link v-if="user?.role === 'admin'" to="/admin">
          Admin Panel
        </router-link>

        <router-link v-if="user?.role === 'doctor'" to="/doctor">
          Doctor Panel
        </router-link>

      </nav>

      <!-- SEARCH -->
      <div class="search">
        <input type="text" placeholder="Search doctors..." />
        <button>🔍</button>
      </div>

      <!-- AUTH -->
      <div class="auth">

        <span v-if="user">
          👤 {{ user.name }}
        </span>

        <router-link v-if="!user" to="/signin">
          Sign In
        </router-link>

        <router-link v-if="!user" to="/signup">
          Sign Up
        </router-link>

        <button v-if="user" @click="logout">
          Logout
        </button>

      </div>

    </div>

  </header>
</template>

<script setup>
import { ref, onMounted } from "vue";

const user = ref(null);

const loadUser = () => {
  user.value = JSON.parse(localStorage.getItem("user"));
};

const logout = () => {
  localStorage.removeItem("user");
  user.value = null;
  window.location.href = "/";
};

onMounted(loadUser);
</script>

<style scoped>
/* HEADER */
.header {
  position: sticky;
  top: 0;
  z-index: 1000;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid #eee;
}

/* MAIN NAV */
.main-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 40px;
}

/* LOGO */
.logo {
  font-size: 22px;
  font-weight: 700;
  color: #2563eb;
}

/* MENU */
.menu {
  display: flex;
  gap: 20px;
}

.menu a {
  text-decoration: none;
  color: #444;
  font-weight: 500;
  position: relative;
  transition: 0.3s;
}

.menu a:hover {
  color: #2563eb;
}

/* underline animation */
.menu a::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: -4px;
  width: 0;
  height: 2px;
  background: #2563eb;
  transition: 0.3s;
}

.menu a:hover::after {
  width: 100%;
}

/* SEARCH */
.search {
  display: flex;
  align-items: center;
  background: #f3f4f6;
  border-radius: 10px;
  overflow: hidden;
}

.search input {
  border: none;
  outline: none;
  padding: 10px;
  background: transparent;
  width: 200px;
}

.search button {
  border: none;
  background: #2563eb;
  color: white;
  padding: 10px 12px;
  cursor: pointer;
}

/* AUTH */
.auth {
  display: flex;
  gap: 10px;
}

.signin {
  padding: 8px 14px;
  border: 1px solid #2563eb;
  color: #2563eb;
  border-radius: 8px;
  text-decoration: none;
  transition: 0.3s;
}

.signin:hover {
  background: #2563eb;
  color: white;
}

.signup {
  padding: 8px 14px;
  background: #2563eb;
  color: white;
  border-radius: 8px;
  text-decoration: none;
  transition: 0.3s;
}

.signup:hover {
  background: #1d4ed8;
}
</style>