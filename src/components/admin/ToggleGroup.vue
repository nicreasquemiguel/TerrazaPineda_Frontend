<!-- A few options side by side, one chosen -->
<template>
  <div class="flex p-1 bg-gray-200 rounded-lg" role="group" :aria-label="label">
    <button
      v-for="(text, key) in options"
      :key="key"
      type="button"
      class="flex-1 px-4 text-sm font-semibold whitespace-nowrap rounded-md min-h-[40px]"
      :class="modelValue === key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-800 hover:text-black'"
      :aria-pressed="modelValue === key"
      @click="emit('update:modelValue', key)"
    >{{ text }}</button>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  options: { type: Object, required: true }, // { value: 'Text' }
  modelValue: { type: String, required: true },
})
const emit = defineEmits(['update:modelValue'])
</script>
