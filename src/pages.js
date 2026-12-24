import { demos } from './demos.js'
import { contact, education, experiences, products, volunteering } from './content.js'
import { services } from './services.js'
import { writing } from './writing.js'

export const SITE = 'https://aatikakhan.github.io'

const esc = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const id = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// ---------- structured data ----------

const PERSON = `${SITE}/#person`
const person = {
  '@type': 'Person',
  '@id': PERSON,
  name: 'Aatika Khan',
  url: `${SITE}/`,
  image: `${SITE}/logo.png`,
  email: `mailto:${contact.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Mumbai', addressCountry: 'IN' },
  description: 'Fractional CTO and head of engineering at Treasure Fox, who also built PandaLogs for pharma manufacturing and has shipped products for teams in the US, UK, Germany, Japan, Canada and India.',
  jobTitle: 'Head of Engineering and Fractional CTO',
  worksFor: { '@type': 'Organization', name: 'Treasure Fox', url: 'https://treasurefox.ai/' },
  sameAs: ['https://www.linkedin.com/in/aatikakhan/', contact.github, contact.twitter],
  knowsAbout: ['Product development', 'Marketplace development', 'Stripe Connect', 'Flutter', 'FastAPI', 'PostgreSQL', 'Retrieval-augmented generation', 'Custom LLMs', 'AI chatbots', 'Document extraction', 'Vector search', 'Regulated software', 'AWS', 'Fractional CTO', 'Go-to-market strategy'],
}
const business = {
  '@type': 'ProfessionalService',
  '@id': `${SITE}/#services`,
  name: 'Aatika Khan, product engineering and consulting',
  url: `${SITE}/services/`,
  image: `${SITE}/og/home.png`,
  founder: { '@id': PERSON },
  areaServed: 'Worldwide',
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Services',
    itemListElement: services.map((item) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: item.name, url: `${SITE}/services/${item.slug}/` },
    })),
  },
}
const crumbs = (...trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...trail].map(([name, path], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: SITE + path,
  })),
})

// ---------- icons ----------

const drawn = {
  arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  out: '<path d="M7 17 17 7M8 7h9v9"/>',
  call: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 2.8V7M16 2.8V7"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7.5 8 6 8-6"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  up: '<path d="M12 20V4M6 10l6-6 6 6"/>',
  menu: '<path d="M4 8.5h16M4 15.5h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>',
  moon: '<path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z"/>',
}
const logos = {
  linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  github: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  x: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
}
const icon = (name) => logos[name]
  ? `<svg class="i logo" viewBox="0 0 24 24" aria-hidden="true"><path d="${logos[name]}"/></svg>`
  : `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${drawn[name]}</svg>`

// ---------- shell ----------

const nav = [
  ['Services', '/services/', 'services'],
  ['Work', '/work/', 'work'],
  ['Blog', '/blog/', 'blog'],
  ['Resume', '/resume/', 'resume'],
  ['Contact', '/contact/', 'contact'],
]

const hints = {
  services: 'Leadership, AI, apps, go-to-market',
  work: 'Ten products, six countries',
  blog: 'Decisions, with the reasons',
  resume: 'Seven years, in order',
  contact: 'A call or an email',
}
// Links shared from the old single-page site looked like /#blog/slug and /?/blog/slug.
const oldLinks =
  "<script>(function(l){var m=(l.hash.match(/^#(blog.*|contact)$/)||l.search.match(/^\\?\\/(blog[^&]*)/)||[])[1];if(m)l.replace('/'+m.replace(/\\/$/,'')+'/')})(location)</script>"

// What the search box looks through: [title, group, link, extra words].
const also = { 'United Kingdom': 'UK', 'United States': 'US USA' }
const places = JSON.stringify([
  ...services.map((item) => [item.name, 'Services', `/services/${item.slug}/`, item.short]),
  ...products.map((item) => [item.name, 'Work', item.study || `/work/#${id(item.name)}`, `${item.place} ${also[item.place] ?? ''} ${item.tags} ${item.stack}`]),
  ...writing.map((essay) => [essay.title, 'Writing', `/blog/${essay.slug}/`, 'blog notes']),
  ['Resume', 'About', '/resume/', 'cv experience education community'],
  ['Contact', 'About', '/contact/', 'email hire'],
  ['Book a call', 'About', contact.call, 'meeting'],
  ['LinkedIn', 'About', contact.linkedin, ''],
  ['GitHub', 'About', contact.github, 'code'],
  ['X', 'About', contact.twitter, 'twitter'],
]).replace(/</g, '\\u003c')

const nextUp = (label, title, href) =>
  `<a class="next-up" href="${href}"><span>${label}</span><strong>${esc(title)}</strong>${icon('arrow')}</a>`

