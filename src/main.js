import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import "leaflet/dist/leaflet.css";
import LangTransition from './components/LangTransition.vue'  // ← shu

const app = createApp(App)
app.use(router)
app.component('LangTransition', LangTransition)  // ← va shu
app.mount('#app')