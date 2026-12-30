<template>
  <AdminPage title="Métricas" subtitle="Lo que has cobrado, lo que te deben y qué se vende más.">
    <p v-if="!report && !error" class="py-16 text-center text-gray-600">Cargando métricas…</p>
    <div v-else-if="error" class="p-6 text-center bg-white rounded-xl border border-gray-200" role="alert">
      <p class="mb-4 text-gray-800">{{ error }}</p>
      <button type="button" class="btn-secondary" @click="load">Reintentar</button>
    </div>

    <template v-else>
      <section class="space-y-4" aria-label="Dinero hoy">
        <div class="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatTile label="Cobrado este mes" :value="formatMoney(now.collected_month)">
            <MoneyDelta :current="now.collected_month" :previous="now.collected_previous_month" than="a esta fecha del mes pasado" />
          </StatTile>
          <StatTile label="Por cobrar" :value="formatMoney(now.owed)">
            {{ plural(now.owed_bookings, 'reserva', 'reservas') }} con saldo
          </StatTile>
          <StatTile label="Por cobrar en 30 días" :value="formatMoney(now.owed_next_30_days)">
            Eventos de hoy en adelante
          </StatTile>
          <StatTile label="Cobrado este año" :value="formatMoney(now.collected_year)" />
        </div>
        <p v-if="now.overdue_bookings" class="flex gap-2 items-start p-4 text-red-900 bg-red-50 rounded-xl">
          <i class="mt-1 fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
          <span><strong>{{ formatMoney(now.overdue) }} sin liquidar</strong> de {{ plural(now.overdue_bookings, 'evento que ya pasó', 'eventos que ya pasaron') }}. Revisa la lista de saldos.</span>
        </p>
      </section>

      <div class="grid gap-6 xl:grid-cols-2">
        <section class="panel">
          <h2 class="panel-title">Cobrado por mes</h2>
          <p class="mb-8 text-sm text-gray-600">Pagos recibidos en los últimos 12 meses</p>
          <MonthlyChart :months="report.by_month" />
        </section>

        <section id="saldos" class="panel">
          <h2 class="panel-title">Saldos por cobrar</h2>
          <p class="mb-3 text-sm text-gray-600">Reservas con anticipo que todavía no están liquidadas</p>
          <p v-if="!report.balances.length" class="py-8 text-gray-700">Nadie te debe. Todo está liquidado.</p>
          <ul v-else class="overflow-y-auto divide-y divide-gray-200 max-h-[26rem]" tabindex="0" aria-label="Saldos por cobrar">
            <li v-for="b in report.balances" :key="b.booking_id" class="flex gap-4 justify-between items-center py-3">
              <div class="min-w-0">
                <router-link :to="`/detalle-reserva/${b.booking_id}`" class="font-semibold underline text-primary-700 hover:text-primary-900">{{ b.client_name }}</router-link>
                <p class="text-sm text-gray-600">
                  <span v-if="b.overdue" class="font-semibold text-red-700">Ya pasó · </span>{{ eventDay(b.start_datetime) }} · {{ b.package_name }}
                </p>
                <a v-if="b.client_phone" :href="`tel:${b.client_phone}`" class="text-sm text-gray-700 underline">{{ b.client_phone }}</a>
              </div>
              <div class="text-right shrink-0">
                <div class="font-bold text-gray-900 tabular-nums">{{ formatMoney(b.due) }}</div>
                <div class="text-sm text-gray-600 tabular-nums">de {{ formatMoney(b.total_price) }}</div>
              </div>
            </li>
          </ul>
        </section>
      </div>

      <section class="space-y-4" aria-labelledby="period-title">
        <div class="flex flex-wrap gap-3 justify-between items-end pt-2">
          <div>
            <h2 id="period-title" class="text-xl font-bold text-gray-900">Detalle por periodo</h2>
            <p class="text-sm text-gray-600" aria-live="polite">{{ periodLabel }}</p>
          </div>
          <PeriodPicker v-model="selected" />
        </div>

        <div class="space-y-4" :class="loadingPeriod ? 'opacity-50' : ''">
          <div class="grid grid-cols-2 gap-3" :class="expenses ? 'xl:grid-cols-3' : 'xl:grid-cols-4'">
            <StatTile label="Cobrado" :value="formatMoney(period.collected)">
              <MoneyDelta :current="period.collected" :previous="period.collected_previous" than="en el periodo anterior" />
            </StatTile>
            <template v-if="expenses">
              <StatTile label="Gastos" :value="formatMoney(expenses.spent)" to="/gastos">Ver los gastos</StatTile>
              <StatTile label="Te queda" :value="formatMoney(expenses.profit)" to="/gastos">
                <span v-if="expenses.profit < 0" class="font-semibold text-red-700">Gastaste más de lo que cobraste</span>
                <template v-else>Lo cobrado menos los gastos</template>
              </StatTile>
            </template>
            <StatTile label="Eventos" :value="period.events">
              {{ period.booked_days }} de {{ period.days }} días ocupados<template v-if="period.cancelled"> · {{ plural(period.cancelled, 'cancelado', 'cancelados') }}</template>
            </StatTile>
            <StatTile label="Valor promedio por evento" :value="formatMoney(Math.round(period.average_event))">
              {{ formatMoney(period.events_value) }} en total
            </StatTile>
            <StatTile label="Solicitudes recibidas" :value="period.requests">
              {{ plural(period.confirmed, 'confirmada', 'confirmadas') }} ({{ period.conversion_rate }}%)
            </StatTile>
          </div>
          <div class="grid gap-6 lg:grid-cols-3">
            <section class="panel">
              <h3 class="panel-title">Paquetes</h3>
              <p class="mb-4 text-sm text-gray-600">Valor de los eventos confirmados</p>
              <RankedBars :rows="toRows(period.packages, 'evento', 'eventos')" />
            </section>
            <section class="panel">
              <h3 class="panel-title">Extras</h3>
              <p class="mb-4 text-sm text-gray-600">Vendidos en esos eventos</p>
              <RankedBars :rows="toRows(period.extras, 'vez', 'veces')" />
            </section>
            <section class="panel">
              <h3 class="panel-title">Forma de pago</h3>
              <p class="mb-4 text-sm text-gray-600">Pagos recibidos en el periodo</p>
              <RankedBars :rows="methodRows" />
            </section>
          </div>
          <p v-if="period.values_since" class="text-sm text-gray-600">
            Los montos de paquetes y extras cuentan eventos desde el {{ longDay(period.values_since) }}. Los anteriores se importaron del calendario sin su precio real.
          </p>
        </div>
      </section>

      <section v-if="history" class="panel">
        <h2 class="panel-title">Histórico</h2>
        <p class="mb-4 text-gray-700">
          Has cobrado <strong>{{ formatMoney(history.money.total_collected_all_time) }}</strong> desde que existe el sistema.
          Hay {{ plural(history.dates.upcoming_confirmed, 'evento confirmado', 'eventos confirmados') }} a futuro.
        </p>
        <ul class="flex flex-wrap gap-x-6 gap-y-3" aria-label="Reservas por estatus">
          <li v-for="status in statusesWithBookings" :key="status" class="flex gap-2 items-center">
            <span class="px-2 py-1 text-xs font-semibold rounded-full" :class="statusBadge(status)">{{ statusLabel(status) }}</span>
            <span class="font-bold text-gray-900">{{ history.status_breakdown[status] }}</span>
          </li>
        </ul>
      </section>
    </template>
  </AdminPage>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import api from '@/services/api'
