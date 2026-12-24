<template>
  <div class="w-full max-w-md">
    <label for="event-description" class="block mb-1 font-semibold text-gray-700">Cuéntanos de tu evento</label>
    <div :class="['relative rounded-xl border-2 transition-all', isFocused ? 'border-primary-600 shadow-md' : 'border-gray-300']">
      <textarea
        id="event-description"
        aria-describedby="event-description-help"
        v-model="inputValue"
        :maxlength="maxLength"
        rows="4"
        class="p-3 pb-8 w-full text-gray-800 bg-transparent rounded-xl outline-none resize-none"
        @focus="isFocused = true"
        @blur="isFocused = false"
        @input="onInput"
        placeholder="Tipo de evento, música, peticiones especiales..."
      />
      <div class="absolute bottom-2 left-3 text-xs text-gray-600 select-none">
        {{ inputValue.length }}/{{ maxLength }}
      </div>
      <div class="absolute bottom-2 right-3 text-xs" :class="inputValue.length < minLength ? 'text-gray-600' : 'text-green-700'">
        <template v-if="inputValue.length < minLength">
          Faltan {{ minLength - inputValue.length }}
        </template>
        <template v-else>
          ✓
        </template>
      </div>
    </div>
    <div id="event-description-help" class="mt-1 text-xs text-gray-600">Mínimo {{ minLength }} caracteres. Por ejemplo: “Cumpleaños de mi hija, 40 personas”.</div>
  </div>
</template>

<script setup>
import { ref, watch, defineEmits, defineProps } from 'vue'

const props = defineProps({
  modelValue: String,
  minLength: {
    type: Number,
    required: true
  },
  maxLength: {
    type: Number,
    default: 300
  }
})
const emit = defineEmits(['update:modelValue'])
const inputValue = ref(props.modelValue || '')
const isFocused = ref(false)

watch(() => props.modelValue, (val) => {
  if (val !== inputValue.value) inputValue.value = val || ''
})

function onInput(e) {
  emit('update:modelValue', inputValue.value)
}
</script>

<style scoped>
textarea::-webkit-input-placeholder { color: #6b7280; }
textarea:-moz-placeholder { color: #6b7280; }
textarea::-moz-placeholder { color: #6b7280; }
textarea:-ms-input-placeholder { color: #6b7280; }
</style> 