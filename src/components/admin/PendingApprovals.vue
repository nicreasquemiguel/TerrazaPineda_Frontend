<!-- Booking requests and cash or transfer payments waiting for staff -->
<template>
  <section id="por-atender" class="bg-white rounded-xl border border-gray-200 scroll-mt-20" aria-labelledby="pending-title">
    <div class="flex flex-wrap gap-3 justify-between items-center p-4 border-b border-gray-200 sm:px-5">
      <h2 id="pending-title" class="text-lg font-bold text-gray-900">Por atender</h2>
      <div class="flex p-1 bg-gray-100 rounded-lg">
        <button
          v-for="t in tabs"
          :key="t.value"
          type="button"
          class="px-3 text-sm font-semibold rounded-md min-h-[36px]"
          :class="tab === t.value ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-700 hover:text-gray-900'"
          :aria-pressed="tab === t.value"
          @click="tab = t.value"
        >{{ t.label }} ({{ t.count }})</button>
      </div>
    </div>

    <!-- Booking requests -->
    <template v-if="tab === 'requests'">
      <p v-if="requestsError" class="py-8 text-center text-red-800" role="alert">No pudimos cargar las solicitudes. Recarga la página.</p>
      <p v-else-if="!requests.length" class="py-8 text-center text-gray-700">{{ loading ? 'Cargando…' : 'No hay solicitudes pendientes.' }}</p>
      <ul v-else class="divide-y divide-gray-200">
        <li v-for="r in requests" :key="r.booking_id" class="row">
          <div class="flex-1 min-w-0 basis-56">
            <router-link :to="`/detalle-reserva/${r.booking_id}`" class="font-semibold underline text-primary-700 hover:text-primary-900">{{ r.client_name || r.client_email }}</router-link>
            <p class="text-sm text-gray-600 break-words">
              <a v-if="r.client_phone" :href="`tel:${r.client_phone}`" class="underline">{{ r.client_phone }}</a>
              <template v-else>{{ r.client_email }}</template>
            </p>
          </div>
          <div class="flex-1 min-w-0 basis-56">
            <p class="font-medium text-gray-900 first-letter:uppercase">{{ eventDay(r.start_datetime) }}</p>
            <p class="text-sm text-gray-600">{{ r.package_name }} · {{ r.people_count }} personas · {{ formatMoney(r.total_price) }}</p>
          </div>
          <div class="flex gap-2">
            <button type="button" class="btn-primary" :aria-label="`Aceptar la solicitud de ${r.client_name}`" @click="ask('accept', r)">Aceptar</button>
            <button type="button" class="reject" :aria-label="`Rechazar la solicitud de ${r.client_name}`" @click="ask('reject', r)">Rechazar</button>
          </div>
        </li>
      </ul>
    </template>

    <!-- Payments -->
    <template v-else>
      <p v-if="paymentsError" class="py-8 text-center text-red-800" role="alert">No pudimos cargar los pagos. Recarga la página.</p>
      <p v-else-if="!payments.length" class="py-8 text-center text-gray-700">{{ loading ? 'Cargando…' : 'No hay pagos por revisar.' }}</p>
      <ul v-else class="divide-y divide-gray-200">
        <li v-for="p in payments" :key="p.payment_id" class="row">
          <div class="flex-1 min-w-0 basis-56">
            <router-link :to="`/detalle-reserva/${p.booking_id}`" class="font-semibold underline text-primary-700 hover:text-primary-900">{{ p.user_name }}</router-link>
            <p class="text-sm text-gray-600">Evento: {{ eventDay(p.booking_date) }}</p>
          </div>
          <div class="flex-1 min-w-0 basis-40">
            <p class="text-lg font-bold text-gray-900">{{ formatMoney(p.amount) }}</p>
            <button v-if="p.payment_photo_base64" type="button" class="text-sm font-semibold underline min-h-[32px] text-primary-700" @click="photo = p">Ver comprobante</button>
            <p v-else class="text-sm text-gray-600">Sin comprobante</p>
          </div>
          <div class="flex gap-2">
            <button type="button" class="btn-primary" :aria-label="`Aprobar el pago de ${p.user_name}`" @click="ask('approvePayment', p)">Aprobar</button>
            <button type="button" class="reject" :aria-label="`Rechazar el pago de ${p.user_name}`" @click="ask('rejectPayment', p)">Rechazar</button>
          </div>
        </li>
      </ul>
    </template>

    <AppDialog v-if="photo" title="Comprobante de pago" wide @close="photo = null">
      <img :src="photo.payment_photo_base64" :alt="`Comprobante de ${photo.user_name}`" class="object-contain mx-auto rounded-lg max-h-[65vh]" />
    </AppDialog>

    <AppDialog v-if="action" :title="action.title" @close="action = null">
      <form @submit.prevent="run">
        <p class="p-3 mb-4 text-gray-800 bg-gray-100 rounded-lg">{{ action.detail }}</p>
        <div v-if="action.needsReason" class="mb-4">
          <label for="reject-reason" class="block mb-1.5 text-sm font-semibold text-gray-800">{{ action.payment ? 'Motivo (queda en el registro de actividad)' : 'Motivo (el cliente lo ve en su reserva)' }}</label>
          <textarea id="reject-reason" v-model.trim="reason" rows="3" required class="px-3 py-2.5 w-full rounded-lg border border-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"></textarea>
        </div>
        <p v-if="actionError" class="p-3 mb-4 text-sm font-medium text-red-800 bg-red-50 rounded-lg" role="alert">{{ actionError }}</p>
        <div class="flex gap-2 justify-end">
          <button type="button" class="text-gray-800 bg-white border-gray-300 btn hover:bg-gray-50" @click="action = null">Cancelar</button>
          <button type="submit" :class="action.needsReason ? 'btn bg-red-700 text-white hover:bg-red-800' : 'btn-primary'" :disabled="busy">{{ busy ? 'Enviando…' : action.confirm }}</button>
        </div>
      </form>
    </AppDialog>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import api from '@/services/api'
