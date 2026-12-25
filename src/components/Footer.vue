<template>
  <footer class="py-12 w-full text-white border-t bg-black/90 border-white/10">
    <div class="flex gap-4 items-center px-4 mx-auto mb-10 w-full max-w-7xl sm:gap-6 sm:px-8">
      <TpMark class="h-20 sm:h-28 shrink-0" />
      <p class="text-3xl font-extrabold tracking-tight leading-none sm:text-5xl">Terraza<br />Pineda</p>
    </div>
    <div class="grid grid-cols-1 gap-10 items-start px-4 mx-auto w-full max-w-7xl sm:px-8 md:grid-cols-3 lg:gap-20">
      <!-- Info & Compañía as two columns on mobile, stack on md+ -->
      <div>
        <div class="grid grid-cols-2 gap-6 md:grid-cols-1">
          <!-- Info -->
          <div class="text-left">
            <h3 class="mb-4 text-lg font-bold tracking-wide text-left">INFO</h3>
            <ul class="text-left text-white/90">
              <li><router-link to="/" class="inline-flex items-center min-h-[44px] transition hover:text-primary-300">Inicio</router-link></li>
              <li><router-link to="/reservar" class="inline-flex items-center min-h-[44px] transition hover:text-primary-300">Reservar</router-link></li>
              <li><router-link to="/precios" class="inline-flex items-center min-h-[44px] transition hover:text-primary-300">Precios</router-link></li>
              <li><router-link to="/preguntas-frecuentes" class="inline-flex items-center min-h-[44px] transition hover:text-primary-300">Preguntas frecuentes</router-link></li>
            </ul>
          </div>
          <!-- Compañía -->
          <div class="text-left">
            <h3 class="mb-4 text-lg font-bold tracking-wide text-left">COMPAÑÍA</h3>
            <ul class="text-left text-white/90">
              <li><router-link to="/reglamento" class="inline-flex items-center min-h-[44px] transition hover:text-primary-300">Reglamento</router-link></li>
              <li><router-link to="/fotos" class="inline-flex items-center min-h-[44px] transition hover:text-primary-300">Fotos</router-link></li>
            </ul>
          </div>
        </div>
      </div>
      <!-- Contacto -->
      <div class="flex flex-col items-start w-full text-left">
        <h3 class="mb-4 text-lg font-bold tracking-wide">CONTACTO</h3>
        <div class="mb-4 space-y-1 text-sm text-white/90">
          <div>Privada Bugambilias 443,</div>
          <div>Vicente Guerrero, 45134</div>
          <div>Zapopan, Jal., México</div>
        </div>
        <div class="flex gap-2 items-center">
          <Icon icon="mdi:email-outline" class="w-5 h-5 shrink-0 text-primary-400" aria-hidden="true" />
          <a href="mailto:terrazapineda7@gmail.com" class="inline-flex items-center min-h-[44px] text-sm underline transition hover:text-primary-300">terrazapineda7@gmail.com</a>
        </div>
        <div class="flex flex-col items-start">
          <div class="flex gap-2 items-center">
            <Icon icon="mdi:phone-outline" class="w-5 h-5 shrink-0 text-primary-400" aria-hidden="true" />
            <a href="tel:+523323439936" class="inline-flex items-center min-h-[44px] text-lg underline transition hover:text-primary-300">33 2343 9936</a>
          </div>
          <div class="flex gap-2 items-center">
            <Icon icon="mdi:phone-outline" class="w-5 h-5 shrink-0 text-primary-400" aria-hidden="true" />
            <a href="tel:+523334952066" class="inline-flex items-center min-h-[44px] text-sm underline transition hover:text-primary-300">33 3495 2066</a>
          </div>
          <div class="flex gap-2 items-center">
            <Icon icon="mdi:phone-outline" class="w-5 h-5 shrink-0 text-primary-400" aria-hidden="true" />
            <a href="tel:+523338094228" class="inline-flex items-center min-h-[44px] text-sm underline transition hover:text-primary-300">33 3809 4228</a>
          </div>
        </div>
      </div>
      <!-- WhatsApp & Social -->
      <div class="flex flex-col items-start">
        <h3 class="mb-4 text-lg font-bold tracking-wide">¿TIENES DUDAS?</h3>
        <a :href="WHATSAPP_URL" target="_blank" rel="noopener" class="mb-6 btn-primary">
          <Icon icon="mdi:whatsapp" class="w-5 h-5" aria-hidden="true" />
          Escríbenos por WhatsApp
        </a>
        <div>
          <span class="block mb-2 text-white/80">Síguenos</span>
          <div class="flex gap-3">
            <a href="https://www.facebook.com/terrazapineda" target="_blank" rel="noopener" aria-label="Facebook de Terraza Pineda" class="flex justify-center items-center w-11 h-11 rounded-lg bg-[#1877F3] hover:opacity-80 transition">
              <Icon icon="mdi:facebook" class="w-6 h-6 text-white" aria-hidden="true" />
            </a>
            <a href="https://www.instagram.com/terrazapineda/" target="_blank" rel="noopener" aria-label="Instagram de Terraza Pineda" class="flex justify-center items-center w-11 h-11 rounded-lg bg-[#DD2A7B] hover:opacity-80 transition">
              <Icon icon="mdi:instagram" class="w-6 h-6 text-white" aria-hidden="true" />
            </a>
            <a href="https://www.tiktok.com/@terrazapineda" target="_blank" rel="noopener" aria-label="TikTok de Terraza Pineda" class="flex justify-center items-center w-11 h-11 rounded-lg bg-[#010101] border border-white/30 hover:opacity-80 transition">
              <i class="text-xl text-white fa-brands fa-tiktok" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </div>
    </div>
    <div class="px-4 mx-auto mt-10 max-w-7xl text-xs sm:px-8 text-white/70">&copy; {{ new Date().getFullYear() }} Terraza Pineda. Todos los derechos reservados.</div>
  </footer>
</template>

<script setup>
import TpMark from '@/components/TpMark.vue'
import { Icon } from '@iconify/vue'
import { WHATSAPP_URL } from '@/utils/contact'
</script> 