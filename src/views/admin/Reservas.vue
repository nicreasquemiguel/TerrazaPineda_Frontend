<template>
  <AdminPage title="Reservas" subtitle="Tus eventos por mes o en lista.">
    <template #actions>
      <router-link to="/reservas/nueva" class="btn-primary"><i class="fa-solid fa-plus" aria-hidden="true"></i> Nueva reserva</router-link>
    </template>

    <div class="space-y-3">
      <div class="flex flex-wrap gap-3">
        <ToggleGroup v-model="view" label="Vista" :options="VIEWS" class="w-full sm:w-auto" />
        <input v-model.trim="search" type="search" aria-label="Buscar en todas las reservas" placeholder="Buscar nombre o nota" autocomplete="off" class="flex-1 px-3 min-w-[14rem] bg-white rounded-lg border border-gray-400 min-h-[48px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500" />
      </div>
      <!-- They also explain the colors of the calendar. On phones they slide sideways -->
      <div class="flex overflow-x-auto gap-2 px-4 pb-1 -mx-4 md:flex-wrap md:px-0 md:mx-0" role="group" aria-label="Filtrar por estado">
        <button
          v-for="s in ['', ...BOOKING_STATUSES]"
          :key="s"
          type="button"
          class="flex gap-2 items-center px-4 text-sm font-semibold whitespace-nowrap rounded-full border shrink-0 min-h-[44px]"
          :class="status === s ? 'text-white bg-primary-600 border-primary-600' : 'text-gray-700 bg-white border-gray-300 hover:border-primary-600'"
          :aria-pressed="status === s"
          @click="status = s"
        >
          <span v-if="s" class="w-3 h-3 rounded-full" :class="[statusDot(s), status === s ? 'ring-2 ring-white' : '']" aria-hidden="true"></span>
          {{ s ? statusLabel(s) : 'Todos' }}
        </button>
      </div>
    </div>

    <div v-if="error" class="p-6 text-center bg-white rounded-xl border border-gray-200" role="alert">
      <p class="mb-4 text-gray-800">{{ error }}</p>
      <button type="button" class="btn-secondary" @click="load()">Reintentar</button>
    </div>

    <section v-else-if="view === 'calendar'" :class="loading ? 'opacity-50' : ''" aria-label="Calendario">
      <div class="flex justify-between items-center mb-2">
        <button type="button" aria-label="Mes anterior" class="w-11 h-11 text-gray-700 bg-white rounded-full border border-gray-300 hover:border-primary-600" @click="moveMonth(-1)"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
        <h2 class="text-lg font-bold text-gray-900 first-letter:uppercase" aria-live="polite">{{ monthLabel }}</h2>
        <button type="button" aria-label="Mes siguiente" class="w-11 h-11 text-gray-700 bg-white rounded-full border border-gray-300 hover:border-primary-600" @click="moveMonth(1)"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
      </div>
      <!-- Edge to edge on phones, so that each day has room for a name -->
      <div class="-mx-4 md:mx-0">
        <div class="grid grid-cols-7" aria-hidden="true">
          <div v-for="d in ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']" :key="d" class="py-1.5 text-xs font-semibold text-center text-gray-600">{{ d }}</div>
        </div>
        <div class="grid overflow-hidden grid-cols-7 gap-px bg-gray-200 border-gray-200 border-y md:rounded-xl md:border">
          <div v-for="day in days" :key="day.key" class="p-0.5 min-w-0 min-h-[4.75rem] sm:p-1 sm:min-h-[6rem]" :class="day.inMonth ? 'bg-white' : 'bg-gray-100'">
            <span class="flex justify-center items-center w-6 h-6 text-xs font-semibold rounded-full" :class="day.isToday ? 'bg-primary-600 text-white' : 'text-gray-600'">
              {{ day.number }}<span v-if="day.isToday" class="sr-only">, hoy</span>
            </span>
            <router-link
              v-for="b in day.bookings"
              :key="b.id"
              :to="`/detalle-reserva/${b.id}`"
              class="flex items-center px-1 mt-0.5 text-xs font-semibold rounded min-h-[44px] sm:min-h-[28px] hover:underline"
              :class="statusBadge(b.status)"
              :aria-label="`${bookingLabel(b)}, ${eventDay(b)}, ${statusLabel(b.status)}`"
            >
              <span class="truncate sm:hidden">{{ bookingLabel(b).split(' ')[0] }}</span>
              <span class="hidden truncate sm:block">{{ bookingLabel(b) }}</span>
            </router-link>
          </div>
        </div>
      </div>
    </section>

    <section v-else aria-label="Lista">
      <div class="flex flex-wrap gap-3 justify-between items-center mb-3">
        <ToggleGroup v-if="!search" v-model="range" label="Fechas" :options="RANGES" />
        <p class="text-gray-700" aria-live="polite">{{ loading && !bookings.length ? 'Cargando…' : plural(count, 'evento', 'eventos') }}</p>
      </div>
      <p v-if="!loading && !bookings.length" class="p-6 text-gray-700 bg-white rounded-xl border border-gray-200">
        {{ search || status ? 'No hay eventos con esa búsqueda.' : 'No hay eventos.' }}
      </p>
      <ul v-else-if="bookings.length" class="bg-white rounded-xl border border-gray-200 divide-y divide-gray-200" :class="loading ? 'opacity-50' : ''">
        <li v-for="b in bookings" :key="b.id">
          <router-link :to="`/detalle-reserva/${b.id}`" class="flex gap-3 items-center px-4 py-3 hover:bg-gray-50">
            <span class="flex-1 min-w-0">
              <span class="flex flex-wrap gap-x-2 gap-y-1 items-center">
                <strong class="font-semibold text-gray-900 break-words">{{ bookingLabel(b) }}</strong>
                <span class="px-2 py-0.5 text-xs font-semibold rounded-full" :class="statusBadge(b.status)">{{ statusLabel(b.status) }}</span>
              </span>
              <span class="block mt-0.5 text-sm text-gray-700 first-letter:uppercase">{{ eventDay(b, 'numeric') }}</span>
              <span class="block text-sm text-gray-600">{{ hours(b) }}<template v-if="b.package && !isImported(b)"> · {{ b.package.title }}</template></span>
            </span>
            <!-- The price of an imported event is made up -->
            <span v-if="!isImported(b)" class="font-semibold text-gray-900 tabular-nums">{{ formatMoney(b.total_price) }}</span>
            <i class="text-sm text-gray-500 fa-solid fa-chevron-right" aria-hidden="true"></i>
          </router-link>
        </li>
      </ul>
      <button v-if="bookings.length < count" type="button" class="mt-4 w-full sm:w-auto btn-secondary" :disabled="loading" @click="load(true)">{{ loading ? 'Cargando…' : 'Ver más' }}</button>
    </section>
  </AdminPage>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import api from '@/services/api'
