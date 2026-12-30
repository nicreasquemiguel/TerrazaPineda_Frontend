<!-- A text ready to send, on the dark background of ShareCard -->
<template>
  <div>
    <h3 class="font-bold">{{ title }}</h3>
    <p class="p-3 mt-2 text-sm whitespace-pre-line break-words rounded-lg bg-white/10">{{ message }}</p>
    <div class="flex gap-2 mt-2">
      <a :href="whatsappLink(phone, message)" target="_blank" rel="noopener" class="flex-1 px-3 btn-primary">
        <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>WhatsApp
      </a>
      <button type="button" class="flex-1 px-3 btn-on-dark" @click="copy">
        <i class="fa-regular fa-copy" aria-hidden="true"></i>Copiar
      </button>
    </div>
  </div>
</template>

<script setup>
import { useToast } from 'vue-toastification'
import { whatsappLink } from '@/utils/contact'

const props = defineProps({
  title: { type: String, required: true },
  message: { type: String, required: true },
  phone: { type: String, default: '' }, // without one, WhatsApp asks who to send it to
})
const toast = useToast()

async function copy() {
  try {
    await navigator.clipboard.writeText(props.message)
    toast.success('Texto copiado')
  } catch {
    toast.error('No se pudo copiar. Mantén presionado el texto para copiarlo.')
  }
}
</script>
