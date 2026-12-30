// What Google shows of each page. The same pages are in public/sitemap.xml
const tag = (selector) => document.head.querySelector(selector)
const HOME_TITLE = document.title
const DESCRIPTIONS = {
  '/': tag('meta[name="description"]').content,
  '/precios': 'Precios de los paquetes para rentar Terraza Pineda en Zapopan según tu número de invitados, con alberca climatizada, mobiliario y asador.',
  '/fotos': 'Fotos de Terraza Pineda en Zapopan: la alberca, el área techada, las mesas y la terraza de noche.',
  '/reservar': 'Revisa las fechas disponibles y reserva Terraza Pineda en Zapopan para tu cumpleaños, albercada o reunión.',
  '/preguntas-frecuentes': 'Cómo apartar tu fecha, cancelaciones, cambios, música e invitados adicionales: respuestas sobre la renta de Terraza Pineda en Zapopan.',
  '/reglamento': 'Horario, reglas de uso, cambios de fecha y cancelaciones de Terraza Pineda en Zapopan.',
}

function setTag(name, attributes) {
  const selector = `${name}[data-page]`
  tag(selector)?.remove()
  if (!attributes) return
  const element = document.createElement(name)
  Object.entries({ ...attributes, 'data-page': '' }).forEach(([key, value]) => element.setAttribute(key, value))
  document.head.append(element)
}

export function updateHead(route) {
  // /faq is another address of /preguntas-frecuentes
  const path = route.matched.at(-1)?.aliasOf?.path || route.path.replace(/(.)\/$/, '$1')
  const description = DESCRIPTIONS[path]
  document.title = route.meta.title ? `${route.meta.title} - Terraza Pineda` : HOME_TITLE
  tag('meta[name="description"]').content = description || DESCRIPTIONS['/']
  // One address for each public page. The rest (login, bookings, the panel) stay out of Google
  setTag('link', description && { rel: 'canonical', href: `https://terrazapineda.com${path}` })
  setTag('meta', !description && { name: 'robots', content: 'noindex' })
}
