// Local preview: rebuilds on each page load and serves dist/ the way GitHub Pages does.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain' }
const port = Number(process.env.PORT) || 5173

createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname))
  if (!extname(path)) {
    try {
      execFileSync('node', ['scripts/build.mjs'], { env: { ...process.env, DRAFTS: '1' }, stdio: 'pipe' })
    } catch (error) {
      response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end(String(error.stderr))
      return
    }
  }
  let file = join('dist', path)
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith('/')) {
      response.writeHead(301, { location: `${path}/` }).end()
      return
    }
    file = join(file, 'index.html')
  }
  const found = existsSync(file)
  if (!found) file = 'dist/404.html'
  if (!existsSync(file)) {
    response.writeHead(404).end()
    return
  }
  response.writeHead(found ? 200 : 404, { 'content-type': types[extname(file)] || 'application/octet-stream' })
  response.end(readFileSync(file))
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`))
