<!-- Announces the places that are being built. Staff choose them in Catálogo > Lugares -->
<template>
  <section v-for="venue in venues" :key="venue.id" class="overflow-hidden relative isolate py-14 text-white bg-black sm:py-20">
    <TpMark class="absolute -right-16 top-1/2 -translate-y-1/2 h-[130%] -z-10 text-white/10 sm:right-8" />
    <div class="px-4 mx-auto max-w-7xl sm:px-8">
      <h2 class="mb-4 text-3xl font-extrabold tracking-tight md:text-5xl text-balance">
        <span class="block text-glow">Muy pronto:</span> {{ venue.name }}
      </h2>
      <p class="max-w-xl text-lg text-white/90">Estamos construyendo otra terraza, de otro tamaño y con sus propios paquetes. Escríbenos y te avisamos cuando abra.</p>
      <p v-if="venue.address" class="flex gap-2 items-start mt-4 text-lg text-white/90">
        <Icon icon="mdi:map-marker-outline" class="mt-0.5 w-6 h-6 shrink-0 text-glow" aria-hidden="true" /> {{ venue.address }}
      </p>
      <a :href="whatsappLink(WHATSAPP_PHONE, `Hola, avísenme cuando abra ${venue.name}, por favor.`)" target="_blank" rel="noopener" class="px-8 mt-7 text-lg btn-primary min-h-[52px]">
        <Icon icon="mdi:whatsapp" class="w-6 h-6" aria-hidden="true" />
        Avísenme cuando abra
      </a>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { Icon } from '@iconify/vue'
import TpMark from '@/components/TpMark.vue'
import api from '@/services/api'
import { WHATSAPP_PHONE, whatsappLink } from '@/utils/contact'

const venues = ref([])
onMounted(async () => {
  try {
    const { data } = await api.get('/api/bookings/venues/')
    venues.value = data.results.filter(v => v.coming_soon && v.active) // staff also get the hidden ones
  } catch {
    // The page works without the announcement
  }
})
</script>
