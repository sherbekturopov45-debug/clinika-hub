<template>
  <div class="admin-form">
    <h1>Add Admin</h1>

    <input v-model="name" placeholder="Name" />
    <input v-model="email" placeholder="Email" />
    <input v-model="password" type="password" placeholder="Password" />

    <button @click="createAdmin">Create Admin</button>

    <p>{{ message }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const name = ref('')
const email = ref('')
const password = ref('')
const message = ref('')

const API_URL =
  'https://69e8918555d62f3479795247.mockapi.io/api/v1server/clinika'

const createAdmin = async () => {
  try {
    await axios.post(API_URL, {
      name: name.value,
      email: email.value,
      password: password.value,
      role: 'admin'   
    })

    message.value = '✅ Admin created successfully'

    name.value = ''
    email.value = ''
    password.value = ''
  } catch (err) {
    message.value = '❌ Error creating admin'
  }
}
</script>

<style scoped>
.admin-form {
  max-width: 400px;
  margin: auto;
}

input {
  width: 100%;
  margin: 8px 0;
  padding: 8px;
}

button {
  padding: 10px;
  width: 100%;
  background: green;
  color: white;
}
</style>