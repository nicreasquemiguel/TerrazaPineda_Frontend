<template>
  <section v-if="visible" class="flex relative gap-4 p-4 bg-white rounded-2xl border border-gray-200 sm:p-5" aria-label="Avisos">
    <i :class="pushState === 'on' ? 'text-primary-600' : 'text-accent-600'" class="mt-1 text-xl fa-solid fa-bell" aria-hidden="true"></i>
    <div class="flex-1 min-w-0" aria-live="polite">
      <h3 class="font-bold text-gray-900" :class="{ 'pr-8': prompt }">{{ title }}</h3>
      <p class="mt-1 text-sm text-gray-700">{{ text }}</p>

      <ol v-if="pushState === 'install'" class="mt-3 space-y-2 text-sm list-decimal list-inside text-gray-900">
        <li>En Safari, toca <strong>Compartir</strong> <i class="mx-0.5 fa-solid fa-arrow-up-from-bracket text-primary-600" aria-hidden="true"></i></li>
        <li>Elige <strong>Agregar a pantalla de inicio</strong></li>
        <li>Abre Terraza Pineda desde el ícono nuevo e inicia sesión</li>
        <li>Entra a <strong>Notificaciones</strong> en tu perfil y activa los avisos</li>
      </ol>

      <button v-if="pushState === 'off'" type="button" class="mt-3 w-full sm:w-auto btn-primary" :disabled="working" @click="run(enablePush)">
        {{ working ? 'Activando...' : 'Activar avisos' }}
      </button>
      <button v-else-if="pushState === 'on'" type="button" class="mt-3 btn-secondary" :disabled="working" @click="run(disablePush)">
        {{ working ? 'Desactivando...' : 'Desactivar' }}
      </button>
    </div>
    <button v-if="prompt" type="button" class="flex absolute top-1 right-1 justify-center items-center w-11 h-11 text-gray-500 rounded-full hover:text-gray-900" aria-label="Ahora no" @click="dismiss">
      <i class="fa-solid fa-xmark" aria-hidden="true"></i>
    </button>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth'
import { checkPush, disablePush, enablePush, isIOS, isMobile, pushState } from '@/utils/push'

const props = defineProps({
  // An invitation: only shows while there is something to turn on, and can be closed
  prompt: { type: Boolean, default: false },
})

const DISMISSED = 'pushPromptDismissed'
const authStore = useAuthStore()
const toast = useToast()
const working = ref(false)
const dismissed = ref(localStorage.getItem(DISMISSED) === 'true')

const visible = computed(() => props.prompt
  ? !dismissed.value && ['off', 'install'].includes(pushState.value)
  : !['checking', 'unavailable'].includes(pushState.value))

const device = isMobile ? 'tu celular' : 'esta computadora'

const title = computed(() => ({
  on: `Avisos activados en ${device}`,
  blocked: 'Los avisos están bloqueados',
  unsupported: 'Este dispositivo no puede recibir avisos',
}[pushState.value] || `Recibe avisos en ${device}`))

const text = computed(() => {
  if (pushState.value === 'blocked') return 'Permite las notificaciones de terrazapineda.com en los ajustes de tu navegador y vuelve a abrir la página.'
  if (pushState.value === 'unsupported') {
    return isIOS ? 'Actualiza a iOS 16.4 o más nuevo para recibirlos.' : 'Abre la página en Chrome, Edge o Firefox para recibirlos.'
  }
  const news = authStore.user?.is_staff ? 'llegue una solicitud nueva' : 'cambie tu reserva'
  if (pushState.value === 'install') return `Te avisaremos cuando ${news}. En iPhone, primero agrega Terraza Pineda a tu pantalla de inicio:`
  return `Te avisaremos cuando ${news}, aunque tengas la página cerrada.`
})

onMounted(checkPush)

async function run(action) {
  working.value = true
  try {
    await action()
  } catch (error) {
    console.error('[Avisos]', error)
    toast.error('No se pudo guardar el cambio. Intenta de nuevo.')
  } finally {
    working.value = false
  }
}

function dismiss() {
  dismissed.value = true
  localStorage.setItem(DISMISSED, 'true')
}
</script>
