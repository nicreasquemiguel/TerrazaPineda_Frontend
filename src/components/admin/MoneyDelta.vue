<template>
  <span v-if="previous">
    <span v-if="percent" class="font-semibold" :class="percent < 0 ? 'text-red-700' : 'text-green-800'">{{ Math.abs(percent) }}% {{ percent < 0 ? 'menos' : 'más' }}</span>
    <span v-else class="font-semibold">Igual</span>
    que {{ than }} ({{ formatMoney(previous) }})
  </span>
  <span v-else>Sin pagos {{ than }}</span>
</template>

<script setup>
import { computed } from 'vue'
import { formatMoney } from '@/utils/money'

const props = defineProps({
  current: { type: Number, required: true },
  previous: { type: Number, required: true },
  than: { type: String, required: true },
})
const percent = computed(() => Math.round(((props.current - props.previous) / props.previous) * 100))
</script>
