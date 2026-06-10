<template>
  <div class="about">
    <h1>Klinika Tizimi Haqida</h1>

    <p>
      Ushbu klinika boshqaruv tizimi bemorlar, shifokorlar,
      qabul va tibbiy yozuvlarni bitta tizimda boshqarishga yordam beradi.
    </p>

    <div class="info">
      <div class="card">
        <h3>Maqsadimiz</h3>
        <p>Zamonaviy tibbiyot boshqaruv tizimini yaratish</p>
      </div>

      <div class="card">
        <h3>Vazifamiz</h3>
        <p>Klinika jarayonlarini to‘liq raqamlashtirish</p>
      </div>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
.about {
  padding: 100px;
  text-align: center;
}

p {
  max-width: 600px;
  margin: 20px auto;
  color: #555;
}

.info {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 40px;
}

.card {
  width: 250px;
  padding: 20px;
  background: #f3f4f6;
  border-radius: 12px;
}
</style>