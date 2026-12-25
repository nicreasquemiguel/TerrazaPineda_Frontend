<template>
  <div class="flex flex-1 justify-center items-center px-4 py-12 min-h-[70vh]">
    <div class="p-8 w-full max-w-md text-center bg-white rounded-3xl shadow-2xl">
      <img src="/tp.svg" alt="" class="mx-auto mb-4 w-16 h-16" />

      <p v-if="loading" class="py-8 text-gray-500" role="status">Buscando tu reserva...</p>

      <template v-else-if="booking">
        <h1 class="text-2xl font-extrabold text-gray-900">Tu reserva te espera</h1>
        <p class="mt-3 text-gray-600">
          {{ booking.venue }}<br />
          <span class="text-lg font-bold text-primary-700">{{ day }}</span>
        </p>

        <p v-if="isStaff" class="p-4 mt-6 text-sm rounded-xl bg-accent-50 text-accent-800">
          Este enlace es para tu cliente. Envíaselo por WhatsApp.
        </p>

        <template v-else-if="user">
          <button type="button" @click="claim" :disabled="saving" class="btn-primary mt-6 w-full disabled:opacity-60">
            {{ saving ? 'Agregando...' : 'Agregar a mi cuenta' }}
          </button>
          <p class="mt-4 text-sm text-gray-500 break-words">
            Entraste como {{ user.email }}.
            <button type="button" @click="authStore.logout()" class="py-2 font-semibold underline text-primary-700">Usar otra cuenta</button>
          </p>
        </template>

        <template v-else>
          <p class="mt-4 text-sm text-gray-500">Crea tu cuenta o inicia sesión para guardarla y seguir tu evento.</p>
          <router-link :to="{ path: '/registrar', query: backHere }" class="btn-primary mt-6 w-full">Crear cuenta</router-link>
          <router-link :to="{ path: '/login', query: backHere }" class="btn-secondary mt-3 w-full">Ya tengo cuenta</router-link>
        </template>
      </template>

      <template v-else>
        <h1 class="text-2xl font-extrabold text-gray-900">{{ used ? 'Este enlace ya se usó' : 'No pudimos abrir el enlace' }}</h1>
        <p class="mt-3 text-gray-600">{{ error }}</p>
        <button v-if="canRetry" type="button" @click="load" class="btn-primary mt-6 w-full">Intentar de nuevo</button>
        <router-link v-if="used && !user" :to="{ path: '/login', query: backHere }" class="btn-primary mt-6 w-full">Iniciar sesión</router-link>
        <a :href="WHATSAPP_URL" target="_blank" rel="noopener" class="btn-secondary mt-3 w-full">Escribir por WhatsApp</a>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import api from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { WHATSAPP_URL } from '@/utils/contact'
import { parseDay } from '@/utils/dates'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()

const url = `/api/bookings/claim/${encodeURIComponent(route.params.token)}/`
const backHere = { next: route.fullPath }

const booking = ref(null)
const loading = ref(true)
const saving = ref(false)
const used = ref(false)
const canRetry = ref(false)
const error = ref('')

const user = computed(() => authStore.isAuthenticated && authStore.user)
const isStaff = computed(() => !!user.value && user.value.is_staff)
const day = computed(() => parseDay(booking.value.date)
  .toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))

function showError(e) {
  booking.value = null
  used.value = e.response?.status === 410
  canRetry.value = ![404, 410].includes(e.response?.status)
  if (used.value) error.value = 'Si la reserva es tuya, inicia sesión con la cuenta donde la agregaste.'
  else error.value = canRetry.value ? 'Revisa tu conexión e intenta de nuevo.' : e.response.data.detail
}

async function load() {
  loading.value = true
  try {
    const { data } = await api.get(url)
    if (data.booking_id) return router.replace(`/detalle-reserva/${data.booking_id}`) // already theirs
    booking.value = data
  } catch (e) {
    showError(e)
  } finally {
    loading.value = false
  }
}

async function claim() {
  saving.value = true
  try {
    const { data } = await api.post(url)
    toast.success('Tu reserva ya está en tu cuenta')
    router.replace(`/detalle-reserva/${data.booking_id}`)
  } catch (e) {
    showError(e)
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>
