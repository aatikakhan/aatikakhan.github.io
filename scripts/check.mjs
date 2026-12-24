// Checks the built site: metadata, headings, structured data, internal links and anchors.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pages, SITE } from '../src/pages.js'

const problems = []
const seen = { title: new Map(), description: new Map() }
const fileFor = (path) => (path === '/404' ? 'dist/404.html' : join('dist', path, path.endsWith('/') ? 'index.html' : ''))
let links = 0

for (const page of pages) {
  const html = readFileSync(fileFor(page.path), 'utf8')
  const flag = (message) => problems.push(`${page.path}: ${message}`)
  if (page.title.length > 65) flag(`title is ${page.title.length} characters`)
  if (!page.noindex && (page.description.length < 70 || page.description.length > 165)) flag(`description is ${page.description.length} characters`)
  for (const field of ['title', 'description']) {
    if (seen[field].has(page[field])) flag(`${field} repeats ${seen[field].get(page[field])}`)
    seen[field].set(page[field], page.path)
  }
  if ((html.match(/<h1/g) || []).length !== 1) flag('needs exactly one h1')
  if (!page.noindex && !html.includes(`rel="canonical" href="${SITE}${page.path}"`)) flag('canonical is wrong')
  if (!existsSync(`dist/og/${page.og}.png`)) flag('share image is missing')
  JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
  if (/undefined|\[object/.test(html)) flag('contains an unrendered value')
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])
  if (new Set(ids).size !== ids.length) flag('duplicate id')
  for (const [, href] of html.matchAll(/(?:href|src)="([/#][^"]*)"/g)) {
    links += 1
    if (href.startsWith('#')) {
      if (!ids.includes(href.slice(1))) flag(`broken anchor ${href}`)
    } else {
      const [target, anchor] = href.split('#')
      const file = fileFor(target)
      if (!existsSync(file)) flag(`broken link ${href}`)
      else if (anchor && !readFileSync(file, 'utf8').includes(`id="${anchor}"`)) flag(`missing anchor ${href}`)
    }
  }
}
console.log(problems.length ? problems.join('\n') : `${pages.length} pages and ${links} internal links are fine`)
process.exitCode = problems.length ? 1 : 0
