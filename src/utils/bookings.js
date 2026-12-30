import { parseDay, toDateString } from '@/utils/dates'
import { formatMoney } from '@/utils/money'

const STATUSES = {
  solicitud:           { label: 'Solicitud',             badge: 'bg-gray-200 text-gray-800', dot: 'bg-gray-500' },
  aceptacion:          { label: 'Aceptado',              badge: 'bg-blue-100 text-blue-800', dot: 'bg-blue-500' },
  apartado:            { label: 'Apartado',              badge: 'bg-orange-100 text-orange-800', dot: 'bg-orange-500' },
  liquidado:           { label: 'Liquidado',             badge: 'bg-green-100 text-green-800', dot: 'bg-green-500' },
  liquidado_entregado: { label: 'Liquidado y entregado', badge: 'bg-green-100 text-green-800', dot: 'bg-green-700' },
  entregado:           { label: 'Entregado',             badge: 'bg-teal-100 text-teal-800', dot: 'bg-teal-500' },
  finalizado:          { label: 'Finalizado',            badge: 'bg-purple-100 text-purple-800', dot: 'bg-purple-500' },
  rechazado:           { label: 'Rechazado',             badge: 'bg-red-100 text-red-800', dot: 'bg-red-500' },
  cancelado:           { label: 'Cancelado',             badge: 'bg-gray-100 text-gray-700', dot: 'bg-gray-300' },
}

export const BOOKING_STATUSES = Object.keys(STATUSES)
export const statusLabel = (status) => STATUSES[status]?.label || status
export const statusDot = (status) => STATUSES[status]?.dot || 'bg-gray-500'
export const statusBadge = (status) => STATUSES[status]?.badge || 'bg-gray-100 text-gray-800'

// Events imported from Google Calendar belong to staff: the client's name and phone are in the description
export const isImported = (b) => !!b.description?.startsWith('[GCal]\n')

export function bookingLabel(b) {
  if (isImported(b)) {
    return b.description.split('\n')[1]?.trim() || 'Sin nombre'
  }
  const name = `${b.user?.first_name || ''} ${b.user?.last_name || ''}`.trim()
  return name || b.description?.slice(0, 30) || 'Sin nombre'
}

export const isClosed = (b) => ['cancelado', 'rechazado'].includes(b.status)

// A request isn't a sale yet, and nothing is owed on an event that is wrapped up or called off
export function amountDue(b) {
  if (['solicitud', 'finalizado'].includes(b.status) || isClosed(b)) return 0
  return Math.max(0, b.total_price - b.advance_paid)
}

// Whole days from today to the event: 0 is today, 1 is tomorrow
export const daysUntil = (b) =>
  Math.round((parseDay(b.start_datetime.slice(0, 10)) - parseDay(toDateString(new Date()))) / 86400000)

// Its day has passed and, if the party went on after midnight, it has ended too
export const isOver = (b) => daysUntil(b) < 0 && Date.parse(b.end_datetime) < Date.now()

// A reserved date that hasn't passed, so there is a party to invite people to
export const canInvite = (b) =>
  ['apartado', 'liquidado', 'liquidado_entregado', 'entregado'].includes(b.status) && !isOver(b)

// How long until the event. Nothing once it is over
export function countdownText(b) {
  const days = daysUntil(b)
  if (isOver(b)) return ''
  return days <= 0 ? 'Es hoy' : days === 1 ? 'Es mañana' : `Faltan ${days} días`
}

// "sábado 2 de enero", with the year if asked
export function eventDay(b, year) {
  return parseDay(b.start_datetime.slice(0, 10))
    .toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year }).replace(',', '')
}

// What the first payment has to be to reserve the date. 0 once something is paid or when it is the whole price
export const depositToReserve = (b, minimum) =>
  ['solicitud', 'aceptacion'].includes(b.status) && !(Number(b.advance_paid) > 0) && minimum < Number(b.total_price) ? minimum : 0

// What the client has to do, or wait for
export function nextStep(b) {
  const due = amountDue(b)
  if (b.status === 'solicitud') return 'La estamos revisando. Te avisamos en cuanto la confirmemos.'
  if (b.status === 'aceptacion') return 'Falta tu anticipo para apartar la fecha.'
  if (b.status === 'finalizado') return '¡Gracias por celebrar con nosotros!'
  if (b.status === 'cancelado') return 'Este evento está cancelado.'
  if (b.status === 'rechazado') return 'No pudimos aceptar esta solicitud.'
  return due ? `Te falta pagar ${formatMoney(due)}.` : 'Ya está todo pagado.'
}
