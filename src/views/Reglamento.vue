<template>
  <div class="min-h-screen bg-gray-50">
    <div class="px-4 pt-8 pb-10 mx-auto max-w-2xl">
      <!-- Logo -->
      <div class="flex justify-center mb-4">
        <img src="/tp.svg" alt="Logo Terraza Pineda" class="w-auto h-16" />
      </div>
      <!-- Título principal con gradiente en "General" -->
      <h1 class="mb-2 text-4xl font-extrabold text-center">
        <span class="text-gray-900">Reglamento</span>
        <span
          class="text-brand"
        >
          General
        </span>
      </h1>
      <!-- Subtítulo -->
      <h2 class="mb-8 text-lg font-semibold text-center text-gray-500">
        Reglamento General – Renta de Terraza / Salón de Eventos
      </h2>
      <p v-if="loading" class="py-10 text-center text-gray-600">Cargando reglamento…</p>
      <div v-else-if="error" class="py-10 text-center" role="alert">
        <p class="mb-4 text-gray-800">No pudimos cargar el reglamento. Revisa tu conexión.</p>
        <button type="button" class="btn-secondary" @click="loadRules">Reintentar</button>
      </div>
      <p v-else-if="!rules.length" class="py-10 text-center text-gray-700">Escríbenos por WhatsApp para conocer el reglamento.</p>
      <div v-else class="space-y-6">
        <div
          v-for="(rule, idx) in rules"
          :key="idx"
          class="flex gap-3 p-5 bg-white rounded-xl shadow"
        >
          <div v-if="rule.icon" class="flex items-start text-2xl text-primary-600">
            <i :class="rule.icon" aria-hidden="true"></i>
          </div>
          <div class="min-w-0">
            <h2 class="mb-1 text-lg font-bold">
              {{ idx + 1 }}. {{ rule.title }}
            </h2>
            <div class="text-gray-700 break-words whitespace-pre-line">{{ fillRuleValues(rule.description, venueConfigStore) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import api from '@/services/api'
import { DEFAULT_RULES } from '@/data/defaultRules'
import { useVenueConfigStore } from '@/stores/venueConfig'
import { fillRuleValues } from '@/utils/rules'

const venueConfigStore = useVenueConfigStore()

const rules = ref([])
const loading = ref(true)
const error = ref(false)

async function loadRules() {
  loading.value = true
  error.value = false
  try {
    const [{ data }] = await Promise.all([
      api.get('/api/bookings/rules/?limit=100'),
      venueConfigStore.fetchConfig(), // never rejects; keeps the default values
    ])
    rules.value = data.results ?? data
  } catch (err) {
    if (err.response?.status === 404) rules.value = DEFAULT_RULES // the server isn't updated yet
    else error.value = true
  } finally {
    loading.value = false
  }
}
loadRules()
</script>
