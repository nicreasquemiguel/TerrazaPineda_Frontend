<!-- Where to send a transfer, or a deposit from a store, and what to do next -->
<template>
  <div class="mb-4">
    <PillChoice v-model="way" label="¿Cómo lo vas a enviar?" :options="{ bank: 'Desde mi banco', store: 'En una tienda' }" />
    <div class="p-4 rounded-xl bg-sand">
      <p class="text-gray-700">BBVA, a nombre de <strong class="text-gray-900">Christopher Pineda</strong></p>
      <div class="flex flex-wrap gap-x-4 gap-y-2 justify-between items-center mt-2">
        <p class="min-w-0">
          <span class="block text-sm text-gray-700">{{ account.label }}</span>
          <span class="text-lg font-bold tracking-wide text-gray-900 whitespace-nowrap">{{ account.number }}</span>
        </p>
        <button type="button" class="px-4 text-sm btn-secondary" @click="copy"><i class="fa-regular fa-copy" aria-hidden="true"></i>Copiar</button>
      </div>
    </div>
    <ol class="pl-5 mt-3 space-y-1 list-decimal text-gray-700">
      <li v-for="step in account.steps" :key="step">{{ step }}</li>
    </ol>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useToast } from 'vue-toastification'
import PillChoice from '@/components/event/PillChoice.vue'

const ACCOUNTS = {
  bank: {
    label: 'CLABE', number: '0123 2001 5086 5040 05',
    steps: ['En la app de tu banco, haz una transferencia a esta CLABE.', 'Usa el monto que pusiste arriba.', 'Sube aquí la foto o captura del comprobante.'],
  },
  store: {
    label: 'Número de tarjeta', number: '4152 3144 4172 4641',
    steps: ['Ve a un OXXO, 7-Eleven, Walmart o Farmacias Guadalajara.', 'Pide un depósito a este número de tarjeta. La tienda puede cobrar de $10 a $15 aparte.', 'Guarda el ticket y sube aquí su foto.'],
  },
}

const toast = useToast()
const way = ref('bank')
const account = computed(() => ACCOUNTS[way.value])

async function copy() {
  try {
    await navigator.clipboard.writeText(account.value.number.replace(/ /g, ''))
    toast.success('Copiado.')
  } catch {
    toast.error('No se pudo copiar. Mantén presionado el número para copiarlo.')
  }
}
</script>
