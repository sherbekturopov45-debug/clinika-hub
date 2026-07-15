<template>
  <span class="lang-t" :class="{ 'exit': phase === 'exit', 'enter': phase === 'enter' }">
    <slot />
  </span>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useLang } from '../composables/useLang'

const { isAnimating } = useLang()
const phase = ref('')
const HALF = 220 // ms — exit va enter yarmi

watch(isAnimating, (val) => {
  if (val) {
    // 1. Matn tepaga chiqib yo'qoladi
    phase.value = 'exit'
    setTimeout(() => {
      // 2. Pastdan kiradi
      phase.value = 'enter'
      setTimeout(() => {
        phase.value = ''
      }, HALF)
    }, HALF)
  }
})
</script>

<style scoped>
.lang-t {
  display: inline-block;
  transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1),
              opacity  0.18s ease;
  will-change: transform, opacity;
}

/* Matn tepaga chiqib yo'qoladi */
.lang-t.exit {
  transform: translateY(-8px);
  opacity: 0;
}

/* Pastdan kiradi (darhol reset qilinadi, keyin smooth kiradi) */
.lang-t.enter {
  transform: translateY(8px);
  opacity: 0;
  transition: none; /* enter boshlanishida transition o'chiriladi */
}

/* enter klassi qo'shilgandan bir tick keyin smooth kiradi */
.lang-t.enter {
  animation: slideUp 0.22s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

@keyframes slideUp {
  from {
    transform: translateY(8px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
</style>