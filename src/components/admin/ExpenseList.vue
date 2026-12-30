<!-- Touching an expense opens it to change or delete it -->
<template>
  <ul class="divide-y divide-gray-200">
    <li v-for="expense in expenses" :key="expense.id">
      <button type="button" class="flex gap-4 justify-between items-center py-3 w-full text-left rounded-lg hover:bg-gray-50" @click="emit('edit', expense)">
        <span class="min-w-0">
          <span class="block font-semibold text-gray-900 break-words">{{ expenseName(expense) }}</span>
          <span class="block text-sm text-gray-600 break-words">{{ details(expense) }}</span>
        </span>
        <span class="flex gap-3 items-center shrink-0">
          <span class="font-semibold text-gray-900 tabular-nums">{{ formatMoney(expense.amount) }}</span>
          <i class="text-sm text-gray-500 fa-solid fa-pen" aria-hidden="true"></i>
          <span class="sr-only">Editar</span>
        </span>
      </button>
    </li>
  </ul>
</template>

<script setup>
import { parseDay } from '@/utils/dates'
import { EXPENSE_CATEGORIES, EXPENSE_METHODS, expenseName } from '@/utils/expenses'
import { formatMoney } from '@/utils/money'

const props = defineProps({
  expenses: { type: Array, required: true },
  showEvent: { type: Boolean, default: false },
  showNext: { type: Boolean, default: false }, // for the monthly ones: when the next one is, instead of when this one was
})
const emit = defineEmits(['edit'])

const shortDay = (day) => parseDay(day).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
const details = (expense) => [
  props.showNext ? `Próximo: ${shortDay(expense.next_date)}` : shortDay(expense.date),
  expense.description && EXPENSE_CATEGORIES[expense.category],
  EXPENSE_METHODS[expense.method],
  !props.showNext && expense.repeats && 'Se repite',
  props.showEvent && expense.event && `Evento de ${expense.event.name}`,
].filter(Boolean).join(' · ')
</script>
