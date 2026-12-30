import fs from 'node:fs'
import path from 'node:path'
import { CLAIM_PAGE, INVITATION_PAGE, PAGES, SITE } from './src/data/pages.js'
import { NOINDEX, canonical, ogUrl, previewTags } from './src/utils/previewTags.js'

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
        return ctx.server ? html.replace(MARK, previewTags(PAGES['/'])) : html
      },
    },
    closeBundle() {
      const file = path.join(outDir, 'index.html')
      if (!fs.existsSync(file)) return // the build failed
      const html = fs.readFileSync(file, 'utf8')
      const write = (name, tags) => fs.writeFileSync(path.join(outDir, name), html.replace(MARK, () => tags))
      for (const [route, page] of Object.entries(PAGES)) {
        const url = SITE + route
        // index.html is also login and the panel, so it doesn't say it is the home page. The site adds that
        if (route === '/') write('index.html', previewTags(page, ogUrl(url)))
        else write(`${route.slice(1)}.html`, previewTags(page, ogUrl(url), canonical(url)))
      }
      write('vincular.html', previewTags(CLAIM_PAGE, NOINDEX))
      // The marks stay, so Netlify can put the title and picture of each party between them
      write('invitacion.html', `${MARK}\n    ${previewTags(INVITATION_PAGE, NOINDEX)}\n    ${MARK}`)
    },
  }
}
