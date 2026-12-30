<!-- Add, change or delete an expense -->
<template>
  <FormDialog :title="expense ? 'Editar gasto' : 'Agregar gasto'" :save="save" :reason="reason" @close="emit('close')" @saved="emit('saved', form)">
    <p v-if="event" class="text-gray-700">
      Del evento de
      <router-link v-if="expense && !booking" :to="`/detalle-reserva/${expense.booking}`" class="font-semibold underline text-primary-700 hover:text-primary-900">{{ event }}</router-link>
      <strong v-else>{{ event }}</strong>
    </p>
    <div v-else-if="venues.length > 1">
      <label for="expense-venue" class="block mb-1.5 font-semibold text-gray-900">Lugar</label>
      <select id="expense-venue" v-model="form.venue" required :class="FIELD" class="px-3 bg-white">
        <option v-for="v in venues" :key="v.id" :value="v.id">{{ v.name }}</option>
      </select>
    </div>
    <div>
      <label for="expense-amount" class="block mb-1.5 font-semibold text-gray-900">Monto</label>
      <div class="relative">
        <span class="absolute left-3 top-1/2 text-gray-600 -translate-y-1/2" aria-hidden="true">$</span>
        <input id="expense-amount" v-model="form.amount" type="number" inputmode="decimal" step="0.01" min="0.01" max="99999999" required autofocus :class="FIELD" class="pr-3 pl-8" />
      </div>
    </div>
    <div>
      <label for="expense-category" class="block mb-1.5 font-semibold text-gray-900">Categoría</label>
      <select id="expense-category" v-model="form.category" required :class="FIELD" class="px-3 bg-white">
        <option value="" disabled>Elige una</option>
        <option v-for="(label, key) in EXPENSE_CATEGORIES" :key="key" :value="key">{{ label }}</option>
      </select>
    </div>
    <div>
      <label for="expense-description" class="block mb-1.5 font-semibold text-gray-900">Descripción (opcional)</label>
      <input id="expense-description" v-model.trim="form.description" type="text" maxlength="200" autocomplete="off" aria-describedby="expense-help" :class="FIELD" class="px-3" />
      <p id="expense-help" class="mt-1 text-sm text-gray-600">Por ejemplo: cloro y bolsas de basura.</p>
    </div>
    <div>
      <label for="expense-date" class="block mb-1.5 font-semibold text-gray-900">Fecha</label>
      <input id="expense-date" v-model="form.date" type="date" :max="today" required :class="FIELD" class="px-3 bg-white" />
    </div>
    <PillChoice v-model="form.method" label="¿Cómo se pagó?" :options="EXPENSE_METHODS" />
    <label v-if="!event" class="flex gap-3 items-start -mt-4 cursor-pointer">
      <input v-model="form.repeats" type="checkbox" class="mt-0.5 w-5 h-5 rounded border-gray-400 shrink-0 text-primary-600 focus:ring-primary-500" aria-describedby="expense-repeats-help" />
      <span>
        <span class="block font-semibold text-gray-900">Se repite cada mes</span>
        <span id="expense-repeats-help" class="block text-sm text-gray-600">{{ repeatsHelp }}</span>
      </span>
    </label>

    <template v-if="expense">
      <div v-if="confirmingDelete" ref="question" class="p-4 bg-red-50 rounded-lg" role="alert">
        <p class="mb-3 font-medium text-red-900">¿Eliminar este gasto de {{ formatMoney(expense.amount) }}? {{ expense.repeats ? 'También dejará de repetirse.' : '' }} No se puede deshacer.</p>
        <p v-if="deleteError" class="mb-3 font-medium text-red-800">{{ deleteError }}</p>
        <div class="flex gap-2">
          <button type="button" class="text-white bg-red-700 btn hover:bg-red-800" :disabled="deleting" @click="remove">{{ deleting ? 'Eliminando…' : 'Sí, eliminar' }}</button>
          <button type="button" class="text-gray-800 bg-white border-gray-300 btn hover:bg-gray-50" @click="confirmingDelete = false">No</button>
        </div>
      </div>
      <button v-else type="button" class="self-start font-semibold text-red-700 min-h-[44px] hover:underline" @click="askToDelete">Eliminar gasto</button>
    </template>
  </FormDialog>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import api from '@/services/api'
import FormDialog from '@/components/event/FormDialog.vue'
import PillChoice from '@/components/event/PillChoice.vue'
import { bookingLabel } from '@/utils/bookings'
import { toDateString } from '@/utils/dates'
import { EXPENSE_CATEGORIES, EXPENSE_METHODS } from '@/utils/expenses'
import { formatMoney } from '@/utils/money'

const FIELD = 'w-full rounded-lg border border-gray-400 min-h-[44px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500'

const props = defineProps({
  expense: { type: Object, default: null }, // null when adding
  booking: { type: Object, default: null }, // the event it is for, when it is opened from there
  venues: { type: Array, default: () => [] },
  venue: { type: Number, default: undefined }, // the place on screen. An event already has its own
})
const emit = defineEmits(['close', 'saved', 'deleted'])

const today = toDateString(new Date())
const form = ref({
  amount: props.expense ? Number(props.expense.amount) : '',
  category: props.expense?.category ?? (props.venues.find(v => v.id === props.venue)?.coming_soon ? 'construction' : ''),
  description: props.expense?.description ?? '',
  date: props.expense?.date ?? today,
  method: props.expense?.method ?? 'cash',
  repeats: props.expense?.repeats ?? false,
  venue: props.expense?.venue ?? props.venue,
})
const repeatsHelp = computed(() => {
  if (!form.value.repeats || !form.value.date) return 'Para internet, renta, sueldos…'
  const day = Number(form.value.date.slice(8))
  const when = `Se agregará solo el día ${day} de cada mes${day > 28 ? ', o el último si el mes es más corto' : ''}.`
  if (props.expense?.repeats) return `${when} Los siguientes salen con estos datos.`
  return form.value.date.slice(0, 7) < today.slice(0, 7) ? `${when} También los meses que ya pasaron desde esa fecha.` : when
})
const event = computed(() => (props.booking ? bookingLabel(props.booking) : props.expense?.event?.name))

const url = `/api/dashboard/expenses/${props.expense ? `${props.expense.id}/` : ''}`
const save = () => {
  if (!props.expense) return api.post(url, { ...form.value, booking: props.booking?.id ?? null })
  const { repeats, ...rest } = form.value
  // Only when it was touched: the next one may have been added, and repeats now, since this was opened
  return api.patch(url, repeats === !!props.expense.repeats ? rest : form.value)
}
// The server answers with the problem of each field
const reason = ({ response }) => response?.data?.detail || (response?.status === 400 && Object.values(response.data).flat()[0])

const confirmingDelete = ref(false)
const deleting = ref(false)
const deleteError = ref('')
const question = ref(null)
async function askToDelete() {
  confirmingDelete.value = true
  await nextTick()
  // The question is at the end of the form, under the buttons that stay in view
  question.value.closest('dialog').scrollTo(0, 10000)
}

async function remove() {
  deleting.value = true
  deleteError.value = ''
  try {
    await api.delete(url)
    emit('deleted')
  } catch (err) {
    deleteError.value = err.response?.data?.detail || 'No se pudo eliminar. Revisa tu conexión e intenta de nuevo.'
  } finally {
    deleting.value = false
  }
}
</script>
