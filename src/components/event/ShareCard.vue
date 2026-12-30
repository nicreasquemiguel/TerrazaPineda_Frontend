<!-- What a client shares: the invitation to their event, or their review. The slot goes before the picture -->
<template>
  <section class="p-5 text-white bg-gradient-to-br to-black rounded-2xl shadow-lg from-primary-900">
    <div class="flex gap-4 justify-between items-start mb-4">
      <div>
        <h2 class="mb-1 text-lg font-bold">{{ title }}</h2>
        <p class="text-white/80">{{ intro }}</p>
      </div>
      <TpMark class="h-12 shrink-0" />
    </div>

    <slot />

    <div v-if="ready" class="pt-4 mt-4 border-t border-white/20">
      <h3 class="font-bold">Imagen para tu estado</h3>
      <button v-if="!card" type="button" class="mt-3 w-full btn-on-dark" :disabled="loading" @click="create">
        <i class="fa-regular fa-image" aria-hidden="true"></i>{{ loading ? 'Creando imagen...' : 'Crear imagen' }}
      </button>

      <template v-else>
        <img :src="card.url" :alt="cardAlt" class="mx-auto mt-3 w-full rounded-xl shadow-md max-w-[260px]" width="1080" height="1920" />
        <div class="flex flex-col gap-2 mt-4">
          <template v-if="canShareFiles">
            <button type="button" class="w-full btn-primary" @click="share">
              <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>Compartir imagen
            </button>
            <p class="text-sm text-center text-white/80">En WhatsApp, tu estado, Instagram o Facebook.</p>
          </template>
          <div class="flex gap-2">
            <button type="button" class="flex-1 px-3" :class="canShareFiles ? 'btn-on-dark' : 'btn-primary'" @click="save">
              <i class="fa-solid fa-download" aria-hidden="true"></i>Guardar
            </button>
            <button v-if="again" type="button" class="flex-1 px-3 btn-on-dark" :disabled="loading" @click="create">
              <i class="fa-solid fa-rotate" :class="loading && 'animate-spin'" aria-hidden="true"></i>{{ again }}
            </button>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { useToast } from 'vue-toastification'
import TpMark from '@/components/TpMark.vue'
import api from '@/services/api'

const props = defineProps({
  bookingId: { type: String, required: true },
  kind: { type: String, required: true }, // "confirmation" or "review", as in the API
  title: { type: String, required: true },
  intro: { type: String, required: true },
  cardAlt: { type: String, required: true },
  filename: { type: String, required: true },
  ready: { type: Boolean, default: true }, // whether there is something to put in the picture
  again: { type: String, default: '' }, // the button for another phrase, if the picture has one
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
    toast.error('No se pudo crear la imagen. Intenta de nuevo.')
  } finally {
    loading.value = false
  }
}

// Only the picture: with a text next to it, WhatsApp on iPhone can send the text and lose the picture
async function share() {
  try {
    await navigator.share({ files: [card.value.file] })
  } catch (e) {
    if (e.name !== 'AbortError') save() // AbortError: they closed the menu
  }
}

function save() {
  const link = document.createElement('a')
  link.href = card.value.url
  link.download = card.value.file.name
  link.click()
}
</script>
