<!-- The payments of an event. Staff can approve and delete them here -->
<template>
  <section class="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm">
    <h2 class="mb-1 text-lg font-bold text-gray-900">Historial de pagos</h2>
    <ul class="divide-y divide-gray-200">
      <li v-for="p in payments" :key="p.id" class="py-1">
        <button type="button" class="flex gap-3 items-center py-2 w-full text-left min-h-[44px]" :aria-expanded="openId === p.id" @click="openId = openId === p.id ? null : p.id">
          <span class="flex-1 min-w-0">
            <span class="flex flex-wrap gap-x-2 gap-y-1 items-center">
              <span class="font-semibold text-gray-900">{{ METHODS[p.method] || p.method }}</span>
              <span class="px-2 py-0.5 text-sm font-semibold rounded-full" :class="status(p).style">{{ status(p).label }}</span>
            </span>
            <span class="block text-sm text-gray-600">{{ day(p.paid_at || p.created_at) }}</span>
          </span>
          <span class="font-semibold text-gray-900">{{ formatMoney(p.amount) }}</span>
          <i class="text-sm text-gray-600 transition-transform fa-solid fa-chevron-down" :class="{ 'rotate-180': openId === p.id }" aria-hidden="true"></i>
        </button>

        <div v-if="openId === p.id" class="pb-3">
          <dl class="space-y-1 text-sm">
            <div v-for="row in details(p)" :key="row.label" class="flex gap-4 justify-between">
              <dt class="text-gray-600 shrink-0">{{ row.label }}</dt><dd class="text-right text-gray-900 break-all">{{ row.value }}</dd>
            </div>
          </dl>
          <button v-if="photoOf(p) && !broken.has(p.id)" type="button" class="block mt-3 rounded-lg border border-gray-300" aria-label="Ver el comprobante en grande" @click="photo = photoOf(p)">
            <img :src="photoOf(p)" alt="" class="h-28 rounded-lg" @error="broken.add(p.id)" />
          </button>
          <div v-if="staff" class="flex flex-wrap gap-2 mt-3">
            <template v-if="deletingId === p.id">
              <p class="w-full font-semibold text-gray-900">¿Eliminar este pago de {{ formatMoney(p.amount) }}? No se puede deshacer.</p>
              <button type="button" class="px-4 text-sm text-white bg-red-700 btn hover:bg-red-800" :disabled="busy" @click="remove(p)">{{ busy ? 'Eliminando...' : 'Sí, eliminar' }}</button>
              <button type="button" class="px-4 text-sm text-gray-800 bg-white border-gray-300 btn hover:bg-gray-50" @click="deletingId = null">No</button>
            </template>
            <template v-else>
              <button v-if="p.status === 'pending'" type="button" class="px-4 text-sm btn-primary" :disabled="busy" @click="approve(p)">{{ busy ? 'Aprobando...' : 'Aprobar pago' }}</button>
              <button v-if="['cash', 'transfer'].includes(p.method)" type="button" class="px-4 text-sm text-red-700 bg-white border-red-300 btn hover:bg-red-50" :disabled="busy" @click="deletingId = p.id">Eliminar</button>
            </template>
          </div>
        </div>
      </li>
    </ul>

    <AppDialog v-if="photo" title="Comprobante de pago" wide @close="photo = null">
      <img :src="photo" alt="Comprobante de pago" class="object-contain mx-auto rounded-lg max-h-[70vh]" />
    </AppDialog>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useToast } from 'vue-toastification'
import api from '@/services/api'
import AppDialog from '@/components/admin/AppDialog.vue'
import { formatMoney } from '@/utils/money'

const METHODS = { card: 'Tarjeta', transfer: 'Transferencia', cash: 'Efectivo', bank_slip: 'Pago en tienda' }
const GATEWAYS = { stripe: 'Stripe', mercadopago: 'MercadoPago' }
const STATUS = {
  paid: { label: 'Pagado', style: 'bg-green-100 text-green-800' },
  failed: { label: 'Fallido', style: 'bg-red-100 text-red-800' },
  refunded: { label: 'Reembolsado', style: 'bg-gray-100 text-gray-800' },
  pending: { label: 'Pendiente', style: 'bg-yellow-100 text-yellow-800' },
}

const props = defineProps({
  payments: { type: Array, required: true },
  staff: { type: Boolean, default: false },
})
const emit = defineEmits(['changed'])
const toast = useToast()

const openId = ref(null)
const deletingId = ref(null) // the one waiting for a "yes"
const busy = ref(false)
const photo = ref(null)
const broken = reactive(new Set()) // photos that are no longer on the server

function status(p) {
  const s = STATUS[p.status] || STATUS.pending
  return s === STATUS.pending && !props.staff ? { ...s, label: 'En revisión' } : s
}

const day = (date) => new Date(date).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
const moment = (date) => `${day(date)}, ${new Date(date).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit', hour12: true })}`

const details = (p) => [
  { label: 'Enviado', value: moment(p.created_at) },
  { label: 'Pagado', value: p.paid_at && moment(p.paid_at) },
  { label: 'Plataforma', value: GATEWAYS[p.gateway] },
  { label: 'Comisión', value: Number(p.commission) > 0 && formatMoney(p.commission) },
  { label: 'Tarjeta', value: p.card_last4 && `terminación ${p.card_last4}` },
  { label: 'Folio', value: String(p.id) },
].filter(row => row.value)

// The receipt is saved as an image, or as the name of a file on the server
function photoOf(p) {
  const saved = p.payment_photo_base64
  if (!saved) return p.payment_photo
  return saved.startsWith('data:image') ? saved : `${api.defaults.baseURL}media/${saved}`
}

async function send(request, done, failed) {
  busy.value = true
  try {
    await request()
    toast.success(done)
    emit('changed')
  } catch (err) {
    toast.error(err.response?.data?.detail || failed)
  } finally {
    busy.value = false
    deletingId.value = null
  }
}

const approve = (p) => send(() => api.post(`/api/store/payments/${p.id}/approve/`), 'Pago aprobado.', 'No se pudo aprobar el pago. Intenta de nuevo.')
const remove = (p) => send(() => api.delete(`/api/store/payments/${p.id}/`), 'Pago eliminado.', 'No se pudo eliminar el pago. Intenta de nuevo.')
</script>