import AdminPage from '@/components/admin/AdminPage.vue'
import MoneyDelta from '@/components/admin/MoneyDelta.vue'
import MonthlyChart from '@/components/admin/MonthlyChart.vue'
import PeriodPicker from '@/components/admin/PeriodPicker.vue'
import RankedBars from '@/components/admin/RankedBars.vue'
import StatTile from '@/components/admin/StatTile.vue'
import { useAuthStore } from '@/stores/auth'
import { BOOKING_STATUSES, statusBadge, statusLabel } from '@/utils/bookings'
import { parseDay } from '@/utils/dates'
import { MAIN_VENUE } from '@/utils/expenses'
import { formatMoney } from '@/utils/money'
import { isAdmin } from '@/utils/roles'
import { plural } from '@/utils/text'

const METHODS = { card: 'Tarjeta', cash: 'Efectivo', transfer: 'Transferencia', paypal: 'PayPal' }

const authStore = useAuthStore()
const report = ref(null)
const expenses = ref(null) // only for administrators
const history = ref(null)
const error = ref('')
const selected = ref('month')
const loadingPeriod = ref(false)

const now = computed(() => report.value.now)
const period = computed(() => report.value.period)

let lastRequest = 0
async function fetchReport() {
  const request = ++lastRequest
  loadingPeriod.value = true
  const params = { period: selected.value }
  try {
    const [money, spending] = await Promise.all([
      api.get('/api/dashboard/dashboard/money/', { params }),
      isAdmin(authStore.user) && api.get('/api/dashboard/expenses/summary/', { params: { ...params, venue: MAIN_VENUE } }).catch(() => null), // the page works without it
    ])
    if (request !== lastRequest) return
    report.value = money.data
    expenses.value = spending?.data
  } catch (err) {
    if (request !== lastRequest) return
    error.value = err.response?.status === 404
      ? 'Las métricas funcionarán cuando se actualice el servidor.'
      : 'No pudimos cargar las métricas. Revisa tu conexión.'
  } finally {
    if (request === lastRequest) loadingPeriod.value = false
  }
}

function load() {
  error.value = ''
  fetchReport()
  // Extra information: the page works without it
  api.get('/api/dashboard/dashboard/metrics/').then(({ data }) => { history.value = data }).catch(() => {})
}
load()

watch(selected, fetchReport)

const longDay = (day) => parseDay(day).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
const eventDay = (datetime) => new Date(datetime).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Mexico_City' })
const periodLabel = computed(() => `Del ${longDay(period.value.start)} al ${longDay(period.value.end)}`)

const toRows = (items, one, many) => items.map(i => ({ label: i.title, note: plural(i.count, one, many), amount: i.amount }))
const methodRows = computed(() => period.value.by_method.map(m => ({
  label: METHODS[m.method] || m.method, note: plural(m.count, 'pago', 'pagos'), amount: m.amount,
})))
const statusesWithBookings = computed(() => BOOKING_STATUSES.filter(s => history.value.status_breakdown[s]))
</script>

<style scoped>
.panel {
  @apply p-4 min-w-0 bg-white rounded-xl border border-gray-200 sm:p-5;
}
.panel-title {
  @apply text-lg font-bold text-gray-900;
}
</style>
