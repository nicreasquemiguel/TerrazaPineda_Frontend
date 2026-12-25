<!-- Choose the package (one) or the extras (several) of an event -->
<template>
  <FormDialog :title="title" :disabled="!options.length || unchanged" :save="() => save(chosen)" @close="emit('close')" @saved="emit('saved')">
    <p v-if="loading" class="py-8 text-center text-gray-700" role="status">Cargando...</p>
    <div v-else-if="failed" class="py-4 text-center">
      <p class="mb-3 text-gray-900">No pudimos cargar la lista.</p>
      <button type="button" class="btn-secondary" @click="load">Intentar de nuevo</button>
    </div>
    <p v-else-if="!options.length" class="py-8 text-center text-gray-700">No hay opciones disponibles.</p>
    <fieldset v-else class="space-y-2">
      <legend class="sr-only">{{ title }}</legend>
      <label v-for="o in options" :key="o.id" class="block relative cursor-pointer">
        <input v-model="chosen" :type="multiple ? 'checkbox' : 'radio'" name="option" :value="o.id" class="sr-only peer" />
        <span class="flex gap-3 items-center px-4 py-2.5 rounded-lg border-2 border-gray-300 min-h-[52px] peer-checked:border-primary-600 peer-checked:bg-primary-50 peer-focus-visible:ring-4 peer-focus-visible:ring-primary-300">
          <i class="w-4 text-primary-700 fa-solid" :class="isChosen(o) ? 'fa-check' : ''" aria-hidden="true"></i>
          <span class="flex-1 min-w-0">
            <span class="block font-semibold text-gray-900">{{ o.title || o.name }}</span>
            <span v-if="o.n_people" class="block text-sm text-gray-600">{{ o.n_people }} personas</span>
          </span>
          <span class="font-semibold text-gray-900">{{ formatMoney(o.price) }}</span>
        </span>
      </label>
    </fieldset>
  </FormDialog>
</template>

<script setup>
import { computed, ref } from 'vue'
import api from '@/services/api'
import FormDialog from '@/components/event/FormDialog.vue'
import { formatMoney } from '@/utils/money'

const props = defineProps({
  title: { type: String, required: true },
  url: { type: String, required: true },
  current: { type: [Array, Number, String], default: null }, // ids; an array means several can be chosen
  save: { type: Function, required: true },
})
const emit = defineEmits(['close', 'saved'])

const multiple = Array.isArray(props.current)
const chosen = ref(multiple ? [...props.current] : props.current)
const isChosen = (o) => multiple ? chosen.value.includes(o.id) : chosen.value === o.id
const unchanged = computed(() => String([chosen.value].flat().sort()) === String([props.current].flat().sort()))

const options = ref([])
const loading = ref(false)
const failed = ref(false)

async function load() {
  loading.value = true
  failed.value = false
  try {
    const { data } = await api.get(props.url)
    options.value = data.results || data
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}
load()
</script>
