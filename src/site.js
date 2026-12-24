// The whole site works without this file. It adds the theme switch, search, filters, the story guide and the clocks.
(() => {
  const root = document.documentElement
  const toggle = document.querySelector('.theme')
  const isDark = () => root.dataset.theme !== 'light'
  const paint = () => {
    toggle.setAttribute('aria-label', isDark() ? 'Use the light theme' : 'Use the dark theme')
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor
  }
  toggle.hidden = false
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const flip = () => {
    root.dataset.theme = isDark() ? 'light' : 'dark'
    try { localStorage.setItem('aatika-theme', root.dataset.theme) } catch { /* private mode */ }
    paint()
  }
  toggle.addEventListener('click', async () => {
    if (!document.startViewTransition || calm.matches) return flip()
    const box = toggle.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    root.classList.add('flip')
    const change = document.startViewTransition(flip)
    change.finished.finally(() => root.classList.remove('flip'))
    try {
      await change.ready
      root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'cubic-bezier(.65,0,.2,1)', pseudoElement: '::view-transition-new(root)' })
    } catch { /* skipped, the theme has still changed */ }
  })

  paint()

  // The phone menu shouldn't still be open after Back.
  const menu = document.getElementById('menu')
  addEventListener('pagehide', () => menu.hidePopover?.())

  // Search: every page, plus each product. Press / anywhere.
  const dialog = document.querySelector('.search')
  const opener = document.querySelector('.find')
  if (dialog?.showModal) {
    const input = dialog.querySelector('input')
    const list = dialog.querySelector('ul')
    const none = dialog.querySelector('p')
    const entries = JSON.parse(document.getElementById('places').textContent).map(([title, group, href, words]) => ({ title, group, href, words }))
    const show = () => {
      const terms = input.value.toLowerCase().split(/\s+/).filter(Boolean)
      const found = entries.filter((entry) => terms.every((term) => `${entry.title} ${entry.group} ${entry.words}`.toLowerCase().includes(term))).slice(0, 8)
      list.replaceChildren(...found.map((entry) => {
        const item = document.createElement('li')
        const link = document.createElement('a')
        const group = document.createElement('span')
        link.href = entry.href
        link.textContent = entry.title
        group.textContent = entry.group
        link.append(group)
        item.append(link)
        return item
      }))
      none.hidden = found.length > 0
    }
    const open = () => { input.value = ''; show(); dialog.showModal(); input.focus() }
    opener.hidden = false
    opener.addEventListener('click', open)
    input.addEventListener('input', show)
    dialog.addEventListener('click', (event) => { if (event.target === dialog || event.target.closest('a')) dialog.close() })
    dialog.addEventListener('keydown', (event) => {
      const links = [...list.querySelectorAll('a')]
      const at = links.indexOf(document.activeElement)
      if (event.key === 'Enter' && document.activeElement === input) { event.preventDefault(); links[0]?.click() }
      if (event.key === 'ArrowDown') { event.preventDefault(); links[Math.min(at + 1, links.length - 1)]?.focus() }
      if (event.key === 'ArrowUp') { event.preventDefault(); if (at > 0) links[at - 1].focus(); else input.focus() }
    })
    addEventListener('keydown', (event) => {
      const typing = event.target.closest?.('input, textarea, [contenteditable]')
      const wanted = (event.key === '/' && !typing) || (event.key === 'k' && (event.metaKey || event.ctrlKey))
      if (wanted && !dialog.open) { event.preventDefault(); open() }
    })
  }

  // Work: show only the products that match.
  const filters = document.querySelector('.filters')
  if (filters) {
    const products = [...document.querySelectorAll('.product')]
    const status = filters.querySelector('[role=status]')
    const choose = (tag) => {
      let count = 0
      for (const product of products) {
        product.hidden = Boolean(tag) && !product.dataset.tags.split(' ').includes(tag)
        if (!product.hidden) count += 1
      }
      for (const button of filters.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.tag === tag))
      status.textContent = `${count} ${count === 1 ? 'product' : 'products'}`
    }
    filters.hidden = false
    filters.addEventListener('click', (event) => {
      const button = event.target.closest('button')
      if (!button) return
      const apply = () => choose(button.dataset.tag)
      if (document.startViewTransition && !calm.matches) document.startViewTransition(apply)
      else apply()
    })
    choose('')
  }

  // Point at a service or a post and the line under the title describes it.
  const answer = document.querySelector('.hero .lead')
  const talkers = matchMedia('(hover: hover)').matches && answer ? [...document.querySelectorAll('[data-say]')] : []
  if (talkers.length) {
    const usual = answer.textContent
    const say = (text, tone) => {
      if (answer.textContent === text) return
      answer.textContent = text
      answer.style.color = tone
      if (!calm.matches) answer.animate({ opacity: [0, 1], translate: ['0 .5em', '0 0'] }, { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' })
    }
    // Keep room for the longest line, so the list never moves under the pointer.
    const room = () => {
      const now = answer.textContent
      answer.style.minHeight = ''
      const tallest = Math.max(...[usual, ...talkers.map((link) => link.dataset.say)].map((text) => { answer.textContent = text; return answer.offsetHeight }))
      answer.textContent = now
      answer.style.minHeight = `${tallest}px`
    }
    document.fonts.ready.then(room)
    addEventListener('resize', room)
    for (const link of talkers) {
      const start = () => say(link.dataset.say, getComputedStyle(link).getPropertyValue('--tone'))
      const stop = () => say(usual, '')
      link.addEventListener('pointerenter', start)
      link.addEventListener('focus', start)
      link.closest('ul').addEventListener('pointerleave', stop)
      link.addEventListener('blur', stop)
    }
  }

  // Results: a title unscrambles itself when it's pointed at.
  const signs = '#%&/\\<>=+*01'
  for (const link of calm.matches ? [] : document.querySelectorAll('.results a')) {
    const title = link.querySelector('strong')
    const text = title.textContent
    let timer = 0
    link.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || timer) return
      let shown = 0
      title.setAttribute('aria-label', text)
      title.style.minHeight = `${title.offsetHeight}px`
      timer = setInterval(() => {
        shown += 1
        title.textContent = [...text].map((letter, at) => (at < shown || letter === ' ' ? letter : signs[(at * 7 + shown * 3) % signs.length])).join('')
        if (shown >= text.length) { clearInterval(timer); timer = 0; title.removeAttribute('aria-label'); title.style.minHeight = '' }
      }, 26)
    })
  }

  // Mark where the reader is: in the Treasure Fox story, and in an article's contents.
  const follow = (links, box) => {
    const stops = links.map((link) => document.getElementById(link.hash.slice(1)))
    let waiting = false
    const update = () => {
      waiting = false
      const line = innerHeight * 0.45
      let current = -1
      stops.forEach((stop, index) => { if (stop && stop.getBoundingClientRect().top < line) current = index })
      links.forEach((link, index) => {
        if (index === current) link.setAttribute('aria-current', 'true')
        else link.removeAttribute('aria-current')
        link.classList.toggle('passed', index < current)
      })
      if (box) box.classList.toggle('on', current >= 0 && stops.at(-1).getBoundingClientRect().bottom > line)
    }
    addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(update) } }, { passive: true })
    addEventListener('resize', update)
    update()
  }
  const guide = document.querySelector('.guide')
  if (guide) follow([...guide.children], guide)
  const contents = [...document.querySelectorAll('.toc a')]
  if (contents.length) follow(contents)

  // The footer knows what time it is here.
  const now = document.getElementById('now')
  const tell = () => {
    const here = { timeZone: 'Asia/Kolkata' }
    const hour = Number(new Date().toLocaleTimeString('en-GB', { ...here, hour: '2-digit' }).slice(0, 2))
    const mood = hour < 7 ? 'I’m probably asleep. Write anyway.' : hour < 11 ? 'First chai of the day.' : hour < 19 ? 'I’m likely at my desk.' : 'Still up. Say hello.'
    now.textContent = `It’s ${new Date().toLocaleTimeString([], { ...here, hour: 'numeric', minute: '2-digit' })} in Bombay. ${mood}`
  }
  tell()
  setInterval(tell, 15000)

  const line = document.getElementById('local-time')
  if (line) {
    const bombay = document.getElementById('bombay-time')
    const time = { hour: 'numeric', minute: '2-digit' }
    const tick = () => {
      const now = new Date()
      const here = now.toLocaleTimeString([], time)
      const there = now.toLocaleTimeString([], { ...time, timeZone: 'Asia/Kolkata' })
      line.textContent = here === there ? '' : `It’s ${here} where you are. `
      bombay.textContent = `, where it’s ${there}`
    }
    tick()
    setInterval(tick, 15000)
  }
})()
