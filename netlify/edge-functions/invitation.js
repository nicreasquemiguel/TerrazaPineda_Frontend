// WhatsApp and Facebook read the page of an invitation without running the site,
// so Netlify writes the title, date and picture of the party in its HTML
import { NOINDEX, previewTags } from '../../src/utils/previewTags.js'

const API = 'https://api.terrazapineda.com/api/bookings/invitations'
const MARKED = /<!-- page-preview -->[\s\S]*<!-- page-preview -->/

const find = (token) => fetch(`${API}/${token}/`, { signal: AbortSignal.timeout(2500) })
  .then((response) => (response.ok ? response.json() : null))
  .catch(() => null)

export default async function invitation(request, context) {
  const token = encodeURIComponent(new URL(request.url).pathname.split('/')[2] || '')
  const [response, party] = await Promise.all([context.next(), token ? find(token) : null])
  if (!party || party.cancelled) return response // the general preview

  const day = new Date(`${party.date}T12:00:00Z`)
    .toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(',', '')
  const tags = previewTags({
    title: party.title,
    description: `${party.invites} a su fiesta, el ${day} en ${party.venue.name}. Mira la hora y cómo llegar.`,
    image: `${API}/${token}/preview.jpg`,
    alt: `Invitación: ${party.title}`,
  }, NOINDEX)

  const headers = new Headers(response.headers)
  for (const name of ['etag', 'content-length', 'content-encoding']) headers.delete(name) // of the general page
  return new Response((await response.text()).replace(MARKED, () => tags), { status: response.status, headers })
}

export const config = { path: '/invitacion/*', onError: 'bypass' }
