<!-- Asks for one text: a coupon code, or the reason to cancel or reject -->
<template>
  <FormDialog :title="title" :action="action" :danger="danger" :save="() => save(text)" @close="emit('close')" @saved="emit('saved')">
    <slot />
    <div>
      <label for="dialog-text" class="block mb-1.5 font-semibold text-gray-900">{{ label }}</label>
      <textarea v-if="long" id="dialog-text" v-model.trim="text" rows="3" required class="px-3 py-2.5 w-full rounded-lg border border-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"></textarea>
      <input v-else id="dialog-text" v-model.trim="text" type="text" required autocomplete="off" class="px-3 w-full rounded-lg border border-gray-400 min-h-[44px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500" />
    </div>
  </FormDialog>
</template>

<script setup>
import { ref } from 'vue'
import FormDialog from '@/components/event/FormDialog.vue'

defineProps({
  title: { type: String, required: true },
  label: { type: String, required: true },
  action: { type: String, required: true },
  long: { type: Boolean, default: false },
  danger: { type: Boolean, default: false },
  save: { type: Function, required: true },
})
const emit = defineEmits(['close', 'saved'])

const text = ref('')
</script>
