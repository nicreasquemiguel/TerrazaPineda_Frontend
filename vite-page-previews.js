import fs from 'node:fs'
import path from 'node:path'
import { CLAIM_PAGE, PAGES, SITE } from './src/data/pages.js'

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// `data-page` marks what the site itself changes when someone moves to another page (src/utils/seo.js)
function head(page, ...tags) {
  const image = `${SITE}/compartir/${page.image}`
  return [
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Terraza Pineda" />',
    '<meta property="og:locale" content="es_MX" />',
    `<meta property="og:title" content="${escape(page.title)}" />`,
    `<meta property="og:description" content="${escape(page.description)}" />`,
    `<meta property="og:image" content="${image}" />`,
    '<meta property="og:image:type" content="image/jpeg" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${escape(page.alt)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    ...tags,
  ].join('\n    ')
}

const ogUrl = (url) => `<meta property="og:url" content="${url}" />`
const canonical = (url) => `<link rel="canonical" href="${url}" data-page />`
const NOINDEX = '<meta name="robots" content="noindex" data-page />'

const MARK = '<!-- page-preview -->'

// Netlify serves precios.html at /precios. Every other address gets index.html
export default function pagePreviews() {
  let outDir
  return {
    name: 'page-previews',
    configResolved(config) { outDir = path.resolve(config.root, config.build.outDir) },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (!html.includes(MARK)) throw new Error(`index.html has no ${MARK}`)
        // While developing there is only one file. The build fills each copy below
        return ctx.server ? html.replace(MARK, head(PAGES['/'])) : html
      },
    },
    closeBundle() {
      const file = path.join(outDir, 'index.html')
      if (!fs.existsSync(file)) return // the build failed
      const html = fs.readFileSync(file, 'utf8')
      const write = (name, ...parts) => fs.writeFileSync(path.join(outDir, name), html.replace(MARK, () => head(...parts)))
      for (const [route, page] of Object.entries(PAGES)) {
        const url = SITE + route
        // index.html is also login and the panel, so it doesn't say it is the home page. The site adds that
        if (route === '/') write('index.html', page, ogUrl(url))
        else write(`${route.slice(1)}.html`, page, ogUrl(url), canonical(url))
      }
      write('vincular.html', CLAIM_PAGE, NOINDEX)
    },
  }
}
