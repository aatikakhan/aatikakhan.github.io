// The whole site works without this file. It adds the theme switch, filters, the article contents and the clocks.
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

  // Mark where the reader is: in an article's contents.
  const follow = (links) => {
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
      })
    }
    addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(update) } }, { passive: true })
    addEventListener('resize', update)
    update()
  }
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

  // Home: a row of work opens when the cursor or the keyboard reaches it. On a phone, scrolling does it.
  const rows = [...document.querySelectorAll('.proof li')]
  if (rows.length) {
    const open = (row) => { for (const item of rows) item.classList.toggle('on', item === row) }
    for (const row of rows) {
      row.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') open(row) })
      row.addEventListener('focusin', () => open(row))
    }
    if (matchMedia('(hover: none)').matches) {
      const list = rows[0].parentElement
      let queued = false
      addEventListener('scroll', () => {
        if (queued) return
        queued = true
        requestAnimationFrame(() => {
          queued = false
          const box = list.getBoundingClientRect()
          const along = (innerHeight * 0.55 - box.top) / box.height
          open(rows[Math.min(rows.length - 1, Math.max(0, Math.floor(along * rows.length)))])
        })
      }, { passive: true })
    }
  }
})()
