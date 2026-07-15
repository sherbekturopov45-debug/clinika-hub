<template>
  <Navbar />
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import Navbar from './components/Navbar.vue'
import { useTheme } from './composables/useTheme'

const { loadTheme } = useTheme()

onMounted(() => {
  loadTheme()
})
</script>

<style>
body {
  margin: 0;
  font-family: Arial, sans-serif;
}
</style>