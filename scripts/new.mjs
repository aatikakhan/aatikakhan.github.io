// Starts a blog post: npm run new "Title of the post"
import { mkdirSync, writeFileSync } from 'node:fs'

const title = process.argv.slice(2).join(' ').trim()
const slug = title.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
if (!slug) {
  console.error('Give the post a title: npm run new "What I learned this week"')
  process.exit(1)
}
const now = new Date()
const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-')
const file = `posts/${slug}.md`
mkdirSync('posts', { recursive: true })
try {
  writeFileSync(file, `---
title: ${title}
summary: One or two sentences for the blog list and for Google.
date: ${date}
draft: true
---

Start writing here.

## A heading

More words.
`, { flag: 'wx' })
} catch (error) {
  if (error.code !== 'EEXIST') throw error
  console.error(`${file} already exists`)
  process.exit(1)
}
console.log(`Write in ${file}\nPreview: npm run dev, then http://localhost:5173/blog/${slug}/\nWhen it's ready, delete the "draft: true" line.`)
