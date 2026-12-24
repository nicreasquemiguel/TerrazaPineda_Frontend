<!-- A native dialog: the browser keeps the focus inside, closes it with Esc and blocks the page behind -->
<template>
  <dialog
    ref="dialog"
    class="p-0 w-full bg-white rounded-2xl shadow-xl backdrop:bg-black/50 max-h-[90dvh] max-w-[calc(100vw-2rem)]"
    :class="wide ? 'sm:max-w-2xl' : 'sm:max-w-md'"
    :aria-labelledby="titleId"
    @cancel.prevent="emit('close')"
  >
    <div class="p-5 sm:p-6">
      <div class="flex gap-3 justify-between items-start mb-4">
        <h2 :id="titleId" class="text-xl font-bold text-gray-900">{{ title }}</h2>
        <button type="button" class="flex justify-center items-center -mt-2 -mr-2 w-11 h-11 text-gray-600 rounded-lg shrink-0 hover:bg-gray-100" aria-label="Cerrar" @click="emit('close')">
          <i class="text-lg fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
      <slot />
    </div>
  </dialog>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// Show it with v-if: it opens when it is created
defineProps({
  title: { type: String, required: true },
  wide: { type: Boolean, default: false },
})
const emit = defineEmits(['close'])

const dialog = ref(null)
const titleId = `dialog-${Math.random().toString(36).slice(2)}`

onMounted(() => dialog.value.showModal())
</script>
