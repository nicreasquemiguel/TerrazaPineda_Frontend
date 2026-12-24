<!-- The schedule: one week day by day, or the next events in a row -->
<template>
  <section class="bg-white rounded-xl border border-gray-200" aria-labelledby="agenda-title">
    <div class="flex flex-wrap gap-3 justify-between items-center p-4 border-b border-gray-200 sm:px-5">
      <div>
        <h2 id="agenda-title" class="text-lg font-bold text-gray-900">Agenda</h2>
        <p class="text-sm text-gray-600" aria-live="polite">{{ view === 'week' ? weekLabel : 'Los próximos eventos' }}</p>
      </div>
      <div class="flex flex-wrap gap-2 items-center">
        <div v-if="view === 'week'" class="flex items-center">
          <button type="button" class="nav-button" aria-label="Semana anterior" @click="moveWeek(-7)"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
          <button type="button" class="px-3 font-semibold nav-button" :disabled="monday === thisMonday" @click="monday = thisMonday">Hoy</button>
          <button type="button" class="nav-button" aria-label="Semana siguiente" @click="moveWeek(7)"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
        </div>
        <div class="flex p-1 bg-gray-100 rounded-lg">
          <button
            v-for="option in VIEWS"
            :key="option.value"
            type="button"
            class="px-3 text-sm font-semibold rounded-md min-h-[36px]"
            :class="view === option.value ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-700 hover:text-gray-900'"
            :aria-pressed="view === option.value"
            @click="view = option.value"
          >{{ option.label }}</button>
        </div>
      </div>
    </div>

    <p v-if="loading && !bookings" class="py-10 text-center text-gray-600">Cargando agenda…</p>
    <div v-else-if="error" class="py-8 text-center" role="alert">
      <p class="mb-3 text-gray-800">No pudimos cargar la agenda.</p>
      <button type="button" class="btn-secondary" @click="refresh">Reintentar</button>
    </div>

    <!-- Week: a list on phones, seven columns on wide screens -->
    <ol v-else-if="view === 'week'" class="divide-y divide-gray-200 xl:grid xl:grid-cols-7 xl:divide-y-0 xl:divide-x" :class="loading ? 'opacity-50' : ''">
      <li v-for="day in weekDays" :key="day.date" class="flex gap-3 p-3 min-w-0 xl:block xl:min-h-[11rem]" :class="day.isToday ? 'bg-primary-50' : ''">
        <div class="flex flex-col items-center pt-1 w-12 shrink-0 xl:flex-row xl:gap-2 xl:mb-2 xl:w-auto">
          <span class="text-sm text-gray-600">{{ day.weekday }}</span>
          <span class="text-xl font-bold" :class="day.isToday ? 'text-primary-700' : 'text-gray-900'">{{ day.number }}</span>
          <span v-if="day.isToday" class="text-xs font-semibold text-primary-700">Hoy</span>
        </div>
        <div class="flex-1 space-y-2 min-w-0">
          <router-link
            v-for="b in day.bookings"
            :key="b.id"
            :to="`/detalle-reserva/${b.id}`"
            class="block p-2.5 bg-white rounded-lg border border-gray-300 hover:border-primary-600"
          >
            <span class="block font-semibold text-gray-900 break-words">{{ bookingLabel(b) }}</span>
            <span class="block text-sm text-gray-600">{{ hours(b) }}</span>
            <span class="block text-sm text-gray-600">{{ b.package_name }}</span>
            <span class="flex flex-wrap gap-1.5 items-center mt-1.5">
              <span class="px-2 py-0.5 text-xs font-semibold rounded-full" :class="statusBadge(b.status)">{{ statusLabel(b.status) }}</span>
              <span v-if="due(b)" class="text-sm font-semibold text-gray-900">Debe {{ formatMoney(due(b)) }}</span>
            </span>
          </router-link>
          <router-link
            v-if="!day.bookings.length && !day.isPast"
            :to="`/reservas/nueva?fecha=${day.date}`"
            class="flex gap-2 items-center px-1 text-sm text-gray-600 min-h-[44px] hover:text-primary-700"
            :aria-label="`Libre. Reservar el ${day.weekday} ${day.number}`"
          >Libre <span class="font-semibold underline text-primary-700">Reservar</span></router-link>
          <span v-else-if="!day.bookings.length" class="flex items-center px-1 text-sm text-gray-600 min-h-[44px]">Sin evento</span>
        </div>
      </li>
    </ol>

    <p v-else-if="!upcoming.length" class="py-10 text-center text-gray-700">No hay eventos próximos.</p>
    <ol v-else class="divide-y divide-gray-200" :class="loading ? 'opacity-50' : ''">
      <li v-for="b in upcoming" :key="b.id">
        <router-link :to="`/detalle-reserva/${b.id}`" class="flex flex-wrap gap-x-4 gap-y-1 items-center px-4 py-3 sm:px-5 hover:bg-gray-50">
          <span class="w-full sm:w-44">
            <span class="block font-semibold text-gray-900 first-letter:uppercase">{{ longDate(b) }}</span>
            <span class="block text-sm text-gray-600">{{ distance(b) }}</span>
          </span>
          <span class="flex-1 min-w-0 basis-40">
            <span class="block font-semibold text-gray-900 truncate">{{ bookingLabel(b) }}</span>
            <span class="block text-sm text-gray-600">{{ b.package_name }} · {{ hours(b) }}</span>
          </span>
          <span v-if="due(b)" class="font-semibold text-gray-900">Debe {{ formatMoney(due(b)) }}</span>
          <span class="px-2 py-0.5 text-xs font-semibold rounded-full" :class="statusBadge(b.status)">{{ statusLabel(b.status) }}</span>
        </router-link>
      </li>
    </ol>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import api from '@/services/api'
