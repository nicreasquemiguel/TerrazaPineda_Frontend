// Keeps the title and what Google reads right when someone moves inside the site
import { PAGES, SITE } from '@/data/pages'

const tag = (selector) => document.head.querySelector(selector)

function setTag(name, attributes) {
  document.head.querySelectorAll(`${name}[data-page]`).forEach((element) => element.remove())
  if (!attributes) return
  const element = document.createElement(name)
  Object.entries({ ...attributes, 'data-page': '' }).forEach(([key, value]) => element.setAttribute(key, value))
  document.head.append(element)
}

export function updateHead(route) {
  // /faq is another address of /preguntas-frecuentes
  const path = route.matched.at(-1)?.aliasOf?.path || route.path.replace(/(.)\/$/, '$1')
  const page = PAGES[path]
  document.title = page?.title || (route.meta.title ? `${route.meta.title} - Terraza Pineda` : PAGES['/'].title)
  tag('meta[name="description"]').content = (page || PAGES['/']).description
  // One address for each public page. The rest (login, bookings, the panel) stay out of Google
  setTag('link', page && { rel: 'canonical', href: SITE + path })
  setTag('meta', !page && { name: 'robots', content: 'noindex' })
}
