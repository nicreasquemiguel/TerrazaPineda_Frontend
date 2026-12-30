<!-- Payments per month: one column each, with the peak and the current month labeled -->
<template>
  <figure>
    <div class="flex gap-2">
      <div class="flex flex-col justify-between w-10 h-48 text-xs text-gray-600 tabular-nums" aria-hidden="true">
        <span v-for="tick in ticks" :key="tick" class="flex justify-end items-center h-0">{{ short(tick) }}</span>
      </div>
      <div class="relative flex-1 min-w-0">
        <div class="flex absolute inset-x-0 top-0 flex-col justify-between h-48" aria-hidden="true">
          <span v-for="tick in ticks" :key="tick" class="h-0 border-t border-gray-200"></span>
        </div>
        <ul class="flex relative">
          <li
            v-for="(row, i) in rows"
            :key="row.month"
            class="relative flex-1 min-w-0 group focus-visible:outline-offset-0"
            tabindex="0"
            :aria-label="`${row.long}: ${formatMoney(row.amount)}`"
          >
            <div class="flex flex-col justify-end items-center h-48">
              <span v-if="row.labeled" class="relative z-10 px-0.5 mb-1 text-xs font-semibold text-gray-900 whitespace-nowrap rounded bg-white/90" :class="{ 'self-start': i === 0, 'self-end': i === rows.length - 1, 'max-sm:hidden': row.crowded }">{{ short(row.amount) }}</span>
              <span class="w-3/5 rounded-t max-w-[24px] bg-primary-500 group-hover:bg-primary-700 group-focus:bg-primary-700" :style="{ height: `${row.height}%`, minHeight: row.amount ? '2px' : 0 }"></span>
            </div>
            <span class="block pt-1.5 text-xs text-center text-gray-600" aria-hidden="true"><span class="sm:hidden">{{ row.short[0].toUpperCase() }}</span><span class="max-sm:hidden">{{ row.short }}</span></span>
            <span
              class="hidden absolute bottom-full z-10 px-3 py-2 mb-1 text-sm whitespace-nowrap bg-gray-900 rounded-lg shadow-lg pointer-events-none group-hover:block group-focus:block"
              :class="i < 2 ? 'left-0' : i > rows.length - 3 ? 'right-0' : 'left-1/2 -translate-x-1/2'"
              aria-hidden="true"
            >
              <strong class="block text-white">{{ formatMoney(row.amount) }}</strong>
              <span class="text-gray-200">{{ row.long }}</span>
            </span>
          </li>
        </ul>
      </div>
    </div>
    <details class="mt-4 text-sm">
      <summary class="inline-flex items-center font-semibold cursor-pointer min-h-[44px] text-primary-700">Ver como tabla</summary>
      <table class="w-full max-w-sm">
        <thead><tr class="text-left text-gray-600"><th class="py-1 font-medium">Mes</th><th class="py-1 font-medium text-right">Cobrado</th></tr></thead>
        <tbody>
          <tr v-for="row in rows" :key="row.month" class="border-t border-gray-200">
            <td class="py-1.5 first-letter:uppercase">{{ row.long }}</td>
            <td class="py-1.5 text-right tabular-nums">{{ formatMoney(row.amount) }}</td>
          </tr>
        </tbody>
      </table>
    </details>
  </figure>
</template>

<script setup>
import { computed } from 'vue'
import { formatMoney } from '@/utils/money'
import { parseDay } from '@/utils/dates'

const props = defineProps({
  months: { type: Array, required: true }, // [{ month: '2026-12', amount: 1000 }], oldest first
})

const short = (n) => (n >= 10000 ? `$${Number((n / 1000).toFixed(1))}k` : formatMoney(Math.round(n)))

// Round top of the scale: 1, 2, 4 or 10 times a power of ten
const top = computed(() => {
  const max = Math.max(...props.months.map(m => m.amount), 1000)
  const power = 10 ** Math.floor(Math.log10(max))
  return [1, 2, 4, 10].map(n => n * power).find(n => n >= max)
})
const ticks = computed(() => [1, 0.75, 0.5, 0.25, 0].map(n => n * top.value))

const rows = computed(() => {
  const peak = Math.max(...props.months.map(m => m.amount))
  return props.months.map(({ month, amount }, i) => {
    const date = parseDay(`${month}-01`)
    const isCurrent = i === props.months.length - 1
    return {
      month,
      amount,
      height: (amount / top.value) * 100,
      labeled: amount > 0 && (isCurrent || amount === peak),
      crowded: !isCurrent && i > props.months.length - 4, // on phones it would touch the one of the current month
      short: date.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '').slice(0, 3),
      long: date.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }) + (isCurrent ? ' (en curso)' : ''),
    }
  })
})
</script>
