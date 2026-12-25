export const WHATSAPP_URL = 'https://api.whatsapp.com/send?phone=523323439936&text=Hola%20quiero%20rentar%20Terraza%20Pineda'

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
