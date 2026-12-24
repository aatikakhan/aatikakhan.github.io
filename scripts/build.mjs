// Renders every page to plain HTML in dist/. No framework, no runtime bundle.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { feed, pages, SITE } from '../src/pages.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const read = (path) => readFileSync(join(root, path))
const write = (path, data) => {
  const file = join(dist, path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, data)
}

rmSync(dist, { recursive: true, force: true })
cpSync(join(root, 'public'), dist, { recursive: true })

write('fonts/mona.woff2', read('node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wdth-normal.woff2'))

const css = read('src/styles.css').toString().replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '')
const script = (name, ...parts) => {
  const code = [...parts, name].map((part) => read(`src/${part}.js`)).join('\n;')
  const file = `${name}.${createHash('sha256').update(code).digest('hex').slice(0, 8)}.js`
  write(file, code)
  return file
}
const jsName = script('site')
const playName = script('play', 'finale')
const touchName = script('touch', 'sound')

for (const page of pages) {
  const file = page.path === '/404' ? '404.html' : join(page.path.slice(1), 'index.html')
  write(file, page.html({ css, jsName, playName, touchName }))
}

// Addresses that were public once keep working.
const moved = { services: '/#services', 'blog/designing-a-marketplace-as-one-engineer': '/blog/designing-a-marketplace/' }
for (const [from, to] of Object.entries(moved)) {
  write(`${from}/index.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="https://aatikakhan.github.io${to.split('#')[0]}"><meta http-equiv="refresh" content="0;url=${to}"><a href="${to}">This page has moved</a></html>`)
}

const listed = pages.filter((page) => !page.noindex)
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed
    .map((page) => `  <url><loc>${SITE}${page.path}</loc>${page.updated ? `<lastmod>${page.updated}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>\n`,
)
write('feed.xml', feed)
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`Built ${pages.length} pages`)
