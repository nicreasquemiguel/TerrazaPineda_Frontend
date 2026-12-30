<!-- A dialog that saves something. If the server refuses, it stays open and says why -->
<template>
  <AppDialog :title="title" @close="emit('close')">
    <form ref="form" class="flex flex-col gap-4" @submit.prevent="submit">
      <slot />
      <p v-if="error" class="p-3 font-medium text-red-800 bg-red-50 rounded-lg" role="alert">{{ error }}</p>
      <!-- Always in view, also when the list above is long -->
      <div class="flex sticky bottom-0 gap-2 justify-end pt-3 pb-5 -mb-5 bg-white sm:pb-6 sm:-mb-6">
        <button type="button" class="text-gray-800 bg-white border-gray-300 btn hover:bg-gray-50" @click="emit('close')">{{ danger ? 'Volver' : 'Cancelar' }}</button>
        <button type="submit" :class="danger ? 'btn text-white bg-red-700 hover:bg-red-800' : 'btn-primary'" :disabled="busy || disabled">{{ busy ? 'Guardando...' : action }}</button>
      </div>
    </form>
  </AppDialog>
</template>

<script setup>
import { nextTick, ref } from 'vue'
import AppDialog from '@/components/admin/AppDialog.vue'

const props = defineProps({
  title: { type: String, required: true },
  action: { type: String, default: 'Guardar' },
  danger: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  save: { type: Function, required: true }, // async: does the request
  reason: { type: Function, default: err => err.response?.data?.detail }, // what to say when it is refused
})
const emit = defineEmits(['close', 'saved'])

const form = ref(null)
const busy = ref(false)
const error = ref('')

async function submit() {
  busy.value = true
  error.value = ''
  try {
    await props.save()
    emit('saved')
  } catch (err) {
    error.value = props.reason(err) || 'No se pudo guardar. Revisa tu conexión e intenta de nuevo.'
    await nextTick()
    form.value.closest('dialog').scrollTo(0, 10000) // in a long form the message is under the buttons
  } finally {
    busy.value = false
  }
}
</script>
