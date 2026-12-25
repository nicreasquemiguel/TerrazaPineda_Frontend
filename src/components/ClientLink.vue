<template>
  <!-- For staff: brings the booking into the account the client creates or already has -->
  <div class="p-3 mt-3 rounded-xl border bg-primary-50 border-primary-100">
    <p class="text-xs text-gray-600">
      Este cliente todavía no tiene cuenta. Envíale un enlace para que vea su reserva en la suya.
    </p>

    <p v-if="isImported" class="mt-2 text-xs font-semibold text-accent-700">
      Viene de Google Calendar: antes de enviarlo, revisa el paquete, el precio y los pagos. El cliente también verá las notas.
    </p>

    <button v-if="!link" type="button" @click="createLink" :disabled="loading"
      class="btn-primary mt-3 w-full text-sm disabled:opacity-60">
      {{ loading ? 'Creando enlace...' : 'Crear enlace para el cliente' }}
    </button>

    <template v-else>
      <p class="p-3 mt-3 text-xs text-gray-700 whitespace-pre-line break-words bg-white rounded-lg border border-gray-200">{{ message }}</p>
      <div class="flex gap-2 mt-3">
        <a :href="whatsappLink(phone, message)" target="_blank" rel="noopener" class="btn-primary flex-1 text-sm">
          <i class="mr-2 fa-brands fa-whatsapp"></i>WhatsApp
        </a>
        <button type="button" @click="copyLink" class="btn-secondary flex-1 text-sm">Copiar enlace</button>
      </div>
      <p class="mt-2 text-xs text-gray-500">Funciona una sola vez y vence en 30 días.</p>
    </template>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useToast } from 'vue-toastification'
import api from '@/services/api'
import { findPhone, whatsappLink } from '@/utils/contact'
import { parseDay } from '@/utils/dates'

const props = defineProps({ booking: { type: Object, required: true } })
const toast = useToast()
const link = ref('')
const loading = ref(false)

// Imported bookings belong to staff: the client's details are only in the notes
const isImported = computed(() => props.booking.description?.startsWith('[GCal]\n'))
const phone = computed(() =>
  isImported.value || props.booking.user.is_staff ? findPhone(props.booking.description) : props.booking.user.phone)

const message = computed(() => {
  const day = parseDay(props.booking.start_datetime.slice(0, 10))
    .toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const greeting = isImported.value || props.booking.user.is_staff ? 'Hola' : `Hola, ${props.booking.user.first_name}`
  return `${greeting}. Aquí está tu reserva en Terraza Pineda para el ${day}. ` +
    `Entra o crea tu cuenta para verla cuando quieras:\n${link.value}`
})

async function createLink() {
  loading.value = true
  try {
    const { data } = await api.post(`/api/bookings/bookings/${props.booking.id}/claim_link/`)
    link.value = `${window.location.origin}/vincular/${data.token}`
  } catch (e) {
    toast.error(e.response?.data?.detail || 'No se pudo crear el enlace. Intenta de nuevo.')
  } finally {
    loading.value = false
  }
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(link.value)
    toast.success('Enlace copiado')
  } catch {
    toast.error('No se pudo copiar. Mantén presionado el enlace para copiarlo.')
  }
}
</script>