import AppDialog from '@/components/admin/AppDialog.vue'
import { formatMoney } from '@/utils/money'

const URL = '/api/dashboard/dashboard/'

const emit = defineEmits(['loaded', 'changed'])
const toast = useToast()

const requests = ref([])
const payments = ref([])
const requestsError = ref(false)
const paymentsError = ref(false)
const loading = ref(true)
const tab = ref('requests')
const photo = ref(null)

const tabs = computed(() => [
  { value: 'requests', label: 'Solicitudes', count: requests.value.length },
  { value: 'payments', label: 'Pagos', count: payments.value.length },
])

async function load() {
  const [r, p] = await Promise.allSettled([
    api.get(`${URL}solicitud_events/`),
    api.get(`${URL}pending_cash_transfer_payments/`),
  ])
  requestsError.value = r.status === 'rejected'
  paymentsError.value = p.status === 'rejected'
  requests.value = r.value?.data.events ?? []
  payments.value = p.value?.data.payments ?? []
  loading.value = false
  emit('loaded', { requests: requests.value.length, payments: payments.value.length, failed: requestsError.value || paymentsError.value })
}
load().then(() => {
  if (!requests.value.length && payments.value.length) tab.value = 'payments'
})

const eventDay = (datetime) =>
  new Date(datetime).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Mexico_City' })

// ── Confirm and send ──
const ACTIONS = {
  accept: { title: '¿Aceptar esta reserva?', confirm: 'Aceptar', done: 'Reserva aceptada.', url: 'approve_booking/' },
  reject: { title: 'Rechazar reserva', confirm: 'Rechazar', done: 'Reserva rechazada.', url: 'reject_booking/', needsReason: true },
  approvePayment: { title: '¿Aprobar este pago?', confirm: 'Aprobar', done: 'Pago aprobado.', url: 'approve_cash_transfer_payment/', payment: 'approve' },
  rejectPayment: { title: 'Rechazar pago', confirm: 'Rechazar', done: 'Pago rechazado.', url: 'approve_cash_transfer_payment/', payment: 'reject', needsReason: true },
}
const action = ref(null)
const reason = ref('')
const actionError = ref('')
const busy = ref(false)

function ask(name, item) {
  reason.value = ''
  actionError.value = ''
  const detail = ACTIONS[name].payment
    ? `${formatMoney(item.amount)} de ${item.user_name}, para el evento del ${eventDay(item.booking_date)}.`
    : `${item.client_name || item.client_email}, ${eventDay(item.start_datetime)}, ${item.package_name}.`
  action.value = { ...ACTIONS[name], item, detail }
}

async function run() {
  const { item, url, payment, needsReason, done } = action.value
  busy.value = true
  actionError.value = ''
  try {
    await api.post(URL + url, {
      ...(payment ? { payment_id: item.payment_id, action: payment } : { booking_id: item.booking_id }),
      ...(needsReason ? { reason: reason.value } : {}),
    })
    action.value = null
    toast.success(done)
    emit('changed')
    load()
  } catch (err) {
    actionError.value = [400, 404].includes(err.response?.status)
      ? 'Ya se atendió o ya no existe. Recarga la página para ver la lista actual.'
      : 'No se pudo completar. Revisa tu conexión e intenta de nuevo.'
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.row {
  @apply flex flex-wrap gap-x-4 gap-y-3 items-center px-4 py-4 sm:px-5;
}
.reject {
  @apply btn bg-white text-red-700 border-red-700 hover:bg-red-50;
}
</style>
