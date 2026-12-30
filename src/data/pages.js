// What Google shows of each public page, and WhatsApp and Facebook when someone shares its link.
// The build writes it in the HTML (vite-page-previews.js), because those apps don't run the site.
// The same pages are in public/sitemap.xml
export const SITE = 'https://terrazapineda.com'

const POOL = { image: 'inicio.jpg', alt: 'La alberca y el área techada de Terraza Pineda al atardecer' }

export const PAGES = {
  '/': {
    title: 'Terraza Pineda | Renta de terraza con alberca en Zapopan',
    description: 'Renta de terraza privada con alberca climatizada en Zapopan, Jalisco. Paquetes para cumpleaños, albercadas y fiestas.',
    ...POOL,
  },
  '/precios': {
    title: 'Precios y paquetes - Terraza Pineda',
    description: 'Precios de los paquetes para rentar Terraza Pineda en Zapopan según tu número de invitados, con alberca climatizada, mobiliario y asador.',
    image: 'precios.jpg',
    alt: 'Mesas listas bajo el área techada de Terraza Pineda, de noche',
  },
  '/fotos': {
    title: 'Fotos - Terraza Pineda',
    description: 'Fotos de Terraza Pineda en Zapopan: la alberca, el área techada, las mesas y la terraza de noche.',
    image: 'fotos.jpg',
    alt: 'Terraza Pineda con luces cálidas al atardecer',
  },
  '/reservar': {
    title: 'Reservar - Terraza Pineda',
    description: 'Revisa las fechas disponibles y reserva Terraza Pineda en Zapopan para tu cumpleaños, albercada o reunión.',
    image: 'reservar.jpg',
    alt: 'Mesas redondas en Terraza Pineda, de día',
  },
  '/preguntas-frecuentes': {
    title: 'Preguntas frecuentes - Terraza Pineda',
    description: 'Cómo apartar tu fecha, cancelaciones, cambios, música e invitados adicionales: respuestas sobre la renta de Terraza Pineda en Zapopan.',
    ...POOL,
  },
  '/reglamento': {
    title: 'Reglamento - Terraza Pineda',
    description: 'Horario, reglas de uso, cambios de fecha y cancelaciones de Terraza Pineda en Zapopan.',
    ...POOL,
  },
}

// The link staff send to a client by WhatsApp. It has its own preview but stays out of Google
export const CLAIM_PAGE = {
  title: 'Tu reserva en Terraza Pineda',
  description: 'Entra o crea tu cuenta para ver tu fecha, tus pagos y los detalles de tu evento.',
  image: 'reserva.jpg',
  alt: POOL.alt,
}

// An invitation whose details could not be read in time. See netlify/edge-functions/invitation.js
export const INVITATION_PAGE = {
  title: 'Tienes una invitación',
  description: 'Mira la fecha, la hora y cómo llegar a Terraza Pineda, en Zapopan.',
  ...POOL,
}
