<template>
  <div class="clinic-map" :class="{ dark: isDark }">
    <div ref="mapEl" class="clinic-map__canvas"></div>

    <div v-if="!clinics.length" class="clinic-map__empty">
      {{ t.home.branchNotFound }}
    </div>
  </div>
</template>

<script setup>
/*
  Foydalanish uchun avval leaflet kutubxonasini o'rnating:
    npm install leaflet

  Props:
    clinics: [{ id, name, address, phone, lat, lng, region }]

  Klinika obyektida lat/lng (number) maydonlari bo'lishi shart,
  aks holda marker chizilmaydi. Agar API'ngizda hozircha lat/lng
  bo'lmasa, MockAPI'dagi klinika yozuviga shu ikkita maydonni
  qo'shib qo'ying (masalan Toshkent markazi: lat: 41.2995, lng: 69.2401).
*/
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useTheme } from '../composables/useTheme'
import { useLang } from '../composables/useLang'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const props = defineProps({
  clinics: { type: Array, default: () => [] },
  // Markazlashtirish uchun boshlang'ich koordinata (default: Toshkent)
  center: { type: Array, default: () => [41.2995, 69.2401] },
  zoom: { type: Number, default: 6 }
})

const router = useRouter()
const { isDark } = useTheme()
const { t } = useLang()

const mapEl = ref(null)
let map = null
let markersLayer = null

// Brend ranglariga mos divIcon yasaymiz (default leaflet pin o'rniga)
function buildIcon() {
  return L.divIcon({
    className: 'clinic-map__pin-wrap',
    html: `<div class="clinic-map__pin"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -14]
  })
}

function renderMarkers() {
  if (!map) return
  markersLayer.clearLayers()

  const valid = props.clinics.filter(c => typeof c.lat === 'number' && typeof c.lng === 'number')

  valid.forEach(c => {
    const marker = L.marker([c.lat, c.lng], { icon: buildIcon() })

    const popupHtml = `
      <div class="clinic-map__popup">
        <strong>${escapeHtml(c.name)}</strong>
        <p>${escapeHtml(c.address || '')}</p>
        ${c.phone ? `<p class="clinic-map__popup-phone">${escapeHtml(c.phone)}</p>` : ''}
        <button class="clinic-map__popup-btn" data-clinic-id="${c.id}">
          ${t.value ? t.value.clinic.details : 'Batafsil'}
        </button>
      </div>
    `
    marker.bindPopup(popupHtml)
    marker.on('popupopen', () => {
      const btn = document.querySelector(`.clinic-map__popup-btn[data-clinic-id="${c.id}"]`)
      if (btn) {
        btn.addEventListener('click', () => router.push(`/clinic/${c.id}`))
      }
    })

    markersLayer.addLayer(marker)
  })

  if (valid.length) {
    const bounds = L.latLngBounds(valid.map(c => [c.lat, c.lng]))
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 })
  } else {
    map.setView(props.center, props.zoom)
  }
}

function escapeHtml(str) {
  const div = document.createElement('div')
  div.textContent = str
  return div.innerHTML
}

onMounted(async () => {
  await nextTick()
  map = L.map(mapEl.value, {
    zoomControl: true,
    scrollWheelZoom: false
  }).setView(props.center, props.zoom)

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(map)

  markersLayer = L.layerGroup().addTo(map)
  renderMarkers()
})

watch(() => props.clinics, () => renderMarkers(), { deep: true })

onBeforeUnmount(() => {
  if (map) {
    map.remove()
    map = null
  }
})
</script>

<style scoped>
.clinic-map {
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  border: 1px solid var(--border, rgba(0,0,0,0.08));
  box-shadow: 0 14px 34px rgba(0,0,0,0.08);
}

.clinic-map__canvas {
  width: 100%;
  height: 460px;
  background: #f5f5f7;
}

.clinic-map.dark .clinic-map__canvas {
  background: #1d1d1f;
  filter: brightness(0.92) contrast(1.05);
}

.clinic-map__empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,0.85);
  font-weight: 600;
  color: #6e6e73;
}

/* Custom marker pin */
:global(.clinic-map__pin-wrap) { background: transparent; border: none; }
:global(.clinic-map__pin) {
  width: 18px;
  height: 18px;
  border-radius: 50% 50% 50% 0;
  transform: rotate(-45deg);
  background: linear-gradient(135deg, #06c, #2997ff);
  box-shadow: 0 0 0 3px rgba(0,102,204,0.18), 0 4px 10px rgba(0,0,0,0.25);
}

/* Popup styling */
:global(.clinic-map__popup) {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif;
  min-width: 180px;
}
:global(.clinic-map__popup strong) {
  display: block;
  font-size: 14px;
  margin-bottom: 4px;
  color: #1d1d1f;
}
:global(.clinic-map__popup p) {
  margin: 2px 0;
  font-size: 12.5px;
  color: #6e6e73;
}
:global(.clinic-map__popup-phone) { color: #06c !important; font-weight: 500; }
:global(.clinic-map__popup-btn) {
  margin-top: 8px;
  width: 100%;
  padding: 7px 0;
  border: none;
  border-radius: 980px;
  background: #06c;
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
:global(.clinic-map__popup-btn:hover) { background: #2997ff; }

@media (max-width: 768px) {
  .clinic-map__canvas { height: 320px; }
}
</style>