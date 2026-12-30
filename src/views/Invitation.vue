<!-- What guests see when they open the link of an invitation -->
<template>
  <div class="bg-gray-50 min-h-[80vh]">
    <div v-if="!party" class="flex justify-center items-center px-4 py-12 min-h-[70vh]">
      <p v-if="loading" class="text-gray-700" role="status">Abriendo tu invitación...</p>
      <div v-else class="p-8 w-full max-w-md text-center bg-white rounded-2xl border border-gray-200 shadow-sm">
        <TpMark class="mx-auto mb-4 h-14 text-black" />
        <h1 class="text-2xl font-extrabold text-gray-900">{{ missing ? 'No encontramos esta invitación' : 'No pudimos abrir la invitación' }}</h1>
        <p class="mt-3 text-gray-700">{{ missing ? 'Revisa que el enlace esté completo o pídeselo de nuevo a quien te invitó.' : 'Revisa tu conexión e intenta de nuevo.' }}</p>
        <button v-if="!missing" type="button" class="mt-6 w-full btn-primary" @click="load">Intentar de nuevo</button>
      </div>
    </div>

    <template v-else>
      <section class="overflow-hidden relative text-white bg-black">
        <HeroBackground />
        <div class="relative px-4 pt-44 pb-10 mx-auto max-w-5xl sm:px-8 sm:py-32">
          <p class="text-xl font-bold sm:text-2xl text-glow">{{ party.invites }}</p>
          <h1 class="mt-1 max-w-3xl text-4xl font-extrabold tracking-tight leading-tight break-words sm:text-6xl">{{ party.title }}</h1>
          <p v-if="party.cancelled" class="inline-block px-4 py-2 mt-5 text-lg font-bold text-red-900 bg-red-100 rounded-lg">Este evento se canceló</p>
          <p v-else class="mt-4 text-lg font-semibold sm:text-xl">{{ countdown }}</p>
        </div>
      </section>

      <div class="px-4 py-8 mx-auto max-w-5xl sm:px-8">
        <div class="grid gap-4 md:grid-cols-2">
          <section class="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm sm:p-6">
            <h2 class="font-semibold text-gray-700">Cuándo</h2>
            <p class="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 first-letter:uppercase" :class="party.cancelled && 'line-through'">{{ day }}</p>
            <p class="mt-1 text-lg text-gray-800">{{ formatTimeAmPm(party.starts_at) }} a {{ formatTimeAmPm(party.ends_at) }}</p>
          </section>

          <section class="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm sm:p-6">
            <h2 class="font-semibold text-gray-700">Dónde</h2>
            <p class="mt-1 text-2xl font-extrabold tracking-tight text-gray-900">{{ party.venue.name }}</p>
            <p class="mt-1 text-lg text-gray-800">{{ party.venue.address }}</p>
            <a v-if="!party.cancelled" :href="MAPS_URL" target="_blank" rel="noopener" class="mt-4 w-full sm:w-auto btn-primary">
              <i class="fa-solid fa-location-dot" aria-hidden="true"></i>Cómo llegar
            </a>
          </section>
        </div>

        <section class="flex flex-col gap-4 p-5 mt-4 rounded-2xl sm:flex-row sm:justify-between sm:items-center sm:p-6 bg-sand">
          <div>
            <h2 class="text-xl font-extrabold tracking-tight text-gray-900">Conoce el lugar</h2>
            <p v-if="party.rating" class="mt-1 text-gray-800">
              <i class="fa-solid fa-star mr-1.5 text-accent-600" aria-hidden="true"></i>
              <strong>{{ party.rating.average }} de 5</strong>, {{ plural(party.rating.count, 'reseña', 'reseñas') }} de clientes
            </p>
            <p v-else class="mt-1 text-gray-800">Alberca climatizada, área techada y asador en Zapopan.</p>
          </div>
          <div class="flex flex-col gap-3 sm:flex-row">
            <router-link to="/fotos" class="btn-secondary">Ver fotos</router-link>
            <router-link to="/precios" class="btn-secondary">Quiero mi fiesta aquí</router-link>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import HeroBackground from '@/components/HeroBackground.vue'
import TpMark from '@/components/TpMark.vue'
import api from '@/services/api'
import { formatTimeAmPm } from '@/stores/venueConfig'
import { countdownText, eventDay } from '@/utils/bookings'
import { MAPS_URL } from '@/utils/contact'
import { plural } from '@/utils/text'

const route = useRoute()
const party = ref(null)
const loading = ref(true)
const missing = ref(false)

const event = computed(() => ({ start_datetime: party.value.date, end_datetime: party.value.ends || party.value.date }))
const day = computed(() => eventDay(event.value, 'numeric'))
const countdown = computed(() => countdownText(event.value) || 'Esta fiesta ya pasó')

async function load() {
  loading.value = true
  try {
    party.value = (await api.get(`/api/bookings/invitations/${encodeURIComponent(route.params.token)}/`)).data
    document.title = `${party.value.title} - Terraza Pineda`
  } catch (e) {
    missing.value = e.response?.status === 404
  } finally {
    loading.value = false
  }
}
onMounted(load)
</script>
