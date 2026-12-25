<!-- For administrators: deletes an event that should not exist. Cancelling keeps the record -->
<template>
  <section class="flex flex-wrap gap-3 justify-between items-center p-4 mb-8 bg-white rounded-2xl border border-gray-200 shadow-sm">
    <div>
      <h2 class="text-sm font-bold text-gray-700">Eliminar evento</h2>
      <p class="text-xs text-gray-600">Para pruebas, duplicados o errores. No se puede deshacer.</p>
    </div>
    <button type="button" class="text-sm text-red-700 bg-white border-red-300 btn hover:bg-red-50" @click="start">Eliminar evento</button>

    <AppDialog v-if="open" title="¿Eliminar este evento?" @close="open = false">
      <p class="mb-3 font-semibold text-gray-900">{{ bookingLabel(booking) }}, {{ day }}</p>
      <ul class="pl-5 mb-4 space-y-1.5 text-sm list-disc text-gray-700">
        <li>Se borra del sitio y de Google Calendar.</li>
        <li>El cliente no recibe ningún aviso.</li>
        <li>Si el cliente canceló, mejor usa "Cancelar Reserva": así conservas el registro.</li>
      </ul>

      <label v-if="amount !== null" class="flex gap-3 items-start p-4 mb-4 text-sm text-red-900 bg-red-50 rounded-lg cursor-pointer">
        <input v-model="alsoPayments" type="checkbox" class="mt-0.5 w-5 h-5 text-red-700 rounded border-red-400 shrink-0 focus:ring-red-600" />
        <span><strong>Tiene pagos registrados por {{ formatMoney(amount) }}.</strong> Borrarlos también. Dejarán de contar en tus métricas.</span>
      </label>
      <p v-if="error" class="p-3 mb-4 text-sm font-medium text-red-800 bg-red-50 rounded-lg" role="alert">{{ error }}</p>

      <div class="flex flex-wrap gap-2 justify-end">
        <button type="button" class="text-gray-800 bg-white border-gray-300 btn hover:bg-gray-50" @click="open = false">No, conservar</button>
        <button type="button" class="text-white bg-red-700 btn hover:bg-red-800" :disabled="busy || (amount !== null && !alsoPayments)" @click="remove">
          {{ busy ? 'Eliminando…' : 'Sí, eliminar' }}
        </button>
      </div>
    </AppDialog>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import api from '@/services/api'
import AppDialog from '@/components/admin/AppDialog.vue'
import { bookingLabel } from '@/utils/bookings'
import { parseDay } from '@/utils/dates'
import { formatMoney } from '@/utils/money'

const props = defineProps({
  booking: { type: Object, required: true },
  payments: { type: Array, default: () => [] },
})
const router = useRouter()
const toast = useToast()

const open = ref(false)
const busy = ref(false)
const error = ref('')
const refusedAmount = ref(null) // payments recorded after this page was opened
const alsoPayments = ref(false)

const amount = computed(() => {
  if (refusedAmount.value !== null) return refusedAmount.value
  const payments = props.payments.filter(p => p.status !== 'failed')
  return payments.length ? payments.reduce((sum, p) => sum + Number(p.amount), 0) : null
})

const day = computed(() => parseDay(props.booking.start_datetime.slice(0, 10)).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))

function start() {
  refusedAmount.value = null
  alsoPayments.value = false
  error.value = ''
  open.value = true
}

async function remove() {
  busy.value = true
  error.value = ''
  try {
    const { data } = await api.delete(`/api/bookings/bookings/${props.booking.id}/`, {
      params: alsoPayments.value ? { with_payments: 1 } : {},
    })
    if (data?.in_calendar) toast.warning('Se eliminó del sitio, pero no de Google Calendar. Bórralo ahí también.', { timeout: 10000 })
    else toast.success('Evento eliminado.')
    router.push('/reservas')
  } catch (err) {
    const data = err.response?.data
    if (data?.code === 'has_payments') refusedAmount.value = data.amount
    else error.value = data?.detail || 'No se pudo eliminar. Revisa tu conexión e intenta de nuevo.'
  } finally {
    busy.value = false
  }
}
</script>
