<template>
  <div class="page">
    <h1>Our Services</h1>

    <div class="grid">
      <div class="card" v-for="i in 6" :key="i">
        <h3>Service {{ i }}</h3>
        <p>High quality medical service</p>
      </div>
    </div>
  </div>
</template>

<script setup></script>

<style scoped>
.page {
  padding: 100px;
  text-align: center;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-top: 40px;
}

.card {
  padding: 20px;
  background: #eef2ff;
  border-radius: 12px;
}
</style>