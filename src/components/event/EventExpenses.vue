<!-- For administrators: what this event cost and what it leaves -->
<template>
  <section v-if="!unavailable" class="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm">
    <div class="flex gap-3 justify-between items-center">
      <h2 class="text-lg font-bold text-gray-900">Gastos del evento</h2>
      <button type="button" class="inline-flex gap-1.5 items-center px-3 -mr-3 text-sm font-semibold rounded-lg text-primary-700 shrink-0 min-h-[44px] hover:bg-primary-50" @click="form = {}">Agregar<span class="sr-only"> gasto</span></button>
    </div>

    <p v-if="failed" class="text-gray-700" role="alert">
      No pudimos cargar los gastos.
      <button type="button" class="font-semibold underline text-primary-700 min-h-[44px]" @click="load">Intentar de nuevo</button>
    </p>
    <template v-else-if="expenses">
      <p v-if="!expenses.length" class="text-gray-700">Anota aquí lo que gastes en este evento: limpieza, meseros, hielo…</p>
      <template v-else>
        <ExpenseList :expenses="expenses" @edit="form = $event" />
        <dl class="pt-3 space-y-1 border-t border-gray-200">
          <div class="flex gap-4 justify-between"><dt class="text-gray-700">Total de gastos</dt><dd class="font-semibold text-gray-900 tabular-nums">{{ formatMoney(spent) }}</dd></div>
          <div v-if="left !== null" class="flex gap-4 justify-between">
            <dt class="text-gray-700">Te queda de los {{ formatMoney(booking.total_price) }}</dt>
            <dd class="font-bold tabular-nums" :class="left < 0 ? 'text-red-700' : 'text-gray-900'">{{ formatMoney(left) }}</dd>
          </div>
        </dl>
      </template>
    </template>

    <ExpenseForm v-if="form" :expense="form.id ? form : null" :booking="booking" @close="form = null" @saved="done('Gasto guardado.')" @deleted="done('Gasto eliminado.')" />
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useToast } from 'vue-toastification'
import api from '@/services/api'
import ExpenseForm from '@/components/admin/ExpenseForm.vue'
import ExpenseList from '@/components/admin/ExpenseList.vue'
import { isClosed, isImported } from '@/utils/bookings'
import { formatMoney } from '@/utils/money'

const props = defineProps({ booking: { type: Object, required: true } })
const toast = useToast()

const expenses = ref(null)
const failed = ref(false)
const unavailable = ref(false) // the server doesn't have expenses yet
const form = ref(null)

async function load() {
  failed.value = false
  try {
    const { data } = await api.get('/api/dashboard/expenses/', { params: { booking: props.booking.id, limit: 200 } })
    expenses.value = data.results
  } catch (err) {
    unavailable.value = err.response?.status === 404
    failed.value = !unavailable.value
  }
}
load()

function done(message) {
  form.value = null
  toast.success(message)
  load()
}

const spent = computed(() => expenses.value.reduce((sum, e) => sum + Number(e.amount), 0))
// Imported events have a made-up price, and one that is called off isn't charged in full
const left = computed(() => (isImported(props.booking) || isClosed(props.booking) ? null : props.booking.total_price - spent.value))
</script>
