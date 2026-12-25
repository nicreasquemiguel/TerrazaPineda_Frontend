<!-- Staff: choose whose event it is -->
<template>
  <FormDialog title="Cambiar cliente" :disabled="!chosen" :save="() => save(chosen)" @close="emit('close')" @saved="emit('saved')">
    <div>
      <label for="client-search" class="block mb-1.5 font-semibold text-gray-900">Buscar por nombre o correo</label>
      <input id="client-search" v-model.trim="query" type="search" autofocus autocomplete="off" class="px-3 w-full rounded-lg border border-gray-400 min-h-[44px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500" @input="searchSoon" @keydown.enter.prevent="search" />
    </div>
    <p v-if="failed" class="text-red-700" role="alert">No pudimos buscar. Revisa tu conexión e intenta de nuevo.</p>
    <p v-else-if="clients && !clients.length" class="py-4 text-center text-gray-700" role="status">No encontramos a nadie con ese dato.</p>
    <fieldset v-else-if="clients" class="space-y-2">
      <legend class="sr-only">Cliente</legend>
      <label v-for="u in clients" :key="u.id" class="block relative cursor-pointer">
        <input v-model="chosen" type="radio" name="client" :value="u.id" class="sr-only peer" />
        <span class="block px-4 py-2.5 rounded-lg border-2 border-gray-300 peer-checked:border-primary-600 peer-checked:bg-primary-50 peer-focus-visible:ring-4 peer-focus-visible:ring-primary-300">
          <span class="block font-semibold text-gray-900 break-words">{{ `${u.first_name || ''} ${u.last_name || ''}`.trim() || 'Sin nombre' }}</span>
          <span class="block text-sm text-gray-600 break-all">{{ u.email }}</span>
          <span v-if="u.phone" class="block text-sm text-gray-600">{{ u.phone }}</span>
        </span>
      </label>
    </fieldset>
  </FormDialog>
</template>

<script setup>
import { ref } from 'vue'
import api from '@/services/api'
import FormDialog from '@/components/event/FormDialog.vue'

defineProps({ save: { type: Function, required: true } })
const emit = defineEmits(['close', 'saved'])

const query = ref('')
const clients = ref(null)
const chosen = ref(null)
const failed = ref(false)
let timer

function searchSoon() {
  clearTimeout(timer)
  timer = setTimeout(search, 250)
}

async function search() {
  clearTimeout(timer)
  const q = query.value
  try {
    const { data } = await api.get('/api/users/list/', { params: { q } })
    if (q !== query.value) return // they kept typing
    failed.value = false
    clients.value = data
    if (!data.some(u => u.id === chosen.value)) chosen.value = null
  } catch {
    failed.value = true
  }
}
search()
</script>
