import { createRouter, createWebHistory } from "vue-router";

import Home from "../views/Home.vue";
import About from "../views/About.vue";
import Yangiliklar from "../views/Yangiliklar.vue";
import Doctors from "../views/Doctors.vue";
import SignIn from "../views/SignIn.vue";
import SignUp from "../views/SignUp.vue";
import Doctor from "../views/Doctor.vue";
import AdminView from "../views/AdminView.vue";
import ClinicDetail from "../views/ClinicDetail.vue";
import BookingForm from "../views/BookingForm.vue";
import AppointmentStatus from "../views/AppointmentStatus.vue";

const routes = [
  { path: "/", component: Home },
  { path: "/about", component: About },
  { path: "/yangiliklar", component: Yangiliklar },
  { path: "/doctors", component: Doctors },
  { path: "/signin", component: SignIn },
  { path: "/signup", component: SignUp },
  
  // Shifokorning o'z shaxsiy profili (Sign In dan keyin kiradigan joyi)
  { path: "/doctor", component: Doctor },
  
  // Tugma bosilganda boshqa shifokorlarning ma'lumotini ko'rsatadigan sahifa
  // Oldingi yozgan Doctor.vue komponentimiz ichida id ni tekshirish mantig'i borligi sababli, 
  // bu yerga ham Doctor komponentining o'zini ulaymiz.
  { path: "/doctor/:id", component: Doctor },
  
  { path: "/admin", component: AdminView },
  { path: "/booking", name: 'BookingForm', component: BookingForm },
  { path: "/appointment-status/:id", name: 'AppointmentStatus', component: AppointmentStatus },
  { path: "/clinic/:id", component: ClinicDetail }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Ruxsatsiz to'g'ridan-to'g'ri URL orqali /admin va /doctor sahifalariga kirishni bloklaydi.
// Foydalanuvchi login qilmagan yoki roli mos kelmasa — bosh sahifaga qaytariladi.
router.beforeEach((to, from, next) => {
  const needsAdmin = to.path.startsWith("/admin");
  // Faqat shifokorning O'Z shaxsiy profili ("/doctor", id siz) himoyalanadi.
  // "/doctor/:id" — istalgan tashrifchi ko'ra oladigan ochiq (public) sahifa.
  const needsDoctor = to.path === "/doctor";

  if (!needsAdmin && !needsDoctor) {
    next();
    return;
  }

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  if (needsAdmin && user?.role === "admin") {
    next();
  } else if (needsDoctor && (user?.role === "doctor" || user?.role === "admin")) {
    next();
  } else {
    next("/signin");
  }
});

export default router;