import AdminPage from '@/components/admin/AdminPage.vue'
import ToggleGroup from '@/components/admin/ToggleGroup.vue'
import { formatTimeAmPm } from '@/stores/venueConfig'
import { BOOKING_STATUSES, bookingLabel, eventDay, isImported, statusBadge, statusDot, statusLabel } from '@/utils/bookings'
import { formatMoney } from '@/utils/money'
import { plural } from '@/utils/text'

const VIEWS = { calendar: 'Calendario', list: 'Lista' }
const RANGES = { next: 'Próximos', past: 'Anteriores' }

const view = ref('calendar')
const range = ref('next')
const status = ref('')
const search = ref('')
const today = new Date()
const month = ref(new Date(today.getFullYear(), today.getMonth(), 1))

const bookings = ref([])
const count = ref(0)
const loading = ref(false)
const error = ref('')
let page = 1
let latest = 0

// The server filters and sorts: there are years of events, far more than fit in one answer
function query() {
  const common = { status: status.value || undefined }
  if (view.value === 'calendar') {
    const [year, m] = [month.value.getFullYear(), month.value.getMonth()]
    // With the days of the months before and after that share a week
    return { ...common, start_from: new Date(year, m, -6).toISOString(), start_to: new Date(year, m + 1, 8).toISOString(), page_size: 500 }
  }
  const list = { ...common, page, page_size: 30, ordering: '-start_datetime' }
  if (search.value) return { ...list, search: search.value }
  const now = new Date().toISOString()
  return range.value === 'next' ? { ...list, end_from: now, ordering: 'start_datetime' } : { ...list, end_to: now }
}

async function load(more = false) {
  const request = ++latest
  page = more ? page + 1 : 1
  loading.value = true
  error.value = ''
  try {
    const { data } = await api.get('/api/bookings/bookings/', { params: query() })
    if (request !== latest) return // an older answer that arrived late
    bookings.value = more ? [...bookings.value, ...data.results] : data.results
    count.value = data.count
  } catch {
    if (request !== latest) return
    if (more) page--
    else bookings.value = []
    error.value = 'No pudimos cargar las reservas. Revisa tu conexión.'
  } finally {
    if (request === latest) loading.value = false
  }
}
load()
watch([month, range, status], () => load())
watch(view, () => {
  bookings.value = [] // the other view asks for different dates
  if (view.value === 'calendar') search.value = ''
  load()
})

let timer
watch(search, () => {
  clearTimeout(timer)
  if (view.value === 'calendar') {
    if (search.value) view.value = 'list' // it looks in every month
    return
  }
  timer = setTimeout(load, 350)
})

const moveMonth = (n) => { month.value = new Date(month.value.getFullYear(), month.value.getMonth() + n, 1) }
const monthLabel = computed(() => month.value.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }))

const days = computed(() => {
  const [year, m] = [month.value.getFullYear(), month.value.getMonth()]
  const before = (month.value.getDay() + 6) % 7 // weeks start on Monday
  const weeks = Math.ceil((before + new Date(year, m + 1, 0).getDate()) / 7)
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const date = new Date(year, m, 1 - before + i)
    const next = new Date(year, m, 2 - before + i)
    return {
      key: date.toDateString(),
      number: date.getDate(),
      inMonth: date.getMonth() === m,
      isToday: date.toDateString() === today.toDateString(),
      bookings: bookings.value.filter(b => new Date(b.start_datetime) < next && new Date(b.end_datetime) > date),
    }
  })
})

const hours = (b) => `${formatTimeAmPm(b.start_datetime.slice(11, 16))} a ${formatTimeAmPm(b.end_datetime.slice(11, 16))}`
</script>
