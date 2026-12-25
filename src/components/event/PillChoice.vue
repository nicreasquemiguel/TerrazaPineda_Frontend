<!-- Two or three options side by side, one chosen -->
<template>
  <fieldset class="mb-4">
    <legend class="mb-2 font-semibold text-gray-900">{{ label }}</legend>
    <div class="flex gap-2">
      <label v-for="(text, key) in options" :key="key" class="relative flex-1 cursor-pointer">
        <input type="radio" :name="label" :value="key" :checked="key === modelValue" class="sr-only peer" @change="emit('update:modelValue', key)" />
        <span class="flex justify-center items-center px-2 h-full font-semibold text-center text-gray-800 rounded-xl border-2 border-gray-300 min-h-[44px] peer-checked:border-primary-600 peer-checked:bg-primary-50 peer-checked:text-primary-800 peer-focus-visible:ring-4 peer-focus-visible:ring-primary-300">{{ text }}</span>
      </label>
    </div>
  </fieldset>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  options: { type: Object, required: true }, // { value: 'Text' }
  modelValue: { type: String, required: true },
})
const emit = defineEmits(['update:modelValue'])
</script>
