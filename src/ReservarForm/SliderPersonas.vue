<template>
  <div class="w-full">
    <!-- Amenities -->
    <h3 class="mb-3 text-base font-bold text-center text-gray-700">Todos los paquetes incluyen</h3>
    <ul class="flex flex-wrap gap-x-5 gap-y-2 justify-center mb-6 text-sm text-gray-700">
      <li v-for="amenity in amenities" :key="amenity.icon" class="flex gap-1.5 items-center">
        <Icon :icon="amenity.icon" class="w-5 h-5 text-primary-600" aria-hidden="true" />
        {{ amenity.label }}
      </li>
    </ul>

    <p v-if="loading" class="py-8 text-center text-gray-600">Cargando paquetes...</p>
    <div v-else-if="error" class="py-8 text-center" role="alert">
      <p class="mb-3 text-gray-700">No pudimos cargar los paquetes.</p>
      <button type="button" class="btn-secondary" @click="fetchPaquetes">Reintentar</button>
    </div>
    <fieldset v-else>
      <legend class="sr-only">Paquete</legend>
      <div class="grid grid-cols-2 gap-3 sm:gap-4">
        <label v-for="paquete in paquetes" :key="paquete.id" class="relative cursor-pointer">
          <input
            type="radio"
            name="radio-paquete"
            class="sr-only peer"
            :value="paquete.id"
            :checked="paquete.id === modelValue?.id"
            @change="emit('update:modelValue', paquete)"
          />
          <div class="p-4 h-full bg-white rounded-xl border-2 border-gray-200 transition-colors hover:border-primary-400 peer-checked:border-primary-600 peer-checked:bg-primary-50 peer-focus-visible:ring-4 peer-focus-visible:ring-primary-300">
            <div class="pr-7 font-semibold text-gray-900">{{ paquete.title }}</div>
            <div class="text-sm text-gray-600">{{ paquete.n_people }} personas</div>
            <div class="mt-2 text-xl font-extrabold text-primary-600">{{ formatMoney(paquete.price) }}</div>
          </div>
          <Icon icon="mdi:check-circle" class="hidden absolute top-3 right-3 w-6 h-6 peer-checked:block text-primary-600" aria-hidden="true" />
        </label>
      </div>
    </fieldset>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/services/api'
import { Icon } from '@iconify/vue'
import { useVenueConfigStore, formatTimeAmPm } from '@/stores/venueConfig'
import { formatMoney } from '@/utils/money'

const props = defineProps({
  modelValue: { type: Object, default: null },
})
const emit = defineEmits(['update:modelValue'])

const venueConfigStore = useVenueConfigStore()
const amenities = computed(() => [
  { icon: 'mdi:table-chair', label: 'Mobiliario' },
  { icon: 'mdi:clock-outline', label: `${formatTimeAmPm(venueConfigStore.openTime)} a ${formatTimeAmPm(venueConfigStore.closeTime)}` },
  { icon: 'mdi:waves', label: 'Alberca climatizada' },
  { icon: 'mdi:wifi', label: 'Wifi' },
  { icon: 'mdi:grill', label: 'Asador' },
])

const paquetes = ref([])
const loading = ref(true)
const error = ref(false)

const fetchPaquetes = async () => {
  loading.value = true
  error.value = false
  try {
    const res = await api.get('/api/bookings/packages/?limit=100')
    paquetes.value = Array.isArray(res.data) ? res.data : (res.data.results || [])
    // Keep the package already chosen (with its current price); start on the first one otherwise
    const chosen = paquetes.value.find(p => p.id === props.modelValue?.id) || paquetes.value[0]
    if (chosen) emit('update:modelValue', chosen)
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

onMounted(fetchPaquetes)
</script>
