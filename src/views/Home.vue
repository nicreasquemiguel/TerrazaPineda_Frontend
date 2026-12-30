<template>
  <div class="min-h-screen bg-white">
    <!-- Hero: fills the first screen, together with the client's next event -->
    <div class="flex flex-col min-h-[calc(100svh-4rem)]">
      <NextEvent />
      <section class="flex overflow-hidden relative flex-1 items-end bg-black sm:items-center">
        <HeroBackground />
        <div class="relative px-4 py-12 mx-auto w-full max-w-7xl sm:px-8 sm:py-20">
          <h1 class="mb-5 max-w-3xl text-5xl font-extrabold tracking-tight text-white leading-[1.05] sm:text-7xl lg:text-8xl">
            Tu fiesta con <span class="text-glow">alberca</span> en Zapopan
          </h1>
          <p class="mb-4 max-w-xl text-lg text-white/90 sm:text-xl">
            Terraza privada con alberca climatizada, mobiliario y asador. Para cumpleaños, albercadas y reuniones.
          </p>
          <router-link to="/precios" class="inline-flex gap-2 items-center mb-6 text-lg font-semibold text-white underline min-h-[44px] decoration-glow decoration-2 underline-offset-4 hover:text-glow">
            {{ fromPrice ? `Desde ${formatMoney(fromPrice)}, hasta ${maxPeople} personas` : 'Ver paquetes y precios' }}
            <span aria-hidden="true">→</span>
          </router-link>
          <div class="flex flex-col gap-3 max-w-xs sm:flex-row sm:max-w-none">
            <router-link v-if="isStaff" to="/dashboard" class="px-8 text-lg btn-primary min-h-[52px]">
              <Icon icon="mdi:view-dashboard-outline" class="w-6 h-6" aria-hidden="true" />
              Ir al dashboard
            </router-link>
            <router-link to="/reservar" class="px-8 text-lg min-h-[52px]" :class="isStaff ? 'text-white border-white/70 btn hover:bg-white/15' : 'btn-primary'">Reservar ahora</router-link>
            <a :href="WHATSAPP_URL" target="_blank" rel="noopener" class="px-8 text-lg text-white border-white/70 btn min-h-[52px] hover:bg-white/15">
              <Icon icon="mdi:whatsapp" class="w-6 h-6" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>

    <!-- Photos -->
    <section class="py-14 sm:py-20">
      <div class="px-4 mx-auto max-w-7xl sm:px-8">
        <div class="flex flex-wrap gap-x-6 justify-between items-end mb-5">
          <h2 class="text-3xl font-extrabold tracking-tight text-gray-900 md:text-5xl">Así es la terraza</h2>
          <router-link to="/fotos" class="inline-flex gap-1 items-center font-semibold underline min-h-[44px] text-primary-600 hover:text-primary-800">
            Ver todas las fotos <span aria-hidden="true">→</span>
          </router-link>
        </div>
        <div class="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          <img :src="mainPhoto.src" :alt="mainPhoto.alt" loading="lazy" decoding="async" class="object-cover col-span-2 w-full h-full rounded-2xl aspect-[4/3] lg:row-span-2 lg:aspect-square" />
          <img v-for="photo in smallPhotos" :key="photo.src" :src="photo.thumb" :alt="photo.alt" loading="lazy" decoding="async" class="object-cover w-full rounded-2xl aspect-square" />
        </div>
      </div>
    </section>

    <!-- What's included + price -->
    <section class="py-14 sm:py-20 bg-sand">
      <div class="grid gap-10 px-4 mx-auto max-w-7xl sm:px-8 lg:grid-cols-3 lg:gap-16">
        <div class="lg:col-span-2">
          <h2 class="mb-6 text-3xl font-extrabold tracking-tight text-gray-900 md:text-5xl">Todo esto va incluido</h2>
          <ul class="grid grid-cols-2 gap-x-6 gap-y-4 text-gray-900 sm:text-lg">
            <li v-for="item in included" :key="item.label" class="flex gap-3 items-center">
              <Icon :icon="item.icon" class="w-6 h-6 shrink-0 text-accent-600" aria-hidden="true" />
              {{ item.label }}
            </li>
          </ul>
          <p class="mt-6 max-w-xl text-gray-700">También puedes pedir servicios adicionales como DJ, fotografía y catering.</p>
        </div>
        <div class="overflow-hidden relative isolate p-6 text-white rounded-2xl sm:p-8 bg-accent-600">
          <TpMark class="absolute -right-12 top-5 h-80 -z-10 text-accent-700/50" />
          <template v-if="fromPrice">
            <p class="text-lg">Paquetes desde</p>
            <p class="mb-3 text-5xl font-extrabold tracking-tight">{{ formatMoney(fromPrice) }}</p>
            <p>De {{ minPeople }} a {{ maxPeople }} personas</p>
          </template>
          <p v-else class="mb-3 text-3xl font-extrabold tracking-tight">Paquetes para cada tamaño de fiesta</p>
          <p>De {{ horario }}</p>
          <div class="pt-4 mt-4 mb-6 border-t border-white/40">
            <p class="text-lg font-bold text-balance">{{ WEEKDAY_PROMO.title }}</p>
            <p>{{ WEEKDAY_PROMO.note }}</p>
            <a :href="WEEKDAY_PROMO.askUrl" target="_blank" rel="noopener" class="inline-flex gap-2 items-center mt-1.5 font-semibold underline min-h-[44px] underline-offset-4 hover:no-underline">
              <Icon icon="mdi:whatsapp" class="w-5 h-5 shrink-0" aria-hidden="true" />
              {{ WEEKDAY_PROMO.ask }}
            </a>
          </div>
          <router-link to="/precios" class="w-full bg-white btn text-accent-700 hover:bg-accent-50">Ver todos los precios</router-link>
        </div>
      </div>
    </section>

    <ComingSoon />

    <!-- How it works -->
    <section class="py-14 sm:py-20">
      <div class="px-4 mx-auto max-w-7xl sm:px-8">
        <h2 class="mb-8 text-3xl font-extrabold tracking-tight text-gray-900 md:text-5xl">Cómo reservar</h2>
        <ol class="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          <li v-for="(step, i) in bookingSteps" :key="step.title" class="flex gap-4 lg:flex-col lg:gap-2">
            <span class="w-9 text-5xl font-extrabold leading-none shrink-0 text-accent-600" aria-hidden="true">{{ i + 1 }}</span>
            <div>
              <h3 class="mb-1 text-xl font-bold text-gray-900">{{ step.title }}</h3>
              <p class="text-gray-700">{{ step.text }}</p>
            </div>
          </li>
        </ol>
        <div class="pt-6 mt-10 border-t border-gray-200">
          <h3 class="mb-2 text-lg font-bold text-gray-900">Antes de reservar, ten en cuenta</h3>
          <ul class="pl-5 space-y-1 max-w-3xl list-disc text-gray-700">
            <li>El horario es de {{ horario }}, por límite actual del Ayuntamiento.</li>
            <li>Una persona queda como responsable y entrega una credencial vigente.</li>
            <li>El lugar se entrega limpio, con la basura recogida.</li>
            <li>Los cambios de fecha se piden con al menos {{ dateChangeNoticeDays }} días de anticipación.</li>
          </ul>
          <router-link to="/reglamento" class="inline-flex gap-1 items-center mt-2 font-semibold underline min-h-[44px] text-primary-600 hover:text-primary-800">
            Ver reglamento, cambios y cancelaciones <span aria-hidden="true">→</span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Location -->
    <section class="py-14 sm:py-20 bg-sand">
      <div class="grid gap-8 px-4 mx-auto max-w-7xl sm:px-8 lg:grid-cols-3 lg:gap-16">
        <div>
          <h2 class="mb-4 text-3xl font-extrabold tracking-tight text-gray-900 md:text-5xl">¿Dónde estamos?</h2>
          <address class="text-lg not-italic text-gray-700">
            Privada Bugambilias 443,<br />
            Vicente Guerrero, 45134<br />
            Zapopan, Jal., México
            <a href="tel:+523334952066" class="flex gap-2 items-center mt-3 min-h-[44px] hover:underline">
              <Icon icon="mdi:phone-outline" class="w-5 h-5 text-accent-600" aria-hidden="true" /> 33 3495 2066
            </a>
            <a href="mailto:terrazapineda7@gmail.com" class="flex gap-2 items-center min-h-[44px] hover:underline">
              <Icon icon="mdi:email-outline" class="w-5 h-5 text-accent-600" aria-hidden="true" /> terrazapineda7@gmail.com
            </a>
          </address>
        </div>
        <div class="overflow-hidden rounded-2xl lg:col-span-2">
          <iframe
            title="Mapa de la ubicación de Terraza Pineda"
            src="https://www.google.com/maps?q=Terraza+Pineda,+Privada+Bugambilias+443,+Vicente+Guerrero,+45134+Zapopan,+Jal.,+Mexico&z=12&output=embed"
            class="block w-full border-0 h-[350px]"
            allowfullscreen=""
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import TpMark from '@/components/TpMark.vue'
import { ref, computed, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import api from '@/services/api'
import ComingSoon from '@/components/ComingSoon.vue'
import HeroBackground from '@/components/HeroBackground.vue'
import NextEvent from '@/components/NextEvent.vue'
import { terrazaPhotos } from '@/assets/terraza/photos'
import { useAuthStore } from '@/stores/auth'
import { useVenueConfigStore, formatTimeAmPm } from '@/stores/venueConfig'
import { formatMoney } from '@/utils/money'
import { WHATSAPP_URL } from '@/utils/contact'
import { WEEKDAY_PROMO } from '@/data/promotions'

const authStore = useAuthStore()
const isStaff = computed(() => !!authStore.user?.is_staff)

const venueConfigStore = useVenueConfigStore()
venueConfigStore.fetchConfig()
const dateChangeNoticeDays = computed(() => venueConfigStore.dateChangeNoticeDays)
const horario = computed(() => `${formatTimeAmPm(venueConfigStore.openTime)} a ${formatTimeAmPm(venueConfigStore.closeTime)}`)

const mainPhoto = terrazaPhotos.lluvia
const smallPhotos = [terrazaPhotos.atardecer, terrazaPhotos.mesas, terrazaPhotos.mesasadornos, terrazaPhotos.fiesta]

const packages = ref([])
const fromPrice = computed(() => packages.value.length ? Math.min(...packages.value.map(p => Number(p.price))) : null)
const minPeople = computed(() => Math.min(...packages.value.map(p => p.n_people)))
const maxPeople = computed(() => Math.max(...packages.value.map(p => p.n_people)))

onMounted(async () => {
  try {
    const { data } = await api.get('/api/bookings/packages/?limit=100')
    packages.value = Array.isArray(data) ? data : data.results || []
  } catch {
    // The page links to Precios without showing amounts
  }
})

const included = [
  { label: 'Alberca climatizada', icon: 'mdi:pool' },
  { label: 'Mesas y sillas', icon: 'mdi:table-chair' },
  { label: 'Mantelería', icon: 'mdi:table' },
  { label: 'Área techada', icon: 'mdi:home-roof' },
  { label: 'Asador', icon: 'mdi:grill' },
  { label: 'Hielera', icon: 'mdi:snowflake' },
  { label: 'Refrigerador', icon: 'mdi:fridge-outline' },
  { label: 'Plancha de gas', icon: 'mdi:gas-burner' },
  { label: 'Futbolito', icon: 'mdi:soccer' },
  { label: 'Piñatero', icon: 'mdi:party-popper' },
  { label: 'WiFi', icon: 'mdi:wifi' },
  { label: 'Baños', icon: 'mdi:toilet' },
]

const bookingSteps = computed(() => [
  { title: 'Elige fecha y paquete', text: 'Manda tu solicitud en línea y cuéntanos de tu evento.' },
  { title: 'Te confirmamos', text: 'Revisamos tu solicitud y te avisamos si fue aceptada.' },
  { title: `Aparta con ${formatMoney(venueConfigStore.minimumDeposit)}`, text: 'Paga en línea, por depósito o directamente en la terraza.' },
  { title: 'Liquida y celebra', text: 'Paga el resto antes de tu evento y recibe la terraza lista.' },
])
</script>
