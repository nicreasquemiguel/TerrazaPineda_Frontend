<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white shadow-sm">
      <div class="px-4 py-8 mx-auto max-w-7xl">
        <TpMark class="mx-auto mb-4 h-16 text-black" />
        <h1 class="mb-4 text-4xl font-bold text-center text-gray-900">Galería de Fotos</h1>
        <p class="mx-auto max-w-2xl text-lg text-center text-gray-600">
          Descubre la belleza y el ambiente único de Terraza Pineda a través de nuestras fotos
        </p>
        <div class="mt-5 text-center"><ShareButton page="/fotos">Compartir fotos</ShareButton></div>
      </div>
    </div>

    <!-- Gallery Controls -->
    <div class="px-4 py-6 mx-auto max-w-7xl">
      <div class="flex flex-wrap gap-3 justify-center">
        <button 
          @click="selectedCategory = 'all'"
          :aria-pressed="selectedCategory === 'all'"
          :class="[
            'px-4 min-h-[44px] rounded-lg font-medium transition-all duration-200',
            selectedCategory === 'all' 
              ? 'bg-primary-600 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
          ]"
        >
          Todas
        </button>
        <button 
          v-for="category in categories"
          :key="category.value"
          @click="selectedCategory = category.value"
          :aria-pressed="selectedCategory === category.value"
          :class="[
            'px-4 min-h-[44px] rounded-lg font-medium transition-all duration-200',
            selectedCategory === category.value 
              ? 'bg-primary-600 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
          ]"
        >
          {{ category.label }}
        </button>
      </div>
    </div>

    <!-- Gallery Grid -->
    <div class="px-4 pb-12 mx-auto max-w-7xl">
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        <button
          v-for="photo in filteredPhotos"
          :key="photo.id"
          type="button"
          class="overflow-hidden relative text-left rounded-xl shadow-md transition-shadow duration-300 group hover:shadow-xl"
          :aria-label="`Ampliar foto: ${photo.title}`"
          @click="openLightbox(photo)"
        >
          <img
            :src="photo.thumb"
            :alt="photo.alt"
            width="640"
            height="480"
            class="object-cover w-full h-64 transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
          <span class="absolute inset-x-0 bottom-0 px-4 pt-10 pb-3 text-sm font-semibold text-white bg-gradient-to-t to-transparent from-black/80">{{ photo.title }}</span>
        </button>
      </div>
    </div>

    <!-- Lightbox Modal -->
    <div
      v-if="lightboxOpen"
      ref="lightboxRef"
      role="dialog"
      aria-modal="true"
      :aria-label="selectedPhoto.title"
      tabindex="-1"
      class="flex fixed inset-0 z-50 flex-col justify-center items-center p-4 bg-black/90 focus:outline-none"
      @click.self="closeLightbox"
      @keydown.tab="keepFocusInside"
    >
      <button type="button" aria-label="Cerrar" class="flex absolute top-3 right-3 z-10 justify-center items-center w-11 h-11 text-white rounded-full bg-black/60 hover:bg-black" @click="closeLightbox">
        <i class="text-xl fa-solid fa-times" aria-hidden="true"></i>
      </button>
      <template v-if="filteredPhotos.length > 1">
        <button type="button" aria-label="Foto anterior" class="flex absolute left-3 top-1/2 z-10 justify-center items-center w-11 h-11 text-white rounded-full -translate-y-1/2 bg-black/60 hover:bg-black" @click="previousPhoto">
          <i class="text-xl fa-solid fa-chevron-left" aria-hidden="true"></i>
        </button>
        <button type="button" aria-label="Foto siguiente" class="flex absolute right-3 top-1/2 z-10 justify-center items-center w-11 h-11 text-white rounded-full -translate-y-1/2 bg-black/60 hover:bg-black" @click="nextPhoto">
          <i class="text-xl fa-solid fa-chevron-right" aria-hidden="true"></i>
        </button>
      </template>
      <img :src="selectedPhoto.src" :alt="selectedPhoto.alt" class="object-contain max-w-full rounded-lg max-h-[80vh]" />
      <div class="mt-3 text-center text-white">
        <h2 class="text-lg font-semibold">{{ selectedPhoto.title }}</h2>
        <p class="text-sm text-white/80">{{ selectedPhoto.description }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import ShareButton from '@/components/ShareButton.vue'
import TpMark from '@/components/TpMark.vue'
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { terrazaPhotos as fotos } from '@/assets/terraza/photos'

const selectedCategory = ref('all')
const lightboxOpen = ref(false)
const selectedPhoto = ref(null)
const currentPhotoIndex = ref(0)
const lightboxRef = ref(null)
let opener = null

const categories = [
  { value: 'eventos', label: 'Eventos' },
  { value: 'instalaciones', label: 'Instalaciones' },
  { value: 'vistas', label: 'Vistas' },
  { value: 'decoracion', label: 'Decoración' }
]

const photos = [
  { id: 1, ...fotos.albercaflores, title: 'Alberca con flores', description: 'Arreglo floral junto a la alberca', category: 'decoracion' },
  { id: 2, ...fotos.hero, title: 'Vista panorámica', description: 'La alberca y la terraza al atardecer', category: 'vistas' },
  { id: 3, ...fotos.mesas, title: 'Área de mesas', description: 'Espacio techado para eventos y reuniones', category: 'instalaciones' },
  { id: 4, ...fotos.mesasadornos, title: 'Mesas decoradas', description: 'Mesas con mantel y centros de flores', category: 'decoracion' },
  { id: 5, ...fotos.noche, title: 'Alberca de noche', description: 'Iluminación de color junto a la alberca', category: 'vistas' },
  { id: 6, ...fotos.atardecer, title: 'Terraza al atardecer', description: 'Luces cálidas al caer la tarde', category: 'instalaciones' },
  { id: 7, ...fotos.fiesta, title: 'Noche de fiesta', description: 'Una celebración junto a la alberca', category: 'eventos' },
  { id: 8, ...fotos.lluvia, title: 'Terraza iluminada', description: 'Mesas listas bajo techo, incluso con lluvia', category: 'instalaciones' },
]

const filteredPhotos = computed(() => {
  if (selectedCategory.value === 'all') {
    return photos
  }
  return photos.filter(photo => photo.category === selectedCategory.value)
})

function openLightbox(photo) {
  selectedPhoto.value = photo
  currentPhotoIndex.value = filteredPhotos.value.findIndex(p => p.id === photo.id)
  opener = document.activeElement
  lightboxOpen.value = true
  nextTick(() => lightboxRef.value?.focus())
}

function closeLightbox() {
  lightboxOpen.value = false
  selectedPhoto.value = null
  opener?.focus()
}

function keepFocusInside(event) {
  const buttons = [...lightboxRef.value.querySelectorAll('button')]
  const edge = event.shiftKey ? buttons[0] : buttons.at(-1)
  if (document.activeElement === edge || (event.shiftKey && document.activeElement === lightboxRef.value)) {
    event.preventDefault()
    buttons.at(event.shiftKey ? -1 : 0).focus()
  }
}

function nextPhoto() {
  if (filteredPhotos.value.length > 1) {
    currentPhotoIndex.value = (currentPhotoIndex.value + 1) % filteredPhotos.value.length
    selectedPhoto.value = filteredPhotos.value[currentPhotoIndex.value]
  }
}

function previousPhoto() {
  if (filteredPhotos.value.length > 1) {
    currentPhotoIndex.value = currentPhotoIndex.value === 0 
      ? filteredPhotos.value.length - 1 
      : currentPhotoIndex.value - 1
    selectedPhoto.value = filteredPhotos.value[currentPhotoIndex.value]
  }
}

// Keyboard navigation
function handleKeydown(event) {
  if (!lightboxOpen.value) return
  
  if (event.key === 'Escape') {
    closeLightbox()
  } else if (event.key === 'ArrowRight') {
    nextPhoto()
  } else if (event.key === 'ArrowLeft') {
    previousPhoto()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>
