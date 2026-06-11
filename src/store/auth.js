import { useRouter } from 'vue-router'

const router = useRouter()
if (user) {
  message.value = `✅ Welcome ${user.name}`

  // localStorage saqlash (muhim)
  localStorage.setItem('user', JSON.stringify(user))

  // ADMINGA O'TKAZISH
  router.push('/admin')
}