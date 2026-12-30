<template>
  <div class="min-h-screen">
    <!-- Hero Section -->
    <section class="relative overflow-hidden bg-black min-h-[40vh] flex items-end">
      <HeroBackground />
      <div class="relative px-4 pt-28 pb-10 mx-auto w-full max-w-7xl sm:px-8">
        <h1 class="mb-4 text-5xl font-extrabold tracking-tight text-white leading-[1.05] sm:text-6xl lg:text-7xl">Precios y Paquetes</h1>
        <p class="max-w-xl text-lg text-white/90">
          Paquetes hechos para cualquier ocasión. Contáctanos si tienes alguna duda.
        </p>
      </div>
    </section>

    <!-- Carousel Section -->
    <section class="py-10 bg-white">
      <div class="px-4 mx-auto max-w-7xl sm:px-8">
        <PhotoCarousel :photos="photos" image-class="h-64 sm:h-80 lg:h-[30rem]" />
      </div>
    </section>

    <!-- Packages Section -->
    <section class="py-12 bg-white">
      <div class="px-4 mx-auto max-w-7xl sm:px-8">
        <h2 class="mb-2 text-3xl font-extrabold tracking-tight text-gray-900 md:text-5xl">Paquetes</h2>
        <p class="mb-6 text-gray-700">Todos con horario de {{ horario }}</p>
        <div class="flex gap-4 items-center p-4 mb-8 text-white rounded-2xl sm:p-6 bg-accent-600">
          <Icon icon="mdi:sale-outline" class="w-9 h-9 shrink-0" aria-hidden="true" />
          <div>
            <p class="text-xl font-extrabold tracking-tight sm:text-2xl">{{ WEEKDAY_PROMO.title }}</p>
            <p>{{ WEEKDAY_PROMO.note }}</p>
            <a :href="WEEKDAY_PROMO.askUrl" target="_blank" rel="noopener" class="inline-flex gap-2 items-center mt-1.5 font-semibold underline min-h-[44px] underline-offset-4 hover:no-underline">
              <Icon icon="mdi:whatsapp" class="w-5 h-5 shrink-0" aria-hidden="true" />
              {{ WEEKDAY_PROMO.ask }}
            </a>
          </div>
        </div>
        <p v-if="paquetesLoading" class="text-gray-600">Cargando paquetes...</p>
        <p v-else-if="paquetesError" class="text-red-700" role="alert">No pudimos cargar los paquetes. Recarga la página o escríbenos por WhatsApp.</p>
        <p v-else-if="!paquetes.length" class="text-gray-600">No hay paquetes disponibles.</p>
        <template v-else>
          <div class="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
            <div v-for="paquete in paquetes" :key="paquete.id" class="p-4 rounded-2xl sm:p-6 bg-sand">
              <h3 class="font-semibold text-gray-900 sm:text-lg">{{ paquete.title }}</h3>
              <div class="my-1 text-3xl font-extrabold tracking-tight sm:text-4xl text-accent-600">{{ formatMoney(paquete.price) }}</div>
              <div class="text-gray-700">{{ paquete.n_people }} personas</div>
            </div>
          </div>
          <div class="flex flex-col gap-3 mt-8 sm:flex-row">
            <router-link to="/reservar" class="px-8 text-lg btn-primary min-h-[52px]">Elegir fecha y paquete</router-link>
            <ShareButton page="/precios" class="px-8 text-lg min-h-[52px]">Compartir precios</ShareButton>
          </div>
        </template>
      </div>
    </section>

    <!-- Included Section -->
    <section class="py-14 bg-sand">
      <div class="px-4 mx-auto max-w-7xl sm:px-8">
        <h2 class="mb-2 text-3xl font-extrabold tracking-tight text-gray-900 md:text-5xl">¿Qué incluyen?</h2>
        <p class="mb-8 text-gray-700">Todo lo que necesitas para tu evento en un solo lugar</p>
        <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="(cat, i) in included"
            :key="i"
          >
            <h3 class="flex gap-2 items-center mb-3 text-xl font-bold text-gray-900">
              <Icon :icon="cat.icon" class="w-6 h-6 text-accent-600" aria-hidden="true" />
              {{ cat.title }}
            </h3>
            <!-- items -->
            <ul class="flex flex-col gap-2.5">
              <li v-for="(item, j) in cat.items" :key="j" class="flex items-center gap-2.5 text-gray-700">
                <Icon :icon="item.icon" class="w-5 h-5 shrink-0 text-gray-500" aria-hidden="true" />
                <span>{{ item.label }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- Extras Section -->
    <section class="py-12 bg-white">
      <div class="px-4 mx-auto max-w-7xl sm:px-8">
        <h2 class="mb-4 text-3xl font-extrabold tracking-tight text-gray-900 md:text-5xl">Extras</h2>
        <p v-if="extrasLoading" class="text-gray-600">Cargando extras...</p>
        <p v-else-if="extrasError" class="text-red-700" role="alert">No pudimos cargar los extras. Recarga la página o escríbenos por WhatsApp.</p>
        <p v-else-if="!extras.length" class="text-gray-600">No hay extras disponibles.</p>
        <ul v-else class="max-w-2xl divide-y divide-gray-200">
          <li v-for="extra in extras" :key="extra.id" class="flex gap-4 items-center py-4">
            <Icon :icon="extra.icon" class="w-6 h-6 shrink-0 text-accent-600" aria-hidden="true" />
            <div class="flex-1">
              <h3 class="text-lg font-semibold text-gray-900">{{ extra.title }}</h3>
              <p v-if="extra.description" class="text-gray-600">{{ extra.description }}</p>
            </div>
            <div class="text-xl font-bold text-accent-600">{{ formatMoney(extra.price) }}</div>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<script setup>
import { Icon } from '@iconify/vue'
import { ref, computed, onMounted } from 'vue'
import api from '@/services/api'
import HeroBackground from '@/components/HeroBackground.vue'
import ShareButton from '@/components/ShareButton.vue'
import PhotoCarousel from '@/components/PhotoCarousel.vue'
import { terrazaPhotos } from '@/assets/terraza/photos'
import { useVenueConfigStore, formatTimeAmPm } from '@/stores/venueConfig'
import { formatMoney } from '@/utils/money'
import { WEEKDAY_PROMO } from '@/data/promotions'

const { atardecer, mesas, mesasadornos, albercaflores } = terrazaPhotos
const photos = [atardecer, mesas, mesasadornos, albercaflores]

const venueConfigStore = useVenueConfigStore()
venueConfigStore.fetchConfig()
const horario = computed(() => `${formatTimeAmPm(venueConfigStore.openTime)} a ${formatTimeAmPm(venueConfigStore.closeTime)}`)

const paquetes = ref([])
const paquetesLoading = ref(true)
const paquetesError = ref(null)

const normalizePackage = (pkg) => ({
  id: pkg.id,
  title: pkg.name || pkg.title,
  price: pkg.price,
  n_people: pkg.minPeople || pkg.n_people,
})

const normalizeExtra = (extra) => ({
  id: extra.id,
  title: extra.name || extra.title,
  price: extra.price,
  description: extra.description || '',
  icon: extra.icon || 'mdi:plus-circle-outline',
})

async function fetchPackagesAndExtras() {
  paquetesLoading.value = true
  extrasLoading.value = true
  paquetesError.value = null
  extrasError.value = null

  try {
    const res = await api.get('/api/bookings/packages/?limit=100')
    const pkgs = Array.isArray(res.data) ? res.data : (Array.isArray(res.data.results) ? res.data.results : [])
    paquetes.value = pkgs.map(normalizePackage)
  } catch (err) {
    paquetesError.value = err
    paquetes.value = []
  }

  try {
    const res = await api.get('/api/bookings/extras/?limit=100')
    const exs = Array.isArray(res.data) ? res.data : (Array.isArray(res.data.results) ? res.data.results : [])
    extras.value = exs.map(normalizeExtra)
  } catch (err) {
    extrasError.value = err
    extras.value = []
  }

  paquetesLoading.value = false
  extrasLoading.value = false
}

onMounted(() => {
  fetchPackagesAndExtras()
})

const included = computed(() => [
  {
    title: 'Mobiliario',
    icon: 'mdi:table-furniture',
    items: [
      { label: 'Mesas', icon: 'mdi:table-chair' },
      { label: 'Sillas', icon: 'mdi:chair-rolling' },
      { label: 'Mantelería', icon: 'mdi:table' },
    ]
  },
  {
    title: 'Horario',
    icon: 'mdi:clock-time-four-outline',
    items: [
      { label: horario.value, icon: 'mdi:clock-outline' },
      { label: 'Sin límite dentro del horario', icon: 'mdi:clock-check-outline' },
      { label: 'Horas extras disponibles', icon: 'mdi:clock-plus-outline' },
    ]
  },
  {
    title: 'Alberca',
    icon: 'mdi:pool',
    items: [
      { label: 'Climatizada', icon: 'mdi:fire' },
      { label: '1.20 mts de profundidad', icon: 'mdi:waves' },
      { label: 'Bancas alrededor', icon: 'mdi:bench' },
    ]
  },
  {
    title: 'Otras amenidades',
    icon: 'mdi:star-circle-outline',
    items: [
      { label: 'Futbolito', icon: 'mdi:soccer' },
      { label: 'Wifi', icon: 'mdi:wifi' },
      { label: 'Piñatero', icon: 'mdi:party-popper' },
      { label: 'Asador', icon: 'mdi:grill' },
      { label: 'Hielera', icon: 'mdi:snowflake' },
      { label: 'Refrigerador', icon: 'mdi:fridge-outline' },
      { label: 'Plancha de gas para calentar', icon: 'mdi:gas-burner' },
      { label: 'Baños', icon: 'mdi:toilet' },
    ]
  },
])

const extras = ref([])
const extrasLoading = ref(true)
const extrasError = ref(null)
</script> 