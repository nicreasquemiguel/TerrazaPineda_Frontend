<template>
  <router-link
    v-if="event"
    :to="`/detalle-reserva/${event.id}`"
    class="block text-white transition-colors bg-primary-700 hover:bg-primary-800 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
  >
    <span class="flex gap-3 items-center px-4 py-3 mx-auto max-w-7xl sm:px-8">
      <Icon icon="mdi:calendar-star" class="w-7 h-7 shrink-0 text-glow" aria-hidden="true" />
      <span class="flex-1 min-w-0">
        <strong class="block leading-snug">{{ title }}</strong>
        <span class="block text-sm text-white/90">{{ nextStep }}</span>
      </span>
      <span class="font-semibold underline shrink-0 underline-offset-4">Ver<span class="hidden sm:inline"> mi evento</span> <span aria-hidden="true">→</span></span>
    </span>
  </router-link>
</template>

<script setup>
// The client's next event, right under the navbar. Shows nothing to visitors, to staff,
// or when there is no event ahead.
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { Icon } from '@iconify/vue'
import api from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { amountDue } from '@/utils/bookings'
import { parseDay, toDateString } from '@/utils/dates'
import { formatMoney } from '@/utils/money'
import { plural } from '@/utils/text'

const authStore = useAuthStore()

const { data: event } = useQuery({
  queryKey: ['next-event', computed(() => authStore.user?.id)],
  enabled: computed(() => !!authStore.user && !authStore.user.is_staff),
  queryFn: async () => {
    const { data } = await api.get('/api/bookings/bookings/', { params: { end_from: new Date().toISOString() } })
    // They come sorted by date. A query can't answer undefined
    return data.results.find(b => !['cancelado', 'rechazado', 'finalizado'].includes(b.status)) || null
  },
})

const title = computed(() => {
  const day = parseDay(event.value.start_datetime.slice(0, 10))
  const date = day.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')
  if (event.value.status === 'solicitud') return `Recibimos tu solicitud para el ${date}`

  const daysLeft = Math.round((day - parseDay(toDateString(new Date()))) / 86400000)
  if (daysLeft <= 0) return '¡Tu evento es hoy!'
  if (daysLeft === 1) return `¡Tu evento es mañana, ${date}!`
  return `Faltan ${plural(daysLeft, 'día', 'días')} para tu evento del ${date}`
})

const nextStep = computed(() => {
  if (event.value.status === 'solicitud') return 'La estamos revisando. Te avisamos en cuanto la confirmemos.'
  if (event.value.status === 'aceptacion') return 'Falta tu anticipo para apartar la fecha.'
  const due = amountDue(event.value)
  return due ? `Te falta pagar ${formatMoney(due)}.` : 'Ya está todo pagado.'
})
</script>
