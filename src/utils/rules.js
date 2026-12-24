import { formatMoney } from '@/utils/money'
import { formatTimeAmPm } from '@/stores/venueConfig'

// Values from Configuración that a rule's text can use. Staff write the token and
// customers see the current value, so the rules never contradict the settings.
export const RULE_VALUES = [
  { token: '{anticipo}', label: 'Anticipo', value: c => formatMoney(c.minimumDeposit) },
  { token: '{dias_cambio_fecha}', label: 'Días para cambiar fecha', value: c => c.dateChangeNoticeDays },
  { token: '{dias_cancelacion}', label: 'Días para cancelar', value: c => c.cancellationRefundThresholdDays },
  { token: '{porcentaje_reembolso}', label: 'Porcentaje de reembolso', value: c => `${c.cancellationRefundPercent}%` },
  { token: '{hora_apertura}', label: 'Hora de apertura', value: c => formatTimeAmPm(c.openTime) },
  { token: '{hora_cierre}', label: 'Hora de cierre', value: c => formatTimeAmPm(c.closeTime) },
]

export function fillRuleValues(text, config) {
  return RULE_VALUES.reduce((result, { token, value }) => result.replaceAll(token, value(config)), text || '')
}
