<template>
  <div class="admin">
    <h1>Admin Panel</h1>

    <button @click="logout">Logout</button>

    <hr />

    <h2>Add Doctor</h2>

    <input v-model="doctor.name" placeholder="Name" />
    <input v-model="doctor.specialty" placeholder="Specialty" />
    <input v-model="doctor.phone" placeholder="Phone" />

    <button @click="addDoctor">Add</button>

    <h2>Doctors List</h2>

    <ul>
      <li v-for="(doc, i) in doctors" :key="i">
        {{ doc.name }} - {{ doc.specialty }} - {{ doc.phone }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const doctor = ref({
  name: '',
  specialty: '',
  phone: ''
})

const doctors = ref([])

// CHECK LOGIN
onMounted(() => {
  const user = localStorage.getItem('user')

  if (!user) {
    router.push('/signin')
  }
})

// ADD DOCTOR
const addDoctor = () => {
  doctors.value.push({ ...doctor.value })

  doctor.value.name = ''
  doctor.value.specialty = ''
  doctor.value.phone = ''
}

// LOGOUT
const logout = () => {
  localStorage.removeItem('user')
  router.push('/signin')
}
</script>

<style scoped>
.admin {
  max-width: 500px;
  margin: auto;
  padding: 20px;
}

input {
  display: block;
  width: 100%;
  margin: 8px 0;
  padding: 8px;
}

button {
  padding: 8px 12px;
  margin: 5px 0;
  background: blue;
  color: white;
}
</style>