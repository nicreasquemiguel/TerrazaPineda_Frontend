<template>
  <component
    :is="to ? 'router-link' : 'div'"
    :to="to || undefined"
    class="block p-3.5 min-w-0 bg-white rounded-xl border border-gray-200 sm:p-5"
    :class="to ? 'transition-colors hover:border-primary-600' : ''"
  >
    <div class="text-sm text-gray-600">{{ label }}</div>
    <div class="mt-1 text-2xl font-bold tracking-tight text-gray-900 break-words sm:text-3xl first-letter:uppercase">{{ value }}</div>
    <div v-if="$slots.default" class="mt-1 text-sm text-gray-600"><slot /></div>
  </component>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  to: { type: [String, Object], default: null },
})
</script>
