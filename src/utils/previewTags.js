// The tags WhatsApp, Facebook and Google read before running the site. Used by the build
// (vite-page-previews.js) and by Netlify for each invitation (netlify/edge-functions/invitation.js)
import { SITE } from '../data/pages.js'

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// `data-page` marks what the site itself changes when someone moves to another page (src/utils/seo.js)
export const ogUrl = (url) => `<meta property="og:url" content="${url}" />`
export const canonical = (url) => `<link rel="canonical" href="${url}" data-page />`
export const NOINDEX = '<meta name="robots" content="noindex" data-page />'

export function previewTags(page, ...tags) {
  const image = page.image.startsWith('https:') ? page.image : `${SITE}/compartir/${page.image}`
  return [
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Terraza Pineda" />',
    '<meta property="og:locale" content="es_MX" />',
    `<meta property="og:title" content="${escape(page.title)}" />`,
    `<meta property="og:description" content="${escape(page.description)}" />`,
    `<meta property="og:image" content="${escape(image)}" />`,
    '<meta property="og:image:type" content="image/jpeg" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${escape(page.alt)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    ...tags,
  ].join('\n    ')
}
