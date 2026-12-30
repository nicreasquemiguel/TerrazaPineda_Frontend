<!-- The client names the party and gets a link for the guests, who only see when and where it is -->
<template>
  <ShareCard :key="version" kind="confirmation" :booking-id="booking.id" :ready="!!invitation && !editing" again="Otra frase"
    :title="staff ? 'Invitación para tu cliente' : 'Invita a tu fiesta'"
    :intro="staff ? 'Créala y mándasela para que la comparta.' : 'Tus invitados verán la fecha, la hora y cómo llegar. Nada de tus pagos.'"
    :card-alt="`Invitación para el ${day} en Terraza Pineda`" filename="terraza-pineda-invitacion">
    <p v-if="loading" class="text-white/80" role="status">Cargando...</p>

    <form v-else-if="!invitation || editing" class="space-y-3" @submit.prevent="save">
      <div>
        <label for="invite-title" class="block mb-1 font-semibold">¿Qué celebran?</label>
        <input id="invite-title" v-model.trim="form.title" required maxlength="80" placeholder="Cumpleaños de mi hija" autocomplete="off" :class="INPUT" />
      </div>
      <div>
        <label for="invite-host" class="block mb-1 font-semibold">¿Quién invita?</label>
        <input id="invite-host" v-model.trim="form.host" required maxlength="60" placeholder="Luis y Ana" autocomplete="off" :class="INPUT" />
      </div>
      <div>
        <label for="invite-time" class="block mb-1 font-semibold">¿A qué hora empieza?</label>
        <input id="invite-time" v-model="form.starts_at" type="time" required :class="INPUT" />
      </div>
      <p v-if="error" class="p-3 font-semibold text-red-900 bg-red-100 rounded-lg" role="alert">{{ error }}</p>
      <button type="submit" class="w-full btn-primary" :disabled="saving">
        {{ saving ? 'Guardando...' : invitation ? 'Guardar cambios' : 'Crear invitación' }}
      </button>
      <button v-if="invitation" type="button" class="w-full btn-on-dark" @click="editing = false">Cancelar</button>
    </form>

    <template v-else>
      <p class="text-xl font-extrabold break-words">{{ invitation.title }}</p>
      <div class="flex gap-2 mt-3">
        <a :href="`/invitacion/${invitation.token}`" target="_blank" class="flex-1 px-3 btn-on-dark"><i class="fa-regular fa-eye" aria-hidden="true"></i>Verla</a>
        <button type="button" class="flex-1 px-3 btn-on-dark" @click="edit"><i class="fa-solid fa-pen" aria-hidden="true"></i>Cambiarla</button>
      </div>
      <ShareMessage class="mt-4" title="Mándala a tus invitados" :message="message" :phone="phone" />
    </template>
  </ShareCard>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import ShareCard from '@/components/event/ShareCard.vue'
import ShareMessage from '@/components/event/ShareMessage.vue'
import { SITE } from '@/data/pages'
import api from '@/services/api'
import { formatTimeAmPm } from '@/stores/venueConfig'
import { bookingLabel, eventDay, isImported } from '@/utils/bookings'
import { VENUE_ADDRESS, clientPhone } from '@/utils/contact'

const INPUT = 'px-3 w-full text-base text-gray-900 bg-white rounded-lg border-gray-300 min-h-[44px] focus:ring-2 focus:ring-primary-400'

const props = defineProps({
  booking: { type: Object, required: true },
  staff: { type: Boolean, default: false },
})

const path = `/api/bookings/bookings/${props.booking.id}/invitation/`
const invitation = ref(null)
const loading = ref(true)
const editing = ref(false)
const saving = ref(false)
const error = ref('')
const version = ref(0) // a changed invitation needs a new picture
const form = ref({
  title: '',
  host: hostName(props.booking),
  starts_at: props.booking.start_datetime.slice(11, 16),
})

// Bookings that staff made for someone without an account don't say who the client is
function hostName(b) {
  if (isImported(b)) return bookingLabel(b).slice(0, 60)
  return b.user?.is_staff ? '' : b.user?.first_name || ''
}

const day = computed(() => eventDay(props.booking, 'numeric'))
const phone = computed(() => (props.staff ? clientPhone(props.booking) : ''))
const message = computed(() => [
  `🎉 ${invitation.value.title}`,
  `⏰ ${day.value.replace(/^./, (letter) => letter.toUpperCase())}, ${formatTimeAmPm(invitation.value.starts_at || props.booking.start_datetime.slice(11, 16))}`,
  `📍 Terraza Pineda, ${VENUE_ADDRESS}`,
  `Mira la invitación: ${SITE}/invitacion/${invitation.value.token}`,
].join('\n'))

onMounted(async () => {
  try {
    invitation.value = (await api.get(path)).data || null
  } catch {
    // The form shows, and saving says what is wrong
  } finally {
    loading.value = false
  }
})

function edit() {
  form.value = { title: invitation.value.title, host: invitation.value.host, starts_at: (invitation.value.starts_at || form.value.starts_at).slice(0, 5) }
  error.value = ''
  editing.value = true
}

async function save() {
  saving.value = true
  error.value = ''
  try {
    invitation.value = (await api.put(path, form.value)).data
    editing.value = false
    version.value++
  } catch (e) {
    const reasons = e.response?.status === 400 && Object.values(e.response.data).flat()
    error.value = reasons?.[0] || 'No se pudo guardar. Intenta de nuevo.'
  } finally {
    saving.value = false
  }
}
</script>
