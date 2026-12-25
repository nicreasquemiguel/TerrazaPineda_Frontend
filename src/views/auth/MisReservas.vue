<template>
  <div class="py-8 min-h-screen bg-gray-50 sm:py-10">
    <div class="px-4 mx-auto max-w-3xl sm:px-6">
      <div class="flex gap-4 justify-between items-center mb-6">
        <h1 class="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Mis reservas</h1>
        <router-link v-if="groups.length" to="/reservar" class="btn-secondary">Reservar</router-link>
      </div>

      <PushOptIn prompt class="mb-6" />

      <div v-if="isLoading" class="py-16 text-center" role="status">
        <div class="inline-block w-8 h-8 rounded-full border-b-2 animate-spin border-primary-600"></div>
        <p class="mt-2 text-gray-700">Cargando reservas...</p>
      </div>

      <div v-else-if="!bookings" class="p-6 text-center bg-white rounded-2xl border border-gray-200">
        <p class="mb-4 text-gray-900">No pudimos cargar tus reservas. Revisa tu conexión.</p>
        <button type="button" class="btn-primary" @click="refetch()">Intentar de nuevo</button>
      </div>

      <div v-else-if="!bookings.length" class="p-8 text-center bg-white rounded-2xl border border-gray-200">
        <p class="text-xl font-bold text-gray-900">Todavía no tienes reservas</p>
        <p class="mt-1 mb-5 text-gray-700">Elige tu fecha y tu paquete. Te confirmamos lo antes posible.</p>
        <router-link to="/reservar" class="btn-primary">Reservar mi fecha</router-link>
      </div>

      <section v-for="group in groups" :key="group.title" class="mb-8">
        <h2 class="mb-3 text-lg font-bold text-gray-900">{{ group.title }}</h2>
        <ul class="space-y-3">
          <li v-for="b in group.bookings" :key="b.id">
            <router-link
              :to="`/detalle-reserva/${b.id}`"
              class="flex gap-4 items-center p-5 bg-white rounded-2xl border border-gray-200 transition-colors hover:border-primary-600"
            >
              <div class="flex-1 min-w-0">
                <span :class="statusBadge(b.status)" class="inline-block px-3 py-1 mb-2 text-sm font-bold rounded-full">{{ statusLabel(b.status) }}</span>
                <h3 class="font-bold leading-snug text-gray-900 first-letter:uppercase" :class="group.ahead ? 'text-xl' : 'text-lg'">{{ eventDay(b, 'numeric') }}</h3>
                <p class="text-gray-700">{{ b.package_name }}, {{ formatMoney(b.total_price) }}</p>
                <p v-if="group.ahead" class="mt-2 font-semibold text-gray-900">{{ nextStep(b) }}</p>
              </div>
              <i class="fa-solid fa-chevron-right text-primary-600" aria-hidden="true"></i>
            </router-link>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import PushOptIn from '@/components/PushOptIn.vue'
import api from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { daysUntil, eventDay, isClosed, nextStep, statusBadge, statusLabel } from '@/utils/bookings'
import { formatMoney } from '@/utils/money'

const authStore = useAuthStore()

// They come sorted by date
const { data: bookings, isLoading, refetch } = useQuery({
  queryKey: ['my-bookings', computed(() => authStore.user?.id)],
  queryFn: async () => (await api.get('/api/bookings/bookings/?page_size=500')).data.results,
})

const isAhead = (b) => daysUntil(b) >= 0 && !isClosed(b) && b.status !== 'finalizado'

const groups = computed(() => {
  const all = bookings.value || []
  return [
    { title: 'Próximos', ahead: true, bookings: all.filter(isAhead) },
    { title: 'Anteriores y cancelados', bookings: all.filter(b => !isAhead(b)).reverse() },
  ].filter(g => g.bookings.length)
})
</script>
