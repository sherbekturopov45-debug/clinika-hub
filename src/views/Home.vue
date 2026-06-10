<template>
  <div class="home">

    <!-- HERO -->
    <section class="hero">
      <div class="hero-content">
        <h1>Zamonaviy Klinika Boshqaruv Tizimi</h1>

        <p>
          Bemorlar, shifokorlar, qabul va hisobotlarni
          bitta xavfsiz platformada boshqaring.
        </p>
      </div>

      <div class="hero-image">
        🏥
      </div>
    </section>

    <!-- STATISTIKA -->
    <div class="stats">
      <div class="card">
        <h2>5000+</h2>
        <p>Bemorlar</p>
      </div>

      <div class="card">
        <h2>120+</h2>
        <p>Shifokorlar</p>
      </div>

      <div class="card">
        <h2>24/7</h2>
        <p>Qo‘llab-quvvatlash</p>
      </div>
    </div>

  </div>
</template>

<script setup>
</script>

<style scoped>
.home {
  padding: 40px;
}

/* HERO */
.hero {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 80px;
  background: linear-gradient(135deg, #e0f2fe, #ffffff);
  border-radius: 20px;
}

.hero-content {
  max-width: 500px;
}

.hero-content h1 {
  font-size: 40px;
  color: #111;
}

.hero-content p {
  margin-top: 15px;
  color: #555;
}

/* HERO IMAGE */
.hero-image {
  font-size: 100px;
}

/* STATISTIKA */
.stats {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 50px;
}

.card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 5px 20px rgba(0,0,0,0.08);
  text-align: center;
  width: 150px;
}

.card h2 {
  color: #2563eb;
}
</style>