import { createRouter, createWebHistory } from 'vue-router'

import Home from '../views/Home.vue'
import Doctors from '../views/Doctors.vue'
import About from '../views/About.vue'
import Contact from '../views/Contact.vue'
import SignIn from '../views/SignIn.vue'
import SignUp from '../views/SignUp.vue'
import AdminView from '../views/AdminView.vue'
import Doctor from '../views/Doctor.vue'
import Yangiliklar from '../views/Yangiliklar.vue'

const router = createRouter({
  history: createWebHistory(),

  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },

    {
      path: '/doctors',
      name: 'doctors',
      component: Doctors
    },

    {
      path: '/about',
      name: 'about',
      component: About
    },

    {
      path: '/contact',
      name: 'contact',
      component: Contact
    },

    {
      path: '/signin',
      name: 'signin',
      component: SignIn
    },

    {
      path: '/signup',
      name: 'signup',
      component: SignUp
    },

    {
      path: '/admin',
      name: 'admin',
      component: AdminView
    },

    {
      path: '/doctor',
      name: 'doctor',
      component: Doctor
    },

    {
      path: '/yangiliklar',
      name: 'yangiliklar',
      component: Yangiliklar
    }
  ]
})

export default router