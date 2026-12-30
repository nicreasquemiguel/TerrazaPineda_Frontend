<!-- The periods the money pages can show -->
<template>
  <div class="flex flex-wrap p-1 w-full bg-gray-200 rounded-lg sm:w-auto" role="group" aria-label="Periodo">
    <button
      v-for="(label, key) in PERIODS"
      :key="key"
      type="button"
      class="flex-1 px-1.5 text-sm font-semibold whitespace-nowrap rounded-md min-h-[40px] sm:px-3"
      :class="modelValue === key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-800 hover:text-black'"
      :aria-pressed="modelValue === key"
      @click="emit('update:modelValue', key)"
    >{{ label }}</button>
  </div>
</template>

<script setup>
const PERIODS = { month: 'Este mes', last_month: 'Mes pasado', quarter: '3 meses', year: 'Este año' }

defineProps({ modelValue: { type: String, required: true } })
const emit = defineEmits(['update:modelValue'])
</script>
