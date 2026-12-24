# Aatika Khan's website

The source of [aatikakhan.github.io](https://aatikakhan.github.io/). A small Node script renders every page to plain HTML, so there's no framework to load and search engines get the full text.

```bash
npm install
npm run dev     # http://localhost:5173, rebuilds on each page load
npm run build   # writes dist/
npm run check   # run after build: metadata, headings, structured data, links
npm run og      # redraws the share images after a title change (needs Chrome)
```

## Writing a post

```bash
npm run new "Title of the post"
```

This makes `posts/title-of-the-post.md`, marked as a draft. The file name becomes the address.

```
---
title: Title of the post
summary: One or two sentences for the blog list and for Google. Aim for 70 to 160 characters.
search: Optional. The title Google shows, in the words people search for.
about: Optional. The description Google shows.
updated: Optional. 2026-12-25, when you change a post.
date: 2027-01-14
draft: true
---

Plain paragraphs, with **bold**, [links](https://example.com) and lists.

## A heading

![What the picture shows](/images/picture.jpg)
```

- Pictures go in `public/images/`.
- With three or more `##` headings, the post gets a contents list.
- `series:` is optional, for example `series: System design 1 of 3`.
- Drafts show at `npm run dev` and never on the live site. To publish, delete the `draft: true` line and push to `master`.
- **If this repository is public, so is every draft pushed to it.** Keep anything private on your computer.
- No computer nearby? On GitHub, open `posts/`, choose Add file, and commit to `master`.
- The blog list, sitemap and feed update themselves. A new post shares the blog's image until you run `npm run og`.

## Where things live

- `src/services.js`: one entry per service page
- `src/content.js`: jobs, products, community, education, contact links
- `posts/`: blog posts, one Markdown file each (`src/writing.js` turns them into pages)
- `src/pages.js`: page templates and structured data
- Client detail on this site must already be public. Don't add screenshots, module lists, figures or client data without the client's OK.
- `src/scenes.js`: the drawing on each page
- `src/play.js`: the ball and thread on every page, and the name on the home page
- `src/finale.js`: the explosions when the ball hits a word
- `src/sound.js`: the click and the swipe, and the speaker button
- `src/touch.js`: the drawings and lines that can be handled
- `src/styles.css`: styles, dark by default with a light theme

Pushing to `master` deploys through GitHub Actions.

`public/googleaf6ae0dbb962a14f.html` proves to Google Search Console who owns the site. Keep it.
