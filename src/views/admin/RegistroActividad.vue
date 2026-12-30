<template>
  <AdminPage title="Actividad" subtitle="Lo que ha pasado en el sistema, lo más nuevo primero.">
    <section v-if="summary" class="hidden grid-cols-3 gap-3 sm:grid" aria-label="Resumen">
      <StatTile :label="`Movimientos en ${summary.period_days} días`" :value="summary.total_activities" />
      <StatTile label="Errores" :value="summary.by_level?.error || 0" />
      <StatTile label="Advertencias" :value="summary.by_level?.warning || 0" />
    </section>

    <div class="space-y-3 max-sm:!mt-0">
      <!-- On phones they slide sideways -->
      <div class="flex overflow-x-auto gap-2 px-4 pb-1 -mx-4 md:px-0 md:mx-0" role="group" aria-label="Tipo de actividad">
        <button
          v-for="(option, key) in TABS"
          :key="key"
          type="button"
          class="px-4 text-sm font-semibold whitespace-nowrap rounded-full border shrink-0 min-h-[44px]"
          :class="tab === key ? 'text-white bg-primary-600 border-primary-600' : 'text-gray-700 bg-white border-gray-300 hover:border-primary-600'"
          :aria-pressed="tab === key"
          @click="tab = key"
        >{{ option.label }}</button>
      </div>
      <div class="flex flex-wrap gap-3">
        <input v-model.trim="search" type="search" aria-label="Buscar en la actividad" placeholder="Buscar" autocomplete="off" :class="FIELD" class="flex-1 px-3 min-w-[14rem]" />
        <select v-if="tab === 'activity'" v-model="category" aria-label="Filtrar por categoría" :class="FIELD" class="flex-1 pr-8 pl-3 sm:flex-none">
          <option value="">Todas las categorías</option>
          <option v-for="(label, key) in CATEGORIES" :key="key" :value="key">{{ label }}</option>
        </select>
        <select v-if="tab === 'activity' || tab === 'system'" v-model="level" aria-label="Filtrar por nivel" :class="FIELD" class="flex-1 pr-8 pl-3 sm:flex-none">
          <option value="">Todos los niveles</option>
          <option v-for="(label, key) in LEVELS" :key="key" :value="key">{{ label }}</option>
        </select>
      </div>
    </div>

    <div v-if="logsStore.error" class="p-6 text-center bg-white rounded-xl border border-gray-200" role="alert">
      <p class="mb-4 text-gray-800">{{ logsStore.error }}</p>
      <button type="button" class="btn-secondary" @click="load(page)">Reintentar</button>
    </div>
    <p v-else-if="logsStore.loading && !logs.length" class="py-16 text-center text-gray-600">Cargando actividad…</p>
    <p v-else-if="!logs.length" class="p-6 text-gray-700 bg-white rounded-xl border border-gray-200">No hay registros.</p>
    <template v-else>
      <ul class="bg-white rounded-xl border border-gray-200 divide-y divide-gray-200" :class="logsStore.loading ? 'opacity-50' : ''">
        <li v-for="log in logs" :key="log.id" class="px-4 py-3">
          <p class="text-gray-900 break-words">
            <span v-if="levelBadge(log)" class="px-2 py-0.5 mr-1.5 text-xs font-semibold rounded-full" :class="levelBadge(log)">{{ LEVELS[levelOf(log)] }}</span>
            {{ log.description || log.message || log.action }}
          </p>
          <p class="mt-0.5 text-sm text-gray-600 break-words">{{ details(log) }}</p>
        </li>
      </ul>
      <div v-if="pagination.previous || pagination.next" class="flex flex-wrap gap-3 justify-between items-center">
        <button type="button" class="btn-secondary" :disabled="!pagination.previous || logsStore.loading" @click="load(page - 1)">Anterior</button>
        <span class="text-sm text-gray-700">Página {{ page }}</span>
        <button type="button" class="btn-secondary" :disabled="!pagination.next || logsStore.loading" @click="load(page + 1)">Siguiente</button>
      </div>
    </template>
  </AdminPage>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import AdminPage from '@/components/admin/AdminPage.vue'
import StatTile from '@/components/admin/StatTile.vue'
import { useLogsStore } from '@/stores/logs'
import { statusLabel } from '@/utils/bookings'
import { formatMoney } from '@/utils/money'

const FIELD = 'bg-white rounded-lg border border-gray-400 min-h-[44px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500'

const logsStore = useLogsStore()
const TABS = {
  activity: { label: 'General', load: logsStore.fetchActivityLogs, logs: () => logsStore.activityLogs },
  booking: { label: 'Reservas', load: logsStore.fetchBookingLogs, logs: () => logsStore.bookingLogs },
  payment: { label: 'Pagos', load: logsStore.fetchPaymentLogs, logs: () => logsStore.paymentLogs },
  user: { label: 'Usuarios', load: logsStore.fetchUserLogs, logs: () => logsStore.userLogs },
  system: { label: 'Sistema', load: logsStore.fetchSystemLogs, logs: () => logsStore.systemLogs },
}
const CATEGORIES = {
  booking: 'Reservas', payment: 'Pagos', user: 'Usuarios', admin: 'Administración', system: 'Sistema',
  venue: 'Lugares', package: 'Paquetes', notification: 'Notificaciones', review: 'Reseñas',
}
const LEVELS = { info: 'Información', warning: 'Advertencia', error: 'Error', critical: 'Crítico' }
const METHODS = { cash: 'Efectivo', transfer: 'Transferencia', card: 'Tarjeta', paypal: 'PayPal' }

const tab = ref('activity')
const search = ref('')
const category = ref('')
const level = ref('')
const page = ref(1)
const logs = computed(() => TABS[tab.value].logs())
const summary = computed(() => logsStore.activitySummary)
const pagination = computed(() => logsStore.pagination)

function load(number = 1) {
  page.value = number
  TABS[tab.value].load({
    page: number,
    search: search.value || undefined,
    category: category.value || undefined,
    [tab.value === 'system' ? 'level' : 'log_level']: level.value || undefined,
  })
}
load()
logsStore.fetchActivitySummary(30)

watch([category, level], () => load())
watch(tab, () => {
  search.value = category.value = level.value = ''
  load()
})
let timer
watch(search, () => {
  clearTimeout(timer)
  timer = setTimeout(load, 400)
})

const levelOf = (log) => log.log_level || log.level
const levelBadge = (log) => ({
  warning: 'bg-yellow-100 text-yellow-900', error: 'bg-red-100 text-red-800', critical: 'bg-red-700 text-white',
}[levelOf(log)])

// "Sistema" can be both who did it and the category
const details = (log) => [...new Set([
  new Date(log.timestamp).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }),
  log.user_email || (tab.value === 'system' && log.component !== 'System' ? log.component : 'Sistema'),
  CATEGORIES[log.category],
  log.new_status && tab.value === 'booking' && [log.old_status, log.new_status].filter(Boolean).map(statusLabel).join(' → '),
  log.amount && formatMoney(log.amount),
  METHODS[log.method] || log.method,
  tab.value === 'user' && log.ip_address,
].filter(Boolean))].join(' · ')
</script>
