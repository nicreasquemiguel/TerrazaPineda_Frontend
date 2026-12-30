<template>
  <AdminPage title="Dashboard" :subtitle="todayLabel">
    <template #actions>
      <router-link to="/reservas/nueva" class="btn-primary"><i class="fa-solid fa-plus" aria-hidden="true"></i> Nueva reserva</router-link>
    </template>

    <PushOptIn prompt />

    <section class="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Resumen">
      <StatTile label="Por atender" :value="pending ? pending.requests + pending.payments : pendingFailed ? '—' : '…'" :to="{ hash: '#por-atender' }">
        <template v-if="pending">{{ plural(pending.requests, 'solicitud', 'solicitudes') }} · {{ plural(pending.payments, 'pago', 'pagos') }}</template>
      </StatTile>

      <StatTile v-if="nextBooking" label="Próximo evento" :value="isToday(nextBooking.start_datetime) ? 'Hoy' : shortDay(nextBooking.start_datetime)" :to="`/detalle-reserva/${nextBooking.booking_id}`">
        {{ nextBooking.client_name }} · {{ nextBooking.people_count }} personas<template v-if="nextBooking.amount_due > 0"> · debe {{ formatMoney(nextBooking.amount_due) }}</template>
      </StatTile>
      <StatTile v-else label="Próximo evento" :value="{ loading: '…', failed: '—', ready: 'Ninguno' }[overview]">
        {{ { loading: '', failed: 'No se pudo cargar', ready: 'No hay eventos con anticipo pagado' }[overview] }}
      </StatTile>

      <template v-if="money">
        <StatTile label="Cobrado este mes" :value="formatMoney(money.collected_month)" to="/metricas">
          <MoneyDelta :current="money.collected_month" :previous="money.collected_previous_month" than="a esta fecha del mes pasado" />
        </StatTile>
        <StatTile label="Por cobrar" :value="formatMoney(money.owed)" to="/metricas">
          <span v-if="money.overdue_bookings" class="font-semibold text-red-700">{{ formatMoney(money.overdue) }} de eventos que ya pasaron</span>
          <template v-else>{{ plural(money.owed_bookings, 'reserva', 'reservas') }} con saldo</template>
        </StatTile>
      </template>
      <p v-else-if="moneyMessage" class="flex items-center p-4 text-sm text-gray-700 bg-white rounded-xl border border-gray-200 col-span-2">{{ moneyMessage }}</p>
    </section>

    <BookingAgenda ref="agenda" />

    <PendingApprovals @loaded="onPendingLoaded" @changed="refreshNumbers" />

    <section aria-labelledby="manage-title">
      <h2 id="manage-title" class="mb-3 text-lg font-bold text-gray-900">Administrar</h2>
      <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <li v-for="link in manageLinks" :key="link.to">
          <router-link :to="link.to" class="flex gap-2.5 items-center p-3 h-full font-semibold sm:p-4 text-gray-900 bg-white rounded-xl border border-gray-200 transition-colors hover:border-primary-600">
            <i :class="link.icon" class="w-5 text-center text-primary-600" aria-hidden="true"></i> {{ link.label }}
          </router-link>
        </li>
      </ul>
    </section>
  </AdminPage>
</template>

<script setup>
import { computed, ref } from 'vue'
import api from '@/services/api'
import PushOptIn from '@/components/PushOptIn.vue'
import AdminPage from '@/components/admin/AdminPage.vue'
import BookingAgenda from '@/components/admin/BookingAgenda.vue'
import MoneyDelta from '@/components/admin/MoneyDelta.vue'
import PendingApprovals from '@/components/admin/PendingApprovals.vue'
import StatTile from '@/components/admin/StatTile.vue'
import { CATALOG_SECTIONS } from '@/components/admin/catalogSections'
import { useAuthStore } from '@/stores/auth'
import { toDateString } from '@/utils/dates'
import { formatMoney } from '@/utils/money'
import { isAdmin } from '@/utils/roles'
import { plural } from '@/utils/text'

const authStore = useAuthStore()
const manageLinks = computed(() => [
  ...CATALOG_SECTIONS.map(s => ({ label: s.label, icon: s.icon, to: `/catalogo/${s.key}` })),
  ...(isAdmin(authStore.user) ? [
    { label: 'Gastos', icon: 'fa-solid fa-receipt', to: '/gastos' },
    { label: 'Usuarios', icon: 'fa-solid fa-users', to: '/usuarios' },
  ] : []),
  { label: 'Configuración', icon: 'fa-solid fa-sliders', to: '/configuracion' },
])

const agenda = ref(null)
const pending = ref(null)
const pendingFailed = ref(false)
const nextBooking = ref(null)
const overview = ref('loading')
const money = ref(null)
const moneyMessage = ref('')

function loadNumbers() {
  api.get('/api/dashboard/dashboard/overview/')
    .then(({ data }) => {
      nextBooking.value = data.next_booking
      overview.value = 'ready'
    })
    .catch(() => { overview.value = 'failed' })
  api.get('/api/dashboard/dashboard/money/')
    .then(({ data }) => { money.value = data.now })
    .catch((err) => {
      moneyMessage.value = err.response?.status === 404
        ? 'Aquí verás lo cobrado y lo que te deben cuando se actualice el servidor.'
        : 'No pudimos cargar las cifras de dinero. Recarga la página.'
    })
}
loadNumbers()

function onPendingLoaded(counts) {
  pendingFailed.value = counts.failed
  pending.value = counts.failed ? null : counts
}

// After approving or rejecting something, the figures and the schedule change too
function refreshNumbers() {
  loadNumbers()
  agenda.value?.refresh()
}

const todayLabel = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  .replace(/^./, c => c.toUpperCase())
const isToday = (datetime) => datetime.slice(0, 10) === toDateString(new Date())
const shortDay = (datetime) =>
  new Date(datetime).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'America/Mexico_City' })
</script>
