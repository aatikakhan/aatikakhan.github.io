// Blog posts: every .md file in posts/ becomes a page. See "Writing a post" in README.md.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { Marked } from 'marked'

const folder = new URL('../posts/', import.meta.url)
const images = new URL('../public/og/', import.meta.url)
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const plain = (html) => html.replace(/<[^>]+>/g, '')
const attr = (text) => text.replace(/"/g, '&quot;')
const slugify = (text) => plain(text).replace(/&[a-z#0-9]+;/gi, ' ').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const readPost = (file) => {
  const fail = (message) => { throw new Error(`posts/${file}: ${message}`) }
  const source = readFileSync(new URL(file, folder), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const parts = source.match(/^---\n([\s\S]*?)\n---[ \t]*(?:\n([\s\S]*))?$/)
  if (!parts) fail('start the file with the details block between two --- lines')
  const details = {}
  for (const line of parts[1].split('\n')) {
    if (!line.trim()) continue
    const at = line.indexOf(':')
    if (at < 1) fail(`can't read the line "${line}"`)
    details[line.slice(0, at).trim().toLowerCase()] = line.slice(at + 1).trim().replace(/^(["'])(.*)\1$/, '$2')
  }
  for (const field of ['title', 'summary', 'date']) if (!details[field]) fail(`add a ${field}`)
  const day = details.date.match(/^(\d{4})-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/)
  if (!day) fail('write the date like 2027-01-14')
  const slug = file.replace(/\.md$/, '')
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail('use only small letters, numbers and hyphens in the file name')

  const contents = []
  const used = new Set()
  const marked = new Marked({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens)
        // The page title is the only h1.
        const level = Math.max(2, depth)
        if (level > 2) return `<h${level}>${text}</h${level}>`
        const base = slugify(text) || 'part'
        let anchor = base
        for (let count = 2; used.has(anchor); count += 1) anchor = `${base}-${count}`
        used.add(anchor)
        contents.push([anchor, plain(text)])
        return `<h2 id="${anchor}">${text}</h2>`
      },
      image: ({ href, text }) => `<img src="${attr(href)}" alt="${attr(text)}" loading="lazy" decoding="async">`,
      table({ header, rows }) {
        const names = header.map((cell) => this.parser.parseInline(cell.tokens))
        const body = rows.map((row) => `<tr>${row.map((cell, index) => `<td data-label="${attr(plain(names[index]))}">${this.parser.parseInline(cell.tokens)}</td>`).join('')}</tr>`)
        return `<div class="scroll stackable"><table><thead><tr>${names.map((name) => `<th scope="col">${name}</th>`).join('')}</tr></thead><tbody>${body.join('')}</tbody></table></div>`
      },
    },
  })
  const html = marked.parse(parts[2] ?? '')
  const words = plain(html).split(/\s+/).filter(Boolean).length
  return {
    slug,
    title: details.title,
    dek: details.summary,
    published: details.date,
    updated: details.updated ?? details.date,
    // What Google shows, when it should differ from what the page says.
    search: details.search ?? details.title,
    about: details.about ?? details.summary,
    date: `${day[3] ? `${Number(day[3])} ` : ''}${months[day[2] - 1]} ${day[1]}`,
    kicker: details.series ?? '',
    draft: /^(true|yes)$/i.test(details.draft ?? ''),
    minutes: Math.max(1, Math.round(words / 220)),
    // Posts without their own share image use the blog's.
    og: existsSync(new URL(`${slug}.png`, images)) ? slug : 'blog',
    contents,
    html,
  }
}

// Newest first. Drafts only show in the local preview.
export const writing = readdirSync(folder)
  .filter((file) => file.endsWith('.md'))
  .map(readPost)
  .filter((post) => !post.draft || process.env.DRAFTS)
  .sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug))
