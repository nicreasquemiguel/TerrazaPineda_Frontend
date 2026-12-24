<template>
  <div
    class="overflow-hidden relative rounded-2xl shadow-lg"
    role="group"
    aria-roledescription="carrusel"
    :aria-label="label"
  >
    <img
      :src="photos[current].src"
      :alt="photos[current].alt"
      class="object-cover w-full"
      :class="imageClass"
      :loading="moved ? 'eager' : 'lazy'"
      decoding="async"
    />
    <button
      type="button"
      aria-label="Foto anterior"
      class="flex absolute left-3 top-1/2 justify-center items-center w-11 h-11 text-gray-800 rounded-full shadow-md transition-colors -translate-y-1/2 bg-white/90 hover:bg-white"
      @click="show(current - 1)"
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/></svg>
    </button>
    <button
      type="button"
      aria-label="Foto siguiente"
      class="flex absolute right-3 top-1/2 justify-center items-center w-11 h-11 text-gray-800 rounded-full shadow-md transition-colors -translate-y-1/2 bg-white/90 hover:bg-white"
      @click="show(current + 1)"
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
    </button>
    <div class="flex absolute bottom-1 left-1/2 -translate-x-1/2">
      <button
        v-for="(photo, i) in photos"
        :key="photo.src"
        type="button"
        :aria-label="`Ver foto ${i + 1} de ${photos.length}`"
        :aria-current="i === current"
        class="flex justify-center items-center w-7 h-7"
        @click="show(i)"
      >
        <span class="h-2 rounded-full shadow transition-all" :class="i === current ? 'w-5 bg-white' : 'w-2 bg-white/60'"></span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  photos: { type: Array, required: true }, // [{ src, alt }]
  label: { type: String, default: 'Fotos de Terraza Pineda' },
  imageClass: { type: String, default: 'h-64' },
})

const current = ref(0)
const moved = ref(false)
let target = 0

// Load the photo before switching to it, so the carousel never goes blank
async function show(index) {
  target = (index + props.photos.length) % props.photos.length
  const wanted = target
  const image = new Image()
  image.src = props.photos[wanted].src
  await image.decode().catch(() => {})
  if (wanted !== target) return // another photo was requested meanwhile
  moved.value = true
  current.value = wanted
}

</script>
