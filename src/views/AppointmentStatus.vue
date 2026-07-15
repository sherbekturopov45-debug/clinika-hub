<template>
  <div style="max-width:760px;margin:40px auto;padding:20px;">
    <div class="card">
      <h2>So'rov holati</h2>
      <p v-if="loading">Yuklanmoqda...</p>
      <div v-else>
        <p><strong>Ism:</strong> {{ appt.userName }}</p>
        <p><strong>Telefon:</strong> {{ appt.userPhone }}</p>
        <p><strong>Sana:</strong> {{ appt.appointmentDate }} <strong>Vaqt:</strong> {{ appt.appointmentTime }}</p>
        <p><strong>Status:</strong> <span v-if="appt.status==='pending'">Kutilmoqda</span><span v-else-if="appt.status==='confirmed'">Tasdiqlandi</span><span v-else-if="appt.status==='busy'">Band</span></p>

        <div v-if="appt.status === 'pending'" style="margin-top:12px;color:#b45309;">
          So'rovingiz qabul qilindi — admin tasdiqlashi yoki boshqa javob yuborishi kutilmoqda.
        </div>

        <div v-if="appt.status === 'confirmed'" style="margin-top:12px;color:#34c759;display:flex;align-items:center;gap:8px;">
          <Icon name="check-circle" :size="18" /> Siz muvaffaqiyatli belgilandingiz. Kutilgan sana va vaqtga keling.
        </div>

        <div v-if="appt.status === 'busy'" style="margin-top:12px;color:#ff3b30;">
          <div style="display:flex;align-items:center;gap:8px;"><Icon name="x-circle" :size="18" /> Uzr, bu vaqt band bo'lib qolgan. Takliflar:</div>
          <ul>
            <li><router-link :to="{ name: 'BookingForm', query: { doctorId: appt.doctorId } }">Boshqa vaqt tanlash</router-link></li>
            <li><router-link :to="{ name: 'Doctor', params: { id: appt.doctorId } }">Shifokor sahifasiga qaytish</router-link></li>
          </ul>
        </div>

        <div style="margin-top:12px;">
          <button class="primary-btn" @click="$router.push('/')">Uyga</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import Icon from '../components/Icon.vue'
const route = useRoute()
const router = useRouter()
const API_URL = 'https://69e88ff255d62f3479794c5d.mockapi.io/api/maktab/odam'

const appt = ref({})
const loading = ref(true)

const load = async () => {
  loading.value = true
  try {
    const res = await axios.get(`${API_URL}/${route.params.id}`)
    appt.value = res.data
  } catch (e) {
    console.error('Load appointment failed', e)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.card{ padding:20px; border:1px solid rgba(0,0,0,0.08); border-radius:18px; background:#fff; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Helvetica, Arial, sans-serif; }
.primary-btn{ padding:9px 18px; background:#06c; color:#fff; border:none; border-radius:980px; font-weight:500; cursor:pointer; transition: background .2s ease; }
.primary-btn:hover{ background:#2997ff; }
</style>
