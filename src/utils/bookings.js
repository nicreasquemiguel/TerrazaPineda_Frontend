const STATUSES = {
  solicitud:           { label: 'Solicitud',             badge: 'bg-gray-200 text-gray-800' },
  aceptacion:          { label: 'Aceptado',              badge: 'bg-blue-100 text-blue-800' },
  apartado:            { label: 'Apartado',              badge: 'bg-orange-100 text-orange-800' },
  liquidado:           { label: 'Liquidado',             badge: 'bg-green-100 text-green-800' },
  liquidado_entregado: { label: 'Liquidado y entregado', badge: 'bg-green-100 text-green-800' },
  entregado:           { label: 'Entregado',             badge: 'bg-teal-100 text-teal-800' },
  finalizado:          { label: 'Finalizado',            badge: 'bg-purple-100 text-purple-800' },
  rechazado:           { label: 'Rechazado',             badge: 'bg-red-100 text-red-800' },
  cancelado:           { label: 'Cancelado',             badge: 'bg-gray-100 text-gray-700' },
}

export const BOOKING_STATUSES = Object.keys(STATUSES)
export const statusLabel = (status) => STATUSES[status]?.label || status
export const statusBadge = (status) => STATUSES[status]?.badge || 'bg-gray-100 text-gray-800'

// Events imported from Google Calendar carry their name in the description
export function bookingLabel(b) {
  if (b.description?.startsWith('[GCal]\n')) {
    return b.description.split('\n')[1]?.trim() || 'Sin nombre'
  }
  const name = `${b.user?.first_name || ''} ${b.user?.last_name || ''}`.trim()
  return name || b.description?.slice(0, 30) || 'Sin nombre'
}

// A request isn't a sale yet, and nothing is owed on an event that is wrapped up
export function amountDue(b) {
  if (['solicitud', 'finalizado'].includes(b.status)) return 0
  return Math.max(0, b.total_price - b.advance_paid)
}
