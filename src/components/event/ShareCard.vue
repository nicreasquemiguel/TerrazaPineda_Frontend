<!-- The picture a client shares: the invitation to their event, or their review -->
<template>
  <section class="p-5 text-white bg-gradient-to-br to-black rounded-2xl shadow-lg from-primary-900">
    <div class="flex gap-4 justify-between items-start mb-4">
      <div>
        <h2 class="mb-1 text-lg font-bold">{{ title }}</h2>
        <p class="text-white/80">{{ intro }}</p>
      </div>
      <TpMark class="h-12 shrink-0" />
    </div>

    <button v-if="!card" type="button" class="w-full btn-primary disabled:opacity-60" :disabled="loading" @click="create">
      {{ loading ? 'Creando tarjeta...' : 'Crear tarjeta' }}
    </button>

    <template v-else>
      <img :src="card.url" :alt="cardAlt" class="mx-auto w-full rounded-xl shadow-md max-w-[260px]" width="1080" height="1920" />

      <div class="flex flex-col gap-2 mt-4">
        <button v-if="canShareFiles" type="button" class="w-full btn-primary" @click="shareImage">
          <i class="mr-2 fa-solid fa-share-nodes" aria-hidden="true"></i>Compartir imagen
        </button>
        <p v-if="canShareFiles" class="text-sm text-center text-white/80">En WhatsApp, tu estado, Instagram o Facebook.</p>
        <div class="flex gap-2">
          <button type="button" :class="canShareFiles ? QUIET : 'flex-1 btn-primary'" @click="saveImage">
            <i class="mr-2 fa-solid fa-download" aria-hidden="true"></i>Guardar
          </button>
          <button v-if="again" type="button" :class="[QUIET, 'disabled:opacity-60']" :disabled="loading" @click="create">
            <i class="mr-2 fa-solid fa-rotate" :class="loading && 'animate-spin'" aria-hidden="true"></i>{{ again }}
          </button>
        </div>
      </div>

      <div class="pt-4 mt-4 border-t border-white/20">
        <h3 class="font-bold">{{ messageTitle }}</h3>
        <p class="p-3 mt-2 text-sm whitespace-pre-line break-words rounded-lg bg-white/10">{{ message }}</p>
        <div class="flex gap-2 mt-2">
          <a :href="whatsappLink('', message)" target="_blank" rel="noopener" :class="QUIET">
            <i class="mr-2 fa-brands fa-whatsapp" aria-hidden="true"></i>WhatsApp
          </a>
          <button type="button" :class="QUIET" @click="copyMessage">
            <i class="mr-2 fa-regular fa-copy" aria-hidden="true"></i>Copiar
          </button>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { useToast } from 'vue-toastification'
import TpMark from '@/components/TpMark.vue'
import api from '@/services/api'
import { whatsappLink } from '@/utils/contact'

const QUIET = 'inline-flex flex-1 justify-center items-center px-3 font-semibold rounded-lg transition-colors min-h-[44px] bg-white/10 hover:bg-white/20'

const props = defineProps({
  bookingId: { type: String, required: true },
  kind: { type: String, required: true }, // "confirmation" or "review", as in the API
  title: { type: String, required: true },
  intro: { type: String, required: true },
  cardAlt: { type: String, required: true },
  filename: { type: String, required: true },
  messageTitle: { type: String, required: true },
  message: { type: String, required: true },
  again: { type: String, default: '' }, // the button for another phrase, if the card has one
})

const toast = useToast()
const loading = ref(false)
const card = ref(null) // { file, url }

const canShareFiles = !!navigator.canShare?.({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] })

const forget = () => card.value && URL.revokeObjectURL(card.value.url)
onBeforeUnmount(forget)

// The picture is downloaded now, not when they share it: iPhones only open the menu right after a tap
async function create() {
  loading.value = true
  try {
    const path = `/api/bookings/bookings/${props.bookingId}/share-card/${props.kind}/`
    await api.get(path)
    const { data } = await api.get(`${path}image/`, { params: { t: Date.now() }, responseType: 'blob' })
    const file = new File([data], `${props.filename}.${data.type === 'image/png' ? 'png' : 'jpg'}`, { type: data.type })
    forget()
    card.value = { file, url: URL.createObjectURL(file) }
  } catch {
    toast.error('No se pudo crear la tarjeta. Intenta de nuevo.')
  } finally {
    loading.value = false
  }
}

// Only the picture: with a text next to it, WhatsApp on iPhone can send the text and lose the picture
async function shareImage() {
  try {
    await navigator.share({ files: [card.value.file] })
  } catch (e) {
    if (e.name !== 'AbortError') saveImage() // AbortError: they closed the menu
  }
}

function saveImage() {
  const link = document.createElement('a')
  link.href = card.value.url
  link.download = card.value.file.name
  link.click()
}

async function copyMessage() {
  try {
    await navigator.clipboard.writeText(props.message)
    toast.success('Texto copiado')
  } catch {
    toast.error('No se pudo copiar. Mantén presionado el texto para copiarlo.')
  }
}
</script>
