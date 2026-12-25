<!-- Staff: add a charge or a discount to an event -->
<template>
  <FormDialog :title="title" action="Agregar" :save="() => save({ description, amount: Number(amount) })" @close="emit('close')" @saved="emit('saved')">
    <div>
      <label for="line-description" class="block mb-1.5 font-semibold text-gray-900">Descripción</label>
      <input id="line-description" v-model.trim="description" type="text" required maxlength="200" autocomplete="off" aria-describedby="line-help" class="px-3 w-full rounded-lg border border-gray-400 min-h-[44px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500" />
      <p id="line-help" class="mt-1 text-sm text-gray-600">El cliente la ve junto a su total. Por ejemplo: {{ example }}.</p>
    </div>
    <div>
      <label for="line-amount" class="block mb-1.5 font-semibold text-gray-900">Monto</label>
      <div class="relative">
        <span class="absolute left-3 top-1/2 text-gray-600 -translate-y-1/2" aria-hidden="true">$</span>
        <input id="line-amount" v-model="amount" type="number" inputmode="decimal" step="0.01" min="0.01" required class="pr-3 pl-8 w-full rounded-lg border border-gray-400 min-h-[44px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500" />
      </div>
    </div>
  </FormDialog>
</template>

<script setup>
import { ref } from 'vue'
import FormDialog from '@/components/event/FormDialog.vue'

defineProps({
  title: { type: String, required: true },
  example: { type: String, required: true },
  save: { type: Function, required: true },
})
const emit = defineEmits(['close', 'saved'])

const description = ref('')
const amount = ref('')
</script>
