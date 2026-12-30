import { WHATSAPP_PHONE, whatsappLink } from '@/utils/contact'

// Shown on Home and Precios. It is only advertised: booking totals don't include it,
// so staff add it to each booking as a discount.
export const WEEKDAY_PROMO = {
  title: 'Descuentos entre semana',
  note: 'De lunes a jueves. No aplica en días festivos. Aplican otras restricciones.',
  ask: 'Pregunta por los descuentos disponibles',
  askUrl: whatsappLink(WHATSAPP_PHONE, 'Hola, ¿qué descuentos tienen disponibles entre semana?'),
}
