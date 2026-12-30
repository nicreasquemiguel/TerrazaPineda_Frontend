<!-- The first thing on an event's page: when it is, how it is going and what is owed -->
<template>
  <section class="overflow-hidden bg-white rounded-2xl border border-gray-200 shadow-sm" :class="{ 'lg:grid lg:grid-cols-[1fr_21rem]': money }">
    <div class="p-5 sm:p-6">
      <p class="flex flex-wrap gap-x-3 gap-y-1 items-center mb-3">
        <span :class="statusBadge(booking.status)" class="px-3 py-1 text-sm font-bold rounded-full">{{ statusLabel(booking.status) }}</span>
        <span v-if="countdown" class="font-semibold text-gray-700">{{ countdown }}</span>
      </p>
      <h1 class="text-3xl font-extrabold tracking-tight leading-tight text-gray-900 break-words first-letter:uppercase sm:text-4xl">
        {{ staff ? bookingLabel(booking) : eventDay(booking, 'numeric') }}
      </h1>
      <p v-if="staff" class="mt-2 text-lg font-semibold text-gray-900 first-letter:uppercase">{{ eventDay(booking, 'numeric') }}</p>
      <p class="mt-1 text-gray-700">
        {{ hours }}<template v-if="booking.package">, {{ booking.package.n_people }} personas</template>
      </p>
      <p v-if="arrival" class="mt-1 text-gray-700">Hora de llegada: <strong>{{ arrival }}</strong></p>

      <template v-if="!staff">
        <p v-if="!due || deposit" class="mt-4 font-semibold text-gray-900">{{ nextStep(booking) }}</p>
        <div v-if="!isClosed(booking) && booking.status !== 'finalizado'" class="flex flex-wrap gap-x-5 gap-y-2 items-center mt-2">
          <button v-if="canInvite(booking)" type="button" class="btn-secondary" @click="emit('share')">
            <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>Compartir invitación
          </button>
          <a :href="MAPS_URL" target="_blank" rel="noopener" class="inline-flex gap-2 items-center font-semibold underline text-primary-700 underline-offset-4 min-h-[44px] hover:text-primary-900">
            <i class="fa-solid fa-location-dot" aria-hidden="true"></i>Cómo llegar
          </a>
        </div>
      </template>

      <p v-if="reason" class="mt-1 text-gray-700">Motivo: {{ reason }}</p>
      <div v-if="!staff && isClosed(booking)" class="flex flex-wrap gap-3 mt-4">
        <router-link to="/reservar" class="btn-primary">Reservar otra fecha</router-link>
        <a :href="whatsappLink(WHATSAPP_PHONE, `Hola, tengo una duda sobre mi evento del ${eventDay(booking, 'numeric')}.`)" target="_blank" rel="noopener" class="btn-secondary">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>Tengo una duda
        </a>
      </div>

      <!-- Staff: approve or reject a request -->
      <slot />

      <div v-if="staff && (phone || canInvite(booking))" class="grid grid-cols-2 gap-3 mt-4 sm:flex sm:flex-wrap">
        <template v-if="phone">
          <a :href="whatsappLink(phone)" target="_blank" rel="noopener" class="btn-secondary"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i>WhatsApp</a>
          <a :href="`tel:${phone.replace(/[^\d+]/g, '')}`" class="btn-secondary"><i class="fa-solid fa-phone" aria-hidden="true"></i>Llamar</a>
        </template>
        <button v-if="canInvite(booking)" type="button" class="col-span-2 btn-secondary" @click="emit('share')">
          <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>Compartir invitación
        </button>
      </div>
    </div>

    <div v-if="money" class="p-5 border-t border-gray-200 sm:p-6 bg-sand lg:border-t-0 lg:border-l">
      <p class="font-semibold text-gray-700">{{ money.label }}</p>
      <p class="text-4xl font-extrabold tracking-tight text-gray-900">{{ formatMoney(money.amount) }}</p>
      <template v-if="due">
        <div class="overflow-hidden mt-3 h-2 bg-gray-300 rounded-full" aria-hidden="true">
          <div class="h-full bg-primary-600" :style="{ width: `${Math.min(100, paid / total * 100)}%` }"></div>
        </div>
        <p class="mt-2 text-gray-700">Pagado: {{ formatMoney(paid) }} de {{ formatMoney(total) }}</p>
      </template>
      <p v-if="toReserve && !deposit" class="mt-2 text-gray-700">
        {{ staff ? 'Mínimo para apartar:' : 'Cuando la aceptemos, apartas tu fecha con' }} <strong class="text-gray-900">{{ formatMoney(toReserve) }}</strong>{{ staff ? '' : '.' }}
      </p>
      <p v-if="pending" class="mt-2 font-semibold text-accent-700">
        {{ staff ? `Hay ${formatMoney(pending)} por revisar.` : `Tu pago de ${formatMoney(pending)} está en revisión.` }}
        <button v-if="staff" type="button" class="font-semibold underline min-h-[44px] underline-offset-4" @click="emit('review')">Revisar</button>
      </p>
      <button v-if="due" type="button" class="mt-4 w-full btn-primary" @click="emit('pay')">
        {{ staff ? 'Registrar pago' : deposit ? 'Pagar anticipo' : 'Pagar' }}
      </button>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { formatTimeAmPm } from '@/stores/venueConfig'
import { amountDue, bookingLabel, canInvite, countdownText, daysUntil, depositToReserve, eventDay, isClosed, nextStep, statusBadge, statusLabel } from '@/utils/bookings'
import { MAPS_URL, WHATSAPP_PHONE, clientPhone, whatsappLink } from '@/utils/contact'
import { formatMoney } from '@/utils/money'

const props = defineProps({
  booking: { type: Object, required: true },
  payments: { type: Array, default: () => [] },
  minimumDeposit: { type: Number, default: 0 },
  staff: { type: Boolean, default: false },
})
const emit = defineEmits(['pay', 'review', 'share'])

const total = computed(() => Number(props.booking.total_price) || 0)
const paid = computed(() => Number(props.booking.advance_paid) || 0)
const due = computed(() => amountDue(props.booking))
const pending = computed(() => props.payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + Number(p.amount), 0))
const phone = computed(() => clientPhone(props.booking))
const reason = computed(() => props.booking.cancellation_reason || props.booking.rejection_reason)

// The first payment reserves the date, so clients see that amount and not the whole price
const deposit = computed(() => !props.staff && !paid.value && due.value > props.minimumDeposit ? props.minimumDeposit : 0)
// The same amount for staff, and for clients whose request is still waiting
const toReserve = computed(() => depositToReserve(props.booking, props.minimumDeposit))

const money = computed(() => {
  if (isClosed(props.booking)) return paid.value ? { label: 'Pagado', amount: paid.value } : null
  if (deposit.value) return { label: 'Aparta tu fecha con', amount: deposit.value }
  if (due.value) return { label: props.staff ? 'Falta cobrar' : 'Te falta pagar', amount: due.value }
  return { label: props.booking.status === 'solicitud' ? 'Precio total' : 'Pagado por completo', amount: total.value }
})

const countdown = computed(() =>
  isClosed(props.booking) || props.booking.status === 'finalizado' ? '' : countdownText(daysUntil(props.booking)))

const time = (datetime) => formatTimeAmPm(datetime.slice(11, 16))
const hours = computed(() => `${time(props.booking.start_datetime)} a ${time(props.booking.end_datetime)}`)
const arrival = computed(() => {
  const at = props.booking.hora_entrega?.slice(0, 5)
  return at && at !== props.booking.start_datetime.slice(11, 16) ? formatTimeAmPm(at) : ''
})
</script>