const ending = (heading = 'Tell me what you’re building.', text = '') => `
<section class="end">
  <h2>${heading}</h2>
  ${text ? `<p>${text}</p>` : ''}
  <div class="actions"><a class="btn" href="${contact.call}">${icon('call')}Book a call</a><a href="mailto:${contact.email}">${icon('mail')}${contact.email}</a></div>
</section>`

const page = ({ path, key, title, description, main, graph = [], og, article = false, noindex = false, end = ending() }) => ({
  path,
  title,
  description,
  noindex,
  og,
  key,
  html: ({ css, jsName, playName }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${path}">
<meta name="robots" content="index, follow, max-image-preview:large">`}
<meta name="author" content="Aatika Khan">
<meta name="theme-color" content="#0a0a0c">
<meta property="og:type" content="${article ? 'article' : 'website'}">
<meta property="og:site_name" content="Aatika Khan">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/og/${og}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@_aatikakhan_">
<link rel="icon" type="image/png" href="/logo.png">
<link rel="alternate" type="application/rss+xml" title="Aatika Khan’s blog" href="/feed.xml">
<link rel="preload" href="/fonts/mona.woff2" as="font" type="font/woff2" crossorigin>
<script>try{var t=localStorage.getItem('aatika-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>${path === '/' ? oldLinks : ''}
<style>${css}</style>
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
<script src="/${jsName}" defer></script>${main.includes('class="demo"') ? `
<script src="/${playName}" defer></script>` : ''}
</head>
<body data-page="${key}"${key === 'home' ? ' class="home"' : ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="me" href="/"><i aria-hidden="true"><b></b><b></b><b></b></i>Aatika Khan</a>
  <nav aria-label="Main"><ul>${nav.map(([label, href, name]) => `<li><a href="${href}"${name === key ? ` aria-current="${href === path ? 'page' : 'true'}"` : ''}><span data-text="${label}">${label}</span></a></li>`).join('')}</ul></nav>
  <div class="tools"><button class="find" type="button" aria-label="Search the site" aria-keyshortcuts="/" hidden>${icon('search')}</button><button class="theme" type="button" aria-label="Use the light theme" hidden>${icon('sun')}${icon('moon')}</button><a class="book" href="${contact.call}">Book a call</a><button class="open" type="button" popovertarget="menu" aria-label="Open the menu">${icon('menu')}</button></div>
</header>
<div id="menu" popover aria-label="Menu" role="dialog"><button type="button" popovertarget="menu" popovertargetaction="hide" aria-label="Close the menu" autofocus>${icon('close')}</button>
  <nav aria-label="Menu">${nav.map(([label, href, name]) => `<a href="${href}"${name === key ? ' aria-current="true"' : ''}><strong>${label}</strong><span>${hints[name]}</span></a>`).join('')}</nav>
  <a class="btn" href="${contact.call}">${icon('call')}Book a call</a></div>
<main id="main">${main}${end}</main>
<footer class="foot">
  <div class="base"><p id="now">In Bombay, working worldwide.</p><p><a href="${contact.linkedin}" aria-label="LinkedIn">${icon('linkedin')}</a><a href="${contact.github}" aria-label="GitHub">${icon('github')}</a><a href="${contact.twitter}" aria-label="X">${icon('x')}</a><a class="up" href="#main" aria-label="Back to top">${icon('up')}</a></p></div>
</footer>
<script type="application/json" id="places">${places}</script>
<dialog class="search" aria-label="Search the site"><form method="dialog"><label>${icon('search')}<input type="search" placeholder="Try “chatbot” or “pharma”" aria-label="Search the site" autocomplete="off" enterkeyhint="go"></label><button aria-label="Close">Esc</button></form><ul></ul><p hidden>Nothing here by that name. <a href="${contact.call}">Ask me directly</a></p></dialog>
</body>
</html>
`,
})

const when = (essay) => `${essay.draft ? 'Draft · ' : ''}<time datetime="${essay.published}">${essay.date}</time> · ${essay.minutes} min read`
const essayRows = (list) =>
  `<ul class="posts">${list.map((essay) => `<li><a href="/blog/${essay.slug}/" data-say="${esc(essay.dek)}">${esc(essay.title)}</a><small>${when(essay)}</small></li>`).join('')}</ul>`

const folds = (items) =>
  `<div class="folds">${items.map(([title, body]) => `<details><summary><h3>${esc(title)}</h3></summary><p>${esc(body)}</p></details>`).join('')}</div>`

const system = [
  ['Clients', [['Flutter app', 'iOS and Android'], ['Admin panel', 'settings and reviews']]],
  ['Edge', [['Reverse proxy', 'web and live traffic']]],
  ['API', [['FastAPI monolith', 'routers and services'], ['In-process jobs', 'bulk scans and seller payouts']]],
  ['Data', [['PostgreSQL', 'source of truth and vector search'], ['Redis', 'fast copies of busy pages'], ['Private storage', 'photos and media']]],
  ['External', [['Stripe', 'payments, Connect, subscriptions'], ['Delivery partners', 'parcel, freight, white-glove'], ['AI models', 'vision and assistant'], ['Notifications', 'push and email']]],
]
const diagram = `<figure class="sys" aria-label="Treasure Fox architecture">${system
  .map(([label, boxes]) => `<div><b>${label}</b><ul>${boxes.map(([name, note]) => `<li>${name}<small>${note}</small></li>`).join('')}</ul></div>`)
  .join('')}</figure>`

const grid = (items) =>
  `<div class="grid">${items.map(([title, body, href]) => `<div><h3>${href ? `<a href="${href}">${esc(title)}</a>` : esc(title)}</h3><p>${body}</p></div>`).join('')}</div>`

// ---------- pages ----------

// The home page story: Treasure Fox, one layer at a time.
const chapters = [
  ['app', 'The app', 'iOS and Android from one Flutter codebase.', ['Photograph it, list it, sell it, ship it', 'Offers and messages in chat', 'Bulk upload for dealers'], '/services/flutter-app-development/'],
  ['backend', 'The backend', 'Payments, chat, search and AI, working as one system.', ['FastAPI and PostgreSQL', 'Redis for the busiest screens', 'Background jobs you can cancel or resume'], '/services/backend-cloud-development/'],
  ['payments', 'The money', 'Every charge happens once.', ['Held until the buyer has seen the piece', 'Seller payouts, refunds and disputes', 'Repeated webhooks change nothing'], '/services/stripe-payments/'],
  ['ai', 'The intelligence', 'AI that checks its own answers.', ['Every scan checked against verified records', 'Vector search with pgvector', 'A failed scan costs the user nothing'], '/services/ai-product-development/'],
  ['servers', 'The servers', 'Deployed, watched and fixed by me.', ['Hosted on AWS', 'Separate staging and production', 'Automated deploys with GitHub Actions'], '/services/backend-cloud-development/'],
]

// What changed because of the work, most important first.
const results = [
  ['One engineer, whole product', 'Treasure Fox, US', 'The only engineer on a live marketplace: app, backend, payments and servers.', '/work/treasure-fox/', 'Flutter, FastAPI, PostgreSQL, Stripe, AWS'],
  ['No skipped steps', 'PandaLogs, India', 'A suite that takes pharma factories and labs off paper.', '/work/pandalogs/', 'E-logbooks, e-signatures, offline sync'],
  ['50% faster listing', 'eBUYgumm, UK', 'Headed mobile and redesigned how people list what they sell.', '/work/#ebuygumm', 'Flutter, PayPal'],
  ['22% more on time', 'Easeyourlife, India', 'Rebuilt the delivery app with live location and notifications.', '/work/#easeyourlife', 'Flutter, Firebase, geolocation'],
  ['Led the mobile app', 'foriio, Japan', 'Realtime messaging and project tracking for creatives and their clients.', '/work/#foriio', 'Flutter, realtime messaging'],
  ['Built from zero', 'uRyde, Germany', 'Ride sharing for people and organisations.', '/work/#uryde', 'Flutter, Firebase, BLoC'],
]

// Straight from the engineering notes.
const curious = [
  ['What if two people buy the same chair?', 'The first payment wins and the second is refunded in full, automatically. Locking the chair would stop that, but someone who wandered off mid-checkout could then block a real sale.', '/blog/payments-escrow-and-delivery-design/'],
  ['What if Stripe says the same thing twice?', 'Nothing happens. Each event is claimed once by its ID, so the second copy is ignored.', '/blog/payments-escrow-and-delivery-design/'],
  ['Why doesn’t the photo search know where a chair is from?', 'Because a photo never says “Denmark”. Countries, names and years stay out of the search, so it only compares what a camera can see.', '/blog/scans-listings-and-search-design/'],
  ['What if Redis falls over?', 'Pages get slightly slower and read from PostgreSQL instead. No money is lost.', '/blog/scans-listings-and-search-design/'],
]

const home = page({
  path: '/',
  key: 'home',
  og: 'home',
  title: 'Aatika Khan | Fractional CTO & Head of Engineering',
  description:
    'Fractional CTO and head of engineering for complex products: AI, custom LLMs, payments, marketplaces and regulated software. From idea to go-to-market, worldwide.',
  graph: [person, business, { '@type': 'WebSite', url: `${SITE}/`, name: 'Aatika Khan', publisher: { '@id': PERSON } }],
  main: `
<section class="opening">
  <h1><span class="name">Aatika Khan</span> <span class="role">Fractional CTO and head of engineering</span></h1>
  <div class="stripe" aria-hidden="true"></div>
  <p class="lead">I take complex products from idea to market: payments, AI and regulated software. I head engineering at <a href="/work/treasure-fox/">Treasure Fox</a>. Try the pieces below.</p>
  <div class="actions"><a class="btn" href="${contact.call}">${icon('call')}Book a call</a><a href="#results">See results</a></div>
</section>
<div class="story">
  <nav class="guide" aria-label="Layers of Treasure Fox">${chapters.map(([, title]) => `<a href="#${id(title)}"><span>${title}</span></a>`).join('')}</nav>
  <div>
${chapters.map(([key, title, line, facts, href]) => `  <section class="chapter" id="${id(title)}"><div><h2>${title}</h2><p class="lead">${line}</p><ul>${facts.map((fact) => `<li>${fact}</li>`).join('')}</ul><p><a href="${href}">I can build yours${icon('arrow')}</a></p></div>${demos[key]}</section>`).join('\n')}
  </div>
</div>
<section class="closing"><h2>One product. One engineer.</h2><div class="actions"><a class="btn" href="/work/treasure-fox/">Read the case study</a><a href="https://treasurefox.ai/">Visit Treasure Fox${icon('out')}</a></div></section>
<div class="shows">
  <section class="chapter" id="off-paper"><div><h2>Pharma, off paper</h2><p class="lead">PandaLogs replaces paper logbooks in drug manufacturing.</p><ul><li>Digital logs that mirror the paper ones</li><li>Steps that can’t be skipped</li><li>Lab results calculated, checked and reported</li></ul><p><a href="/work/pandalogs/">Inside PandaLogs${icon('arrow')}</a></p></div>${demos.logbook}</section>
  <section class="chapter" id="custom-ai"><div><h2>AI that knows your business</h2><p class="lead">It answers from your data, or says it can’t.</p><ul><li><a href="/services/chatbot-development/">Chatbots and assistants</a></li><li><a href="/services/ai-product-development/">RAG and custom LLMs</a></li><li>Documents and photos into data</li></ul><p><a href="/services/ai-product-development/">What I build with AI${icon('arrow')}</a></p></div>${demos.rag}</section>
</div>
<section class="section split"><h2>The roles I take on</h2>
  ${grid([
    ['Fractional CTO', 'I own the technical direction, the roadmap and the hard calls.', '/services/fractional-cto/'],
    ['Head of engineering', 'I run the team, the standards and the delivery.', '/services/head-of-engineering/'],
    ['Founding engineer', 'I take the product from nothing to live, then build the team around it.', '/services/product-development/'],
    ['Technical advisor', 'I review the architecture, the quote or the codebase before you commit.', '/services/technical-consulting/'],
  ])}
</section>
<section class="section split"><h2>Bring the idea. I’ll bring the rest</h2>
  <div>${grid([
    ['Plan', 'One conversation becomes a scope, an architecture and a first release.'],
    ['Build', 'Alone when that’s fastest: app, backend, AI, payments, servers.'],
    ['Lead', 'When it needs more hands, I head the team, split the work and review it.'],
    ['Launch', 'Positioning, pricing and the first customers. Then I stay, fix and decide what’s next with you.', '/services/go-to-market/'],
  ])}<div class="actions"><a class="btn" href="/services/product-development/">How I’d start</a><a href="/services/fractional-cto/">Lead my team</a></div></div>
</section>
<section class="section" id="results"><h2>Seven years, six countries, real results</h2>
  <ul class="results">${results.map(([result, place, text, href, stack]) => `<li><a href="${href}"><strong>${result}</strong><b>${place}</b><span>${text}</span><em>${stack}${icon('arrow')}</em></a></li>`).join('')}</ul>
</section>
<section class="section split">
  <h2>You’ll always know where things stand</h2>
  <div>
    <blockquote><p>“Conscientious and a pleasure to work with.”</p><footer>Timothy Kolke, product design leader, on <a href="${contact.linkedin}">LinkedIn</a></footer></blockquote>
    ${grid([
      ['Plain answers', 'I’ll say “you don’t need those services for now” when it’s true.'],
      ['Decisions in writing', 'I explain the choice, the trade-off and what would change it. <a href="/blog/">Read a few</a>'],
      ['At home with people', 'I co-founded Flutter Mumbai and directed Women Who Code Mumbai for three years.'],
      ['Good with designers', 'I’ve built alongside designers, web teams and founders, remotely, since 2021.'],
    ])}
  </div>
</section>
<section class="section split">
  <h2>Questions I couldn’t leave alone</h2>
  <div class="folds">${curious.map(([question, answer, href]) => `<details><summary><h3>${question}</h3></summary><p>${answer} <a href="${href}">The full story</a></p></details>`).join('')}</div>
</section>
<section class="section"><h2>How I think</h2>${essayRows(writing.slice(0, 3))}</section>`,
})

const servicesIndex = page({
  path: '/services/',
  key: 'services',
  og: 'services',
  title: 'Fractional CTO & Engineering Services | Aatika Khan',
  description:
    'Fractional CTO, head of engineering and consulting for complex products worldwide: AI and custom LLMs, marketplaces, payments and go-to-market.',
  graph: [business, person, crumbs(['Services', '/services/'])],
  main: `
<section class="hero">
  <div><h1>What I can do for you</h1><p class="lead">Lead your engineering, build the hard part, and take it to market.</p></div>
</section>
<section class="section offer">${['Lead', 'Build', 'AI', 'Launch'].map((group) => `<div><h2>${group}</h2><ul>${services.filter((item) => item.group === group).map((item) => `<li><a href="/services/${item.slug}/" data-say="${esc(item.short)}">${esc(item.label ?? item.name)}</a></li>`).join('')}</ul></div>`).join('')}</section>`,
})

const demoFor = {
  'marketplace-development': 'app',
  'stripe-payments': 'payments',
  'flutter-app-development': 'app',
  'ai-product-development': 'rag',
  'chatbot-development': 'rag',
  'business-software': 'scan',
  'backend-cloud-development': 'backend',
  'product-development': 'servers',
}

const servicePages = services.map((item, index) => {
  const after = services[(index + 1) % services.length]
  const path = `/services/${item.slug}/`
  return page({
    path,
    key: 'services',
    og: item.slug,
    title: item.title,
    description: item.description,
    graph: [
      { '@type': 'Service', name: item.name, serviceType: item.name, description: item.description, url: SITE + path, provider: { '@id': PERSON }, areaServed: 'Worldwide' },
      { '@type': 'FAQPage', mainEntity: item.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      crumbs(['Services', '/services/'], [item.name, path]),
      person,
    ],
    main: `
<section class="hero${demoFor[item.slug] ? ' with' : ''}">
  <div><p class="crumbs"><a href="/services/">All services</a></p><h1>${esc(item.h1)}</h1><p class="lead">${esc(item.intro)}</p>
  <div class="actions"><a class="btn" href="${contact.call}">${icon('call')}Book a call</a></div></div>
  ${demos[demoFor[item.slug]] ?? ''}
</section>
<section class="section split"><h2>What you get</h2>${grid(item.gets.map(([title, body]) => [title, esc(body)]))}</section>
<section class="section split"><h2>${esc(item.proof.heading)}</h2><div class="stack"><p class="lead">${esc(item.proof.text)}</p><p><a href="${item.proof.href}">${esc(item.proof.link)}</a></p></div></section>
<section class="section split"><h2>Questions</h2>${folds(item.faq)}</section>
${nextUp('Next service', after.name, `/services/${after.slug}/`)}`,
  })
})

const work = page({
  path: '/work/',
  key: 'work',
  og: 'work',
  title: 'Products Built for Startups Worldwide | Aatika Khan',
  description:
    'Marketplaces, mobile apps and AI products Aatika Khan has built for teams in the US, UK, Japan, Germany, Canada and India, with what each one involved.',
  graph: [{ '@type': 'CollectionPage', name: 'Work', url: `${SITE}/work/`, about: { '@id': PERSON } }, person, crumbs(['Work', '/work/'])],
  main: `
<section class="hero">
  <div><h1>Products I’ve built</h1><p class="lead">Ten products, some alone and some with a team.</p></div>
</section>
<section class="wrap"><div class="filters" role="group" aria-label="Filter products" hidden>${[['', 'All'], ['marketplace', 'Marketplaces'], ['payments', 'Payments'], ['ai', 'AI'], ['regulated', 'Pharma'], ['mobile', 'Mobile'], ['backend', 'Backend']].map(([tag, label]) => `<button type="button" data-tag="${tag}" aria-pressed="${tag === ''}">${label}</button>`).join('')}<span role="status"></span></div>
${products
    .map(
      (item) => `<article class="product" id="${id(item.name)}" data-tags="${item.tags}"><div><h2>${item.name}</h2><p>${item.place}</p></div><div class="measure"><p class="lead">${item.what}</p><p>${item.did}</p><p class="stackline">${item.stack}</p>${
        item.study || item.url
          ? `<p class="links">${item.study ? `<a href="${item.study}">Read the case study</a>` : ''}${item.url ? `<a href="${item.url}">Visit ${item.name}${icon('out')}</a>` : ''}</p>`
          : ''
      }</div></article>`,
    )
    .join('')}</section>
${nextUp('See how the biggest one works', 'Treasure Fox', '/work/treasure-fox/')}`,
})

const study = page({
  path: '/work/treasure-fox/',
  key: 'work',
  og: 'treasure-fox',
  title: 'Treasure Fox Case Study: AI Marketplace | Aatika Khan',
  description:
    'How one engineer built and runs Treasure Fox, an AI marketplace for mid-century furniture: Flutter app, FastAPI backend, Stripe payouts, vector search and AWS.',
  graph: [
    { '@type': 'Article', headline: 'Treasure Fox: an AI marketplace run by one engineer', author: { '@id': PERSON }, url: `${SITE}/work/treasure-fox/`, image: `${SITE}/og/treasure-fox.png`, about: { '@type': 'Organization', name: 'Treasure Fox', url: 'https://treasurefox.ai/' } },
    person,
    crumbs(['Work', '/work/'], ['Treasure Fox', '/work/treasure-fox/']),
  ],
  main: `
<section class="hero with">
  <div><p class="crumbs"><a href="/work/">All work</a></p><h1>Treasure Fox</h1><p class="lead">A live marketplace for mid-century furniture. I’m its only engineer.</p>
  <div class="actions"><a class="btn" href="https://treasurefox.ai/">Visit Treasure Fox${icon('out')}</a></div></div>
  ${demos.payments}
</section>
<section class="section split"><h2>One engineer, every layer</h2><div class="stack measure">
  <p class="lead">I’ve been the founding engineer since December 2024. I plan the system, build it, ship it and answer when something breaks.</p>
  <p>It isn’t a solo product. James set the vision, Ryan Copeland led design, and Ali built the vision AI.</p></div></section>
<section class="section split"><h2>What I built</h2><div class="grid">
  <div><h3>Payments and payouts</h3><p>Stripe holds the money until the buyer has had time to inspect the piece, then pays the seller once. Repeated webhooks, double payments, disputes and failed transfers all have a defined path. <a href="/blog/payments-escrow-and-delivery-design/">Payments design</a></p></div>
  <div><h3>Photo scans backed by records</h3><p>Each reading is checked by vector search against records a person has verified. Scans are metered, and a failed one costs the user nothing. <a href="/blog/scans-listings-and-search-design/">Scan design</a></p></div>
  <div><h3>Offers and messages</h3><p>Buyers negotiate in chat, and an accepted offer becomes a one-time price at checkout. Messages are encrypted at rest.</p></div>
  <div><h3>Delivery for furniture</h3><p>Parcel, freight, white-glove and pickup, each with its own pricing, cancel rules and failure cases.</p></div>
  <div><h3>Bulk upload for dealers</h3><p>A folder of photos or a spreadsheet becomes a set of drafts, scanned in the background and safe to cancel.</p></div>
  <div><h3>A complex system, kept simple to run</h3><p>Payments, messaging, search and AI in one FastAPI system on AWS, with staging, automated deploys and a plan for each failure. <a href="/blog/designing-a-marketplace-as-one-engineer/">Architecture</a></p></div>
</div></section>
<section class="section"><h2>How it fits together</h2>${diagram}</section>
${nextUp('Next case study', 'PandaLogs', '/work/pandalogs/')}`,
})

// Client detail here is limited to what pandalogs.com publishes. Check with the client before adding more.
const suite = [
  ['Shop floor', [['eLogbook', 'digital batch records'], ['Log configurator', 'any paper format, rebuilt on screen']]],
  ['Quality', [['APQR', 'the yearly review of every product'], ['Audit trail', 'who, what and when'], ['Review by exception', 'only problems need a reader']]],
  ['Lab', [['DMPK', 'kinetic solubility, from raw data to report']]],
  ['People', [['Document management', 'controlled documents'], ['Learning management', 'training']]],
]
const nitty = [
  ['What if someone skips a step?', 'They can’t. The next action stays locked until the one before it is complete. The error is stopped while it’s being made, not found at batch release.'],
  ['What if the cleanroom has no Wi-Fi?', 'Work carries on. Entries are kept on the device and synced when the connection comes back.'],
  ['Every factory’s logbook looks different. Then what?', 'The forms are configured, not coded. A log mirrors the paper layout people already know, so nobody has to rewrite a procedure to start.'],
  ['What makes an electronic signature count?', 'It’s tied to one person and one action, and it stays with the record. The audit trail keeps who did what and when, and can’t be quietly edited.'],
  ['Does somebody still read every page?', 'No. Records with nothing wrong pass, and the quality team looks at the exceptions.'],
  ['How does raw lab data become a client report?', 'LC-MS/MS or HPLC output goes in as it is. Concentrations and solubility are calculated, replicates are checked against set limits, and results are compared with earlier batches. A scientist only looks at what was flagged.'],
  ['What is kinetic solubility, really?', 'You dissolve a compound in a strong solvent, add it to a water-based buffer, and measure how much stays in solution before it drops out. It’s a quick early sign of whether a drug could be absorbed at all.'],
  ['How do you prove software like this works?', 'With validation in three parts: it’s installed correctly (IQ), it does what it should (OQ), and it holds up in real use (PQ). The test templates ship with the product.'],
]
const panda = page({
  path: '/work/pandalogs/',
  key: 'work',
  og: 'pandalogs',
  title: 'PandaLogs Case Study: Pharma Software | Aatika Khan',
  description:
    'Inside PandaLogs, a pharma manufacturing and lab suite: digital batch records, enforced steps, e-signatures, audit trails, offline sync, APQR and DMPK reporting.',
  graph: [
    { '@type': 'Article', headline: 'PandaLogs: taking pharma factories and labs off paper', author: { '@id': PERSON }, url: `${SITE}/work/pandalogs/`, image: `${SITE}/og/pandalogs.png`, about: { '@type': 'SoftwareApplication', name: 'PandaLogs', url: 'https://pandalogs.com/', applicationCategory: 'BusinessApplication' } },
    person,
    crumbs(['Work', '/work/'], ['PandaLogs', '/work/pandalogs/']),
  ],
  main: `
<section class="hero with">
  <div><p class="crumbs"><a href="/work/">All work</a></p><h1>PandaLogs</h1><p class="lead">Pharma factories still run on paper logbooks. I built software that replaces them.</p>
  <div class="actions"><a class="btn" href="https://pandalogs.com/">Visit PandaLogs${icon('out')}</a></div></div>
  ${demos.logbook}
</section>
<section class="section split"><h2>Why it’s hard</h2><div class="stack measure">
  <p class="lead">In pharma, a missing signature can hold up a whole batch.</p>
  <p>So the software has to be stricter than paper and still easier to use, in gloves, on a shared tablet, with no signal. It’s built around 21 CFR Part 11, the US rule for electronic records and signatures.</p></div></section>
<section class="section"><h2>One system, from shop floor to lab</h2><figure class="sys" aria-label="Main PandaLogs modules">${suite.map(([label, boxes]) => `<div><b>${label}</b><ul>${boxes.map(([name, note]) => `<li>${name}<small>${note}</small></li>`).join('')}</ul></div>`).join('')}</figure></section>
<section class="section split"><h2>The nitty-gritty</h2><div>${folds(nitty)}<p class="note">Everything here is already public. Client data, code and internal details stay private, and yours would too.</p></div></section>
<section class="section split"><h2>Need something like it?</h2><div class="stack"><p class="lead">The same ideas fit any work that has to be done in order and proved later.</p><p><a href="/services/business-software/">Business and regulated software</a></p></div></section>
${nextUp('Next case study', 'Treasure Fox', '/work/treasure-fox/')}`,
})

// ---------- blog ----------

const blog = page({
  path: '/blog/',
  key: 'blog',
  og: 'blog',
  title: 'Marketplace System Design Blog | Aatika Khan',
  description:
    'System design notes from the only engineer on a live marketplace: architecture, Stripe payments and payouts, vector search, caching, failure modes and trade-offs.',
  graph: [{ '@type': 'Blog', name: 'Aatika Khan’s blog', url: `${SITE}/blog/`, author: { '@id': PERSON } }, person, crumbs(['Blog', '/blog/'])],
  main: `
<section class="hero"><div><h1>Notes from inside the build</h1><p class="lead">How a live marketplace really works.</p></div></section>
<section class="section">${essayRows(writing)}</section>`,
})

const essays = writing.map((essay) => {
  const path = `/blog/${essay.slug}/`
  const description = essay.dek.length > 160 ? `${essay.dek.slice(0, 157).replace(/[\s,.:]+\S*$/, '')}…` : essay.dek
  const more = writing.filter((other) => other !== essay).slice(0, 3)
  return page({
    path,
    key: 'blog',
    og: essay.og,
    article: true,
    noindex: essay.draft,
    title: essay.title.length > 50 ? essay.title : `${essay.title} | Aatika Khan`,
    description,
    graph: [
      { '@type': 'BlogPosting', headline: essay.title, description: essay.dek, datePublished: essay.published, author: { '@id': PERSON }, image: `${SITE}/og/${essay.og}.png`, mainEntityOfPage: SITE + path },
      person,
      crumbs(['Blog', '/blog/'], [essay.title, path]),
    ],
    main: `
<article class="article"><p class="crumbs"><a href="/blog/">All notes</a></p><h1>${esc(essay.title)}</h1><p class="dek">${esc(essay.dek)}</p><p class="meta">${when(essay)}${essay.kicker ? ` · ${esc(essay.kicker)}` : ''}</p>
<div class="prose">${essay.contents.length > 2 ? `<nav class="toc" aria-label="In this note"><b>In this note</b><ul>${essay.contents.map(([anchor, text]) => `<li><a href="#${anchor}">${text}</a></li>`).join('')}</ul></nav>` : ''}
<div class="words">${essay.html.replace('<p>[[architecture]]</p>', () => diagram)}</div></div></article>
${more.length ? `<section class="section"><h2>Keep reading</h2>${essayRows(more)}</section>` : ''}`,
    end: ending('Building something with the same problems?', ''),
  })
})

// ---------- resume, contact, 404 ----------

const resume = page({
  path: '/resume/',
  key: 'resume',
  og: 'resume',
  title: 'Resume: Head of Engineering, Fractional CTO | Aatika Khan',
  description:
    'Resume of Aatika Khan, founding engineer and head of engineering at Treasure Fox. Seven years across Flutter, FastAPI, AWS, Stripe and AI for global startups.',
  graph: [{ '@type': 'ProfilePage', url: `${SITE}/resume/`, mainEntity: { '@id': PERSON } }, person, crumbs(['Resume', '/resume/'])],
  main: `
<section class="hero">
  <div><h1>Resume</h1><p class="lead">Head of engineering. Seven years, two marketplaces, six countries.</p>
  <div class="actions"><a class="btn" href="${contact.resume}">${icon('download')}Download PDF</a></div></div>
</section>
<section class="section"><h2>Experience</h2>${experiences
    .map(
      (job) => `<article class="job"><div><h3>${esc(job.role)}</h3><p>${job.link ? `<a href="${job.link}">${esc(job.company)}</a>` : esc(job.company)}</p><p>${job.period}</p></div><div class="measure"><p>${esc(job.summary)}</p><details class="more"><summary>Details</summary><ul>${job.contributions.map((point) => `<li>${esc(point)}</li>`).join('')}</ul></details></div></article>`,
    )
    .join('')}</section>
<section class="section split"><h2>Tools I use</h2><dl class="facts">
  <div><dt>Backend</dt><dd>Python, FastAPI, REST APIs, PostgreSQL, MySQL, Redis, Firebase, Supabase</dd></div>
  <div><dt>Mobile and web</dt><dd>Flutter, Dart, iOS, Android, React</dd></div>
  <div><dt>AI and search</dt><dd>OpenAI, Gemini, RAG, chatbots, document extraction, pgvector, semantic search</dd></div>
  <div><dt>Cloud</dt><dd>AWS (EC2, S3, RDS), Google Cloud, Docker, GitHub Actions, nginx</dd></div>
  <div><dt>Payments and integrations</dt><dd>Stripe, PayPal, RevenueCat, Shopify, Twilio</dd></div>
</dl></section>
<section class="section split"><h2>Community</h2><div class="facts">${volunteering.map((item) => `<div><h3>${esc(item.role)}, ${esc(item.org)}</h3><p>${item.period}. ${esc(item.summary)}</p></div>`).join('')}</div></section>
<section class="section split"><h2>Education</h2><div class="facts">${education.map((item) => `<div><h3>${item.name}</h3><p>${item.org}, ${item.period}</p></div>`).join('')}</div></section>
${nextUp('See it for yourself', 'Products I’ve built', '/work/')}`,
})

const contactPage = page({
  path: '/contact/',
  key: 'contact',
  og: 'contact',
  title: 'Hire a Fractional CTO | Contact Aatika Khan',
  description:
    'Hire Aatika Khan as a fractional CTO, head of engineering or technical advisor. Remote with clients worldwide. Book a 30 minute call.',
  graph: [{ '@type': 'ContactPage', url: `${SITE}/contact/`, mainEntity: { '@id': PERSON } }, person, crumbs(['Contact', '/contact/'])],
  end: '',
  main: `
<section class="hero">
  <div><h1>Let’s talk</h1><p class="lead"><span id="local-time"></span>I’m in Bombay<span id="bombay-time"></span>. Pick any slot that suits your day.</p>
  <div class="actions"><a class="btn" href="${contact.call}">${icon('call')}Book a 30 minute call</a><a href="mailto:${contact.email}">${icon('mail')}${contact.email}</a></div></div>
</section>
<section class="section split"><h2>Elsewhere</h2><ul class="places"><li><span>${icon('linkedin')}LinkedIn</span><a href="${contact.linkedin}">aatikakhan</a></li><li><span>${icon('github')}GitHub</span><a href="${contact.github}">aatikakhan</a></li><li><span>${icon('x')}X</span><a href="${contact.twitter}">_aatikakhan_</a></li></ul></section>`,
})

const missing = page({
  path: '/404',
  key: 'contact',
  og: 'home',
  noindex: true,
  title: 'Page not found | Aatika Khan',
  description: 'This page doesn’t exist.',
  end: '',
  main: `<section class="hero"><div><h1>This page isn’t here</h1><p class="lead">The link may be old. Everything on the site is one step from the home page.</p><div class="actions"><a class="btn" href="/">Go to the home page</a><a href="/services/">See services</a></div></div></section>`,
})

export const pages = [home, servicesIndex, ...servicePages, work, study, panda, blog, ...essays, resume, contactPage, missing]

// For feed readers.
export const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Aatika Khan’s blog</title><link>${SITE}/blog/</link><description>Notes from inside the build</description><language>en</language>
<atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
${writing
  .filter((essay) => !essay.draft)
  .map((essay) => `<item><title>${esc(essay.title)}</title><link>${SITE}/blog/${essay.slug}/</link><guid>${SITE}/blog/${essay.slug}/</guid><pubDate>${new Date(essay.published).toUTCString()}</pubDate><description>${esc(essay.dek)}</description></item>`)
  .join('\n')}
</channel></rss>
`
