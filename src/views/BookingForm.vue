<template>
  <div class="booking" :class="{ dark: isDark }">
    <div class="card" style="max-width:640px;margin:40px auto;padding:24px;">
      <h2>Qabulga yozilish</h2>
      <p style="color:var(--text-muted);">Iltimos barcha maydonlarni to'ldiring. Ro'yxatdan o'tish shart emas.</p>

      <div style="display:flex;gap:8px;margin-top:12px;">
        <input v-model="firstName" placeholder="Ism" class="form-input" />
        <input v-model="lastName" placeholder="Familiya" class="form-input" />
      </div>

      <div style="display:flex;gap:8px;margin-top:10px;">
        <select v-model="gender" class="form-input" style="width:160px;">
          <option value="">Jinsi</option>
          <option value="male">Erkak</option>
          <option value="female">Ayol</option>
          <option value="other">Boshqa</option>
        </select>
        <input v-model="phone" placeholder="Telefon (+998901234567)" class="form-input" />
      </div>

      <div style="display:flex;gap:8px;margin-top:10px;align-items:center;">
        <label style="min-width:60px;">Sana</label>
        <input type="date" v-model="date" class="form-input" style="max-width:220px;" />
        <label style="min-width:60px;">Vaqt</label>
        <input type="time" v-model="time" class="form-input" style="max-width:140px;" />
      </div>

      <div style="margin-top:12px;">
        <textarea v-model="notes" placeholder="Qo'shimcha izoh (ixtiyoriy)" class="form-textarea"></textarea>
      </div>

      <div style="display:flex;gap:10px;margin-top:14px;">
        <button class="primary-btn" :disabled="sending" @click="submit">
          {{ sending ? 'Yuborilmoqda...' : 'Yuborishni tasdiqlash' }}
        </button>
        <button class="cancel-btn" @click="$router.back()">Bekor</button>
      </div>

      <p v-if="error" style="color:#ef4444;margin-top:10px;">{{ error }}</p>
      <p v-if="success" style="color:#22c55e;margin-top:10px;">So'rov yuborildi — admin bilan bog'lanadi.</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { useTheme } from '../composables/useTheme'

const { isDark } = useTheme()
const route = useRoute()
const router = useRouter()
const API_URL = 'https://69e88ff255d62f3479794c5d.mockapi.io/api/maktab/odam'

const doctorId = route.query.doctorId || null
const clinicId = route.query.clinicId || null

const firstName = ref('')
const lastName = ref('')
const gender = ref('')
const phone = ref('')
const date = ref(new Date().toISOString().slice(0,10))
const time = ref('10:00')
const notes = ref('')

const sending = ref(false)
const error = ref('')
const success = ref(false)

function validatePhone(ph) {
  if (!ph) return false
  const cleaned = ph.replace(/[^0-9+]/g, '')
  return /^\+?\d{9,13}$/.test(cleaned)
}

const submit = async () => {
  error.value = ''
  if (!firstName.value.trim() || !lastName.value.trim() || !validatePhone(phone.value)) {
    error.value = 'Ism, familiya va toʻgʻri telefon kiriting'
    return
  }
  if (!date.value || !time.value) {
    error.value = 'Iltimos sana va vaqt tanlang'
    return
  }

  sending.value = true
  try {
    const payload = {
      type: 'appointment',
      doctorId,
      clinicId,
      userName: firstName.value.trim() + ' ' + lastName.value.trim(),
      userFirstName: firstName.value.trim(),
      userLastName: lastName.value.trim(),
      gender: gender.value,
      userPhone: phone.value.trim(),
      appointmentDate: date.value,
      appointmentTime: time.value,
      notes: notes.value.trim(),
      status: 'pending',
      requestedAt: new Date().toISOString()
    }
    const res = await axios.post(API_URL, payload)
    success.value = true
    // navigate to status page for this appointment
    router.push({ name: 'AppointmentStatus', params: { id: res.data.id } })
  } catch (e) {
    console.error('Appointment submit failed', e)
    error.value = 'Soʻrov joʻnatilmadi, qayta urinib koʻring'
  } finally {
    sending.value = false
  }
}
</script>

<style scoped>
.form-input { padding: 10px; border-radius: 10px; border: 1px solid rgba(0,0,0,0.08); width:100%; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Helvetica, Arial, sans-serif; }
.form-textarea { width:100%; padding: 10px; min-height: 90px; border-radius: 10px; border:1px solid rgba(0,0,0,0.08); font-family: inherit; }
.primary-btn{ padding:10px 18px; background:#06c; color:#fff; border:none; border-radius:980px; font-weight:500; cursor:pointer; transition: background .2s ease; }
.primary-btn:hover{ background:#2997ff; }
.cancel-btn{ padding:10px 18px; background:transparent; border:1px solid rgba(0,0,0,0.08); border-radius:980px; cursor:pointer; }
</style>
