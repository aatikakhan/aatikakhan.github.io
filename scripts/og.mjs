// Regenerates the 1200x630 share images in public/og. Run by hand after changing a page title.
// Needs Google Chrome; set CHROME to its path if it isn't in the default macOS location.
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'

import { pages } from '../src/pages.js'

const run = promisify(execFile)
const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const css = readFileSync('src/styles.css', 'utf8').replace(/\/fonts\//g, `file://${resolve('dist/fonts')}/`)

const temp = mkdtempSync(join(tmpdir(), 'og-'))
const out = resolve('public/og')
mkdirSync(out, { recursive: true })
const jobs = pages.filter((page) => !page.noindex)

const shoot = async (page) => {
  const html = page.html({ css: '', jsName: '', playName: '' })
  const heading = html.match(/<h1>(.*?)<\/h1>/)[1].replace(/ <span class="role".*/, '').replace(/<[^>]+>/g, '')
  const home = page.key === 'home'
  const size = home ? 178 : 104
  const file = join(temp, `${page.og}.html`)
  writeFileSync(
    file,
    `<!doctype html><html><meta charset="utf-8"><style>${css}*{animation:none!important}
.og{position:relative;width:1200px;height:630px;display:flex;flex-direction:column;justify-content:flex-end;padding:64px}
.og .stripe{margin:36px 0 0;height:6px}
.og h1{font-size:${size}px;max-width:${home ? 'none' : '1000px'};white-space:${home ? 'nowrap' : 'normal'}}.og p{font-size:30px;margin-top:20px}</style>
<body><div class="og"><h1>${heading}</h1><div class="stripe"></div><p>${home ? 'Fractional CTO and head of engineering' : 'Aatika Khan'}</p></div></body></html>`,
  )
  await run(chrome, ['--headless=new', `--user-data-dir=${join(temp, `profile-${page.og}`)}`, '--hide-scrollbars', '--allow-file-access-from-files', '--window-size=1200,630', `--screenshot=${join(out, `${page.og}.png`)}`, `file://${file}`])
}

// Chrome sometimes crashes while closing, after the image is saved. That is fine; a missing or old image is not.
const started = Date.now()
const saved = (page) => {
  const file = join(out, `${page.og}.png`)
  return existsSync(file) && statSync(file).mtimeMs > started
}
const attempt = async (page, tries = 3) => {
  await shoot(page).catch(() => {})
  if (saved(page)) return
  if (tries === 1) throw new Error(`No share image for ${page.og}`)
  await attempt(page, tries - 1)
}
const queue = [...jobs]
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) { const page = queue.shift(); await attempt(page) } }))
rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
console.log(`Wrote ${jobs.length} share images`)
