<!-- How much to pay now. Never more than what is owed -->
<template>
  <div class="mb-4">
    <label :for="id" class="block mb-2 font-semibold text-gray-900">{{ label }}</label>
    <div class="relative">
      <span class="absolute left-3 top-1/2 text-gray-600 -translate-y-1/2" aria-hidden="true">$</span>
      <input
        :id="id" :value="modelValue" type="number" inputmode="decimal" step="any" :min="min" :max="max" :aria-describedby="`${id}-help`"
        class="py-3 pr-4 pl-8 w-full rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        @input="type"
      />
    </div>
    <p :id="`${id}-help`" class="mt-2 text-sm" :class="tooLow ? 'font-semibold text-red-700' : 'text-gray-600'">
      {{ min ? `Mínimo ${formatMoney(min)}, para apartar la fecha. ` : '' }}Máximo {{ formatMoney(max) }}.
    </p>
    <div class="flex flex-wrap gap-2 mt-3">
      <button v-for="c in choices" :key="c.label" type="button" class="px-4 text-sm btn-secondary" :aria-pressed="Number(modelValue) === c.amount" @click="emit('update:modelValue', String(c.amount))">
        {{ c.label }}: {{ formatMoney(c.amount) }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { formatMoney } from '@/utils/money'

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, default: '¿Cuánto quieres pagar?' },
  modelValue: { type: [String, Number], default: '' },
  min: { type: Number, default: 0 },
  max: { type: Number, required: true },
})
const emit = defineEmits(['update:modelValue'])

const tooLow = computed(() => props.modelValue !== '' && Number(props.modelValue) < props.min)
const choices = computed(() => [
  ...(props.min && props.min < props.max ? [{ label: 'Anticipo', amount: props.min }] : []),
  { label: 'Todo', amount: props.max },
])

function type(e) {
  if (Number(e.target.value) > props.max) e.target.value = props.max
  emit('update:modelValue', e.target.value)
}
</script>
