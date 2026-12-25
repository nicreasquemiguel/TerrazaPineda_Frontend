<!-- While a whole page loads -->
<template>
  <div class="py-16 text-center" role="status">
    <TpMark class="mx-auto w-12 text-gray-900 animate-pulse" />
    <p class="mt-4 text-gray-700">{{ text }}</p>
  </div>
</template>

<script setup>
import TpMark from '@/components/TpMark.vue'

defineProps({ text: { type: String, required: true } })
</script>