import { addDays, parseDay, toDateString } from '@/utils/dates'
import { amountDue as due, bookingLabel, statusBadge, statusLabel } from '@/utils/bookings'
import { formatMoney } from '@/utils/money'

const VIEWS = [{ value: 'week', label: 'Semana' }, { value: 'upcoming', label: 'Próximos' }]
const UPCOMING_COUNT = 10

const today = toDateString(new Date())
const mondayOf = (day) => addDays(day, -((parseDay(day).getDay() + 6) % 7))
const thisMonday = mondayOf(today)

const view = ref('week')
const monday = ref(thisMonday)
const bookings = ref(null)
const loading = ref(false)
const error = ref(false)

const range = computed(() => (view.value === 'week' ? [monday.value, addDays(monday.value, 6)] : [today, null]))

let lastRequest = 0
async function refresh() {
  const request = ++lastRequest
  const [from, to] = range.value
  loading.value = true
  error.value = false
  try {
    const { data } = await api.get('/api/bookings/bookings/', {
      params: {
        start_from: `${from}T00:00:00`,
        start_to: to ? `${to}T23:59:59` : undefined,
        ordering: 'start_datetime',
        page_size: 50,
      },
    })
    if (request !== lastRequest) return // the week changed meanwhile
    bookings.value = (data.results ?? data).filter(b => !['cancelado', 'rechazado'].includes(b.status))
  } catch {
    if (request === lastRequest) error.value = true
  } finally {
    if (request === lastRequest) loading.value = false
  }
}
watch(range, () => {
  bookings.value = null
  refresh()
}, { immediate: true })
defineExpose({ refresh })

const moveWeek = (days) => { monday.value = addDays(monday.value, days) }

// The backend sends "2027-01-16T10:00:00-06:00", already in the venue's time
const dayOf = (b) => b.start_datetime.slice(0, 10)
const hours = (b) => `${b.start_datetime.slice(11, 16)} a ${b.end_datetime.slice(11, 16)}`

const format = (day, options) => parseDay(day).toLocaleDateString('es-MX', options)
const weekLabel = computed(() => {
  const end = addDays(monday.value, 6)
  return `Del ${format(monday.value, { day: 'numeric', month: 'long' })} al ${format(end, { day: 'numeric', month: 'long', year: 'numeric' })}`
})
const weekDays = computed(() => Array.from({ length: 7 }, (_, i) => {
  const date = addDays(monday.value, i)
  return {
    date,
    weekday: format(date, { weekday: 'short' }).replace('.', ''),
    number: parseDay(date).getDate(),
    isToday: date === today,
    isPast: date < today,
    bookings: (bookings.value || []).filter(b => dayOf(b) === date),
  }
}))

const upcoming = computed(() => (bookings.value || []).slice(0, UPCOMING_COUNT))
const longDate = (b) => format(dayOf(b), { weekday: 'short', day: 'numeric', month: 'long' })
function distance(b) {
  const days = Math.round((parseDay(dayOf(b)) - parseDay(today)) / 86400000)
  return days === 0 ? 'Hoy' : days === 1 ? 'Mañana' : `En ${days} días`
}
</script>

<style scoped>
.nav-button {
  @apply flex justify-center items-center min-w-[44px] h-11 text-gray-800 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent;
}
</style>
