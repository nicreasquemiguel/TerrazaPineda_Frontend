<!-- Compares a few named amounts, largest first -->
<template>
  <ul v-if="rows.length" class="space-y-4">
    <li v-for="row in rows" :key="row.label">
      <div class="flex gap-3 justify-between items-baseline">
        <span class="min-w-0 text-gray-900"><span class="font-semibold">{{ row.label }}</span> <span class="text-sm text-gray-600">· {{ row.note }}</span></span>
        <span class="font-semibold text-gray-900 tabular-nums">{{ formatMoney(row.amount) }}</span>
      </div>
      <div class="mt-1.5 h-2 rounded-r bg-primary-500" :style="{ width: `${Math.max(1, (row.amount / max) * 100)}%` }" aria-hidden="true"></div>
    </li>
  </ul>
  <p v-else class="py-4 text-gray-600">{{ empty }}</p>
</template>

<script setup>
import { computed } from 'vue'
import { formatMoney } from '@/utils/money'

const props = defineProps({
  rows: { type: Array, required: true }, // [{ label, note, amount }]
  empty: { type: String, default: 'Sin datos en este periodo.' },
})
const max = computed(() => Math.max(...props.rows.map(r => r.amount), 1))
</script>
