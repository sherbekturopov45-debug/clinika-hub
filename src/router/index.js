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
  { path: "/clinic/:id", component: ClinicDetail }
];

export default createRouter({
  history: createWebHistory(),
  routes,
});