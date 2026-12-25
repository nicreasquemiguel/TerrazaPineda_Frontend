<!-- Move an event to another day, at the same hours -->
<template>
  <FormDialog title="Cambiar fecha" :disabled="!day" :save="move" :reason="reason" @close="emit('close')" @saved="emit('saved')">
    <p class="text-gray-700">
      Ahora es el <strong>{{ eventDay(booking, 'numeric') }}</strong>.
      <template v-if="!staff">Solo se puede cambiar una vez.</template>
    </p>
    <CalendarPicker v-model="day" :is-staff="staff" />
  </FormDialog>
</template>

<script setup>
import { ref } from 'vue'
import CalendarPicker from '@/ReservarForm/CalendarPicker.vue'
import FormDialog from '@/components/event/FormDialog.vue'
import { eventDay } from '@/utils/bookings'
import { moveBookingToDate, toDateString } from '@/utils/dates'

const props = defineProps({
  booking: { type: Object, required: true },
  staff: { type: Boolean, default: false },
  save: { type: Function, required: true },
})
const emit = defineEmits(['close', 'saved'])

const day = ref(null)

const move = () => props.save(moveBookingToDate(props.booking.start_datetime, props.booking.end_datetime, toDateString(day.value)))

function reason(err) {
  const text = [err.response?.data?.start_datetime].flat()[0]
  return text?.includes('not available') ? 'Esa fecha ya está ocupada. Elige otra.' : text
}
</script>
