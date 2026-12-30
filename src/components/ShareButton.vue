<!-- Shares the link of a public page: the phone's own menu, or a copied link where there is none -->
<template>
  <button type="button" class="btn-secondary" @click="share">
    <i class="mr-2 fa-solid fa-share-nodes" aria-hidden="true"></i><slot>Compartir</slot>
  </button>
</template>

<script setup>
import { useToast } from 'vue-toastification'
import { PAGES, SITE } from '@/data/pages'

const props = defineProps({ page: { type: String, required: true } }) // like "/fotos"
const toast = useToast()

async function share() {
  const url = SITE + props.page
  try {
    if (navigator.share) return await navigator.share({ title: PAGES[props.page].title, url })
  } catch (e) {
    if (e.name === 'AbortError') return // they closed the menu
  }
  try {
    await navigator.clipboard.writeText(url)
    toast.success('Enlace copiado')
  } catch {
    toast.error(`No se pudo copiar. El enlace es ${url}`)
  }
}
</script>
