<!-- What a payment costs with the platform's fee -->
<template>
  <dl class="p-3 mb-4 space-y-1.5 bg-gray-50 rounded-lg border border-gray-200">
    <div class="flex justify-between text-gray-700"><dt>Pago a tu evento</dt><dd>{{ formatMoney(amount) }}</dd></div>
    <div class="flex justify-between text-gray-700"><dt>Comisión de {{ platform }}</dt><dd>{{ formatMoney(fee) }}</dd></div>
    <div class="flex justify-between pt-1.5 font-semibold text-gray-900 border-t border-gray-200"><dt>Total</dt><dd>{{ formatMoney(total) }}</dd></div>
  </dl>
</template>

<script setup>
import { formatMoney } from '@/utils/money'

defineProps({
  platform: { type: String, required: true },
  amount: { type: [String, Number], required: true },
  fee: { type: Number, required: true },
  total: { type: Number, required: true },
})
</script>
