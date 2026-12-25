<!-- What is done and what comes next -->
<template>
  <section class="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm">
    <h2 class="mb-4 text-lg font-bold text-gray-900">{{ staff ? 'Avance del evento' : 'Cómo va tu evento' }}</h2>
    <ol>
      <li v-for="(step, i) in steps" :key="step.key" class="flex relative gap-3 pb-4 last:pb-0" :aria-current="i === current + 1 ? 'step' : undefined">
        <span v-if="i < steps.length - 1" class="absolute bottom-0 left-3 -ml-px w-0.5 top-6" :class="i < current ? 'bg-primary-600' : 'bg-gray-200'" aria-hidden="true"></span>
        <span
          class="flex z-10 justify-center items-center w-6 h-6 text-xs font-bold rounded-full shrink-0"
          :class="i <= current ? 'bg-primary-600 text-white' : i === current + 1 ? 'bg-white border-2 border-primary-600 text-primary-700' : 'bg-white border-2 border-gray-300 text-gray-600'"
          aria-hidden="true"
        >
          <i v-if="i <= current" class="fa-solid fa-check"></i><template v-else>{{ i + 1 }}</template>
        </span>
        <div class="min-w-0">
          <p :class="i === current + 1 ? 'font-bold text-gray-900' : i <= current ? 'text-gray-900' : 'text-gray-600'">
            {{ step.label }}<span v-if="i <= current" class="sr-only">, listo</span>
          </p>
          <p v-if="i === current + 1 && !staff" class="text-sm text-gray-700">{{ step.help }}</p>
        </div>
      </li>
    </ol>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { formatMoney } from '@/utils/money'

const props = defineProps({
  booking: { type: Object, required: true },
  minimumDeposit: { type: Number, default: 0 },
  staff: { type: Boolean, default: false },
})

const steps = computed(() => {
  const list = [
    { key: 'solicitud', label: 'Solicitud enviada' },
    { key: 'aceptacion', label: 'Solicitud aceptada', help: 'La estamos revisando y te avisamos.' },
    { key: 'apartado', label: 'Fecha apartada', help: `Paga tu anticipo de ${formatMoney(props.minimumDeposit)} para apartar la fecha.` },
    { key: 'liquidado', label: 'Pago completo', help: 'Paga el resto antes de tu evento.' },
    { key: 'finalizado', label: 'Evento finalizado', help: 'Al terminar, cerramos tu evento y puedes dejar tu reseña.' },
  ]
  // The place is normally handed over once everything is paid, but staff can do it before
  const after = list.findIndex(s => s.key === props.booking.entregado_after_status)
  const position = after >= 0 && after < list.length - 1 ? after : 3
  list.splice(position + 1, 0, { key: 'entregado', label: 'Lugar entregado', help: 'Te entregamos el lugar el día de tu evento.' })
  return list
})

// The last step that is done
const current = computed(() => {
  const { status, is_entregado } = props.booking
  const key = status !== 'finalizado' && (is_entregado || status === 'liquidado_entregado') ? 'entregado' : status
  return Math.max(0, steps.value.findIndex(s => s.key === key))
})
</script>
