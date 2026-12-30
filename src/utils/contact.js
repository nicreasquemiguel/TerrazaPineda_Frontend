import { isImported } from '@/utils/bookings'

export const WHATSAPP_URL = 'https://api.whatsapp.com/send?phone=523323439936&text=Hola%20quiero%20rentar%20Terraza%20Pineda'
export const WHATSAPP_PHONE = '3323439936'
export const VENUE_ADDRESS = 'Privada Bugambilias 443, Vicente Guerrero, Zapopan'
// The same place as /mapa in public/_redirects
export const MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=Terraza+Pineda,+Privada+Bugambilias+443,+Vicente+Guerrero,+45134+Zapopan,+Jal.'

// Opens a chat with the message already written. Without a phone, WhatsApp asks who to send it to
export function whatsappLink(phone, text = '') {
  let digits = (phone || '').replace(/\D/g, '')
  if (digits.length === 10) digits = `52${digits}` // written without the country code
  return `https://wa.me/${digits}${text && `?text=${encodeURIComponent(text)}`}`
}

// The first phone in a text, like the notes staff write in the calendar: "+52 33 1234 5678", "33-12-34-56-78"
export function findPhone(text) {
  const candidates = (text || '').match(/\+?\d[\d \u00a0()\-\u2011.]{8,}\d/g) || []
  return candidates.find(c => c.replace(/\D/g, '').length >= 10) || ''
}

// The client's phone. An event of a staff account (like the imported ones) only has it in its notes
export const clientPhone = (b) =>
  isImported(b) || b.user?.is_staff ? findPhone(b.description) : b.user?.phone || ''
