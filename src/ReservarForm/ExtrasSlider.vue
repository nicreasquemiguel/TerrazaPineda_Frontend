<template>
  <div class="w-full">
    <p v-if="loading" class="py-8 text-center text-gray-600">Cargando extras...</p>
    <div v-else-if="error" class="py-8 text-center" role="alert">
      <p class="mb-3 text-gray-700">No pudimos cargar los extras.</p>
      <button type="button" class="btn-secondary" @click="fetchExtras">Reintentar</button>
    </div>
    <p v-else-if="!extras.length" class="py-8 text-center text-gray-600">No hay extras disponibles por ahora. Puedes continuar.</p>
    <fieldset v-else class="flex flex-col gap-3">
      <legend class="sr-only">Servicios extra</legend>
      <label v-for="extra in extras" :key="extra.id" class="relative cursor-pointer">
        <input
          type="checkbox"
          name="checkbox-extras"
          class="sr-only peer"
          :value="extra.id"
          :checked="modelValue.includes(extra.id)"
          @change="toggle(extra.id)"
        />
        <div class="flex gap-3 items-center p-4 pr-14 bg-white rounded-xl border-2 border-gray-200 transition-colors hover:border-primary-400 peer-checked:border-primary-600 peer-checked:bg-primary-50 peer-focus-visible:ring-4 peer-focus-visible:ring-primary-300">
          <Icon v-if="extra.icon" :icon="extra.icon" class="w-7 h-7 shrink-0 text-primary-600" aria-hidden="true" />
          <div class="flex-1 min-w-0">
            <div class="font-semibold text-gray-900">{{ extra.name }}</div>
            <div v-if="extra.description" class="text-sm text-gray-600">{{ extra.description }}</div>
          </div>
          <div class="font-bold text-primary-600">+{{ formatMoney(extra.price) }}</div>
        </div>
        <span class="absolute right-4 top-1/2 w-6 h-6 rounded-md border-2 border-gray-400 -translate-y-1/2 peer-checked:hidden" aria-hidden="true"></span>
        <Icon icon="mdi:checkbox-marked" class="hidden absolute right-3.5 top-1/2 w-7 h-7 -translate-y-1/2 peer-checked:block text-primary-600" aria-hidden="true" />
      </label>
    </fieldset>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/api'
import { Icon } from '@iconify/vue'
import { formatMoney } from '@/utils/money'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:modelValue'])

const extras = ref([])
const loading = ref(true)
const error = ref(false)

const fetchExtras = async () => {
  loading.value = true
  error.value = false
  try {
    const res = await api.get('/api/bookings/extras/?limit=100')
    extras.value = Array.isArray(res.data) ? res.data : (res.data.results || [])
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

function toggle(id) {
  const selected = props.modelValue.includes(id)
    ? props.modelValue.filter(other => other !== id)
    : [...props.modelValue, id]
  emit('update:modelValue', selected)
}

onMounted(fetchExtras)
</script>
