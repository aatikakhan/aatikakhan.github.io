// Makes the miniatures in src/demos.js playable, and the name on the home page respond to touch.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const wait = (ms) => new Promise((done) => setTimeout(done, calm.matches ? 0 : ms))

  const play = {
    app(box, say) {
      const buttons = [...box.querySelectorAll('.steps button')]
      const go = (index) => {
        box.dataset.step = index + 1
        buttons.forEach((button, at) => button.setAttribute('aria-pressed', String(at === index)))
        say(buttons[index].dataset.say)
      }
      buttons.forEach((button, index) => button.addEventListener('click', () => go(index)))
      box.dataset.step = 1
    },
    backend(box, say, button) {
      button.addEventListener('click', () => {
        const off = box.classList.toggle('off')
        button.textContent = off ? 'Turn Redis back on' : 'Turn Redis off'
        say(off ? 'Pages read from PostgreSQL instead. Slightly slower, still up.' : 'Redis answers the busiest screens, so PostgreSQL can rest.')
      })
    },
    payments(box, say, button) {
      const log = box.querySelector('.log')
      let got = 1
      button.addEventListener('click', () => {
        got += 1
        box.querySelector('.got').textContent = got
        const row = document.createElement('li')
        const result = document.createElement('b')
        row.textContent = 'Same event again'
        result.textContent = 'Ignored'
        row.append(result)
        log.append(row)
        if (log.children.length > 4) log.children[1].remove()
        say(got < 5 ? 'Seen that one already. Nothing changes.' : `${got} webhooks, one charge. You can keep going.`)
      })
    },
    ai(box, say, button) {
      button.addEventListener('click', async () => {
        button.disabled = true
        box.dataset.state = ''
        say('Comparing the photo with every record…')
        await wait(300)
        box.dataset.state = 'found'
        await wait(1100)
        box.dataset.state = 'checked'
        say('The closest match is skipped, because no person has verified it. The next one is trusted.')
        button.disabled = false
        button.textContent = 'Run it again'
      })
    },
    logbook(box, say) {
      const sheet = box.querySelector('.sheet')
      const buttons = [...box.querySelectorAll('.steps button')]
      const lines = [buttons[0].dataset.say, 'Checked. Only now can it be signed.', 'Signed. Who, what and when are kept, and nobody can quietly edit them.']
      const blocked = ['Start with the first step. There’s nothing to check yet.', 'Blocked. A step was skipped, so the record won’t take a signature.']
      let done = 0
      box.classList.add('ready')
      buttons.forEach((button, index) => {
        button.addEventListener('animationend', () => { if (button.dataset.state === 'no') button.dataset.state = '' })
        button.addEventListener('click', () => {
          if (done === 3) {
            done = 0
            buttons.forEach((item) => { item.dataset.state = '' })
            buttons[2].textContent = 'Sign'
            say('A fresh page. Try to sign it first.')
          } else if (index === done) {
            done += 1
            button.dataset.state = 'done'
            say(lines[index])
            if (done === 3) button.textContent = 'Start again'
          } else if (index > done) {
            button.dataset.state = 'no'
            say(blocked[index - 1])
          }
          sheet.dataset.done = done
        })
      })
    },
    rag(box, say) {
      const [ask, reply] = box.querySelectorAll('.chat p')
      const from = box.querySelector('.from')
      const buttons = [...box.querySelectorAll('.steps button')]
      const talk = [
        ['What stops two people paying for the same chair?', 'The first paid order wins. The second is refunded in full, automatically.', 'Payments, escrow, and delivery', '/blog/payments-escrow-and-delivery-design/'],
        ['What happens if Redis goes down?', 'Reads fall back to PostgreSQL. Pages are a little slower, and the site stays up.', 'Scans, listings, and search', '/blog/scans-listings-and-search-design/'],
        ['Who will win the next World Cup?', 'Nothing in my sources covers that, so I won’t guess.'],
      ]
      const go = (index) => {
        const [question, answer, title, href] = talk[index]
        ask.textContent = question
        reply.textContent = answer
        from.textContent = title ? 'Source: ' : 'Source: none found'
        if (title) {
          const link = document.createElement('a')
          link.href = href
          link.textContent = title
          from.append(link)
        }
        buttons.forEach((button, at) => button.setAttribute('aria-pressed', String(at === index)))
        say(title ? 'It looks up the right page first, then answers from it.' : 'Knowing when to say “I don’t know” is part of the job.')
      }
      buttons.forEach((button, index) => button.addEventListener('click', () => go(index)))
      buttons[0].setAttribute('aria-pressed', 'true')
    },
    servers(box, say, button) {
      const lines = ['Pushed. GitHub Actions takes it from here.', 'On staging, away from real customers.', 'Live. And I’m the one watching it.']
      button.addEventListener('click', async () => {
        button.disabled = true
        box.dataset.state = 0
        await wait(150)
        for (const [index, line] of lines.entries()) {
          box.dataset.state = index + 1
          say(line)
          await wait(1200)
        }
        button.disabled = false
        button.textContent = 'Ship another'
      })
    },
  }

  for (const box of document.querySelectorAll('.demo')) {
    const button = box.querySelector('.do')
    const line = box.querySelector('.say')
    if (button) button.hidden = false
    play[box.dataset.demo](box, (text) => { line.textContent = text }, button)
  }

  // The stripe under the name is three strings. Cross one to pluck it.
  const stripe = document.querySelector('.stripe')
  if (stripe && !calm.matches) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    const strings = ['--blue', '--fg', '--copper'].map((colour, index) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      path.style.stroke = `var(${colour})`
      svg.append(path)
      return { path, index, at: 0.5, pull: 0, speed: 0 }
    })
    const middle = 50
    let width = 0
    let running = 0
    let last = null
    const draw = ({ path, index, at, pull }) => {
      const from = (width * index) / 3
      const to = (width * (index + 1)) / 3
      path.setAttribute('d', `M${from} ${middle}Q${from + (to - from) * at} ${middle + pull * 2} ${to} ${middle}`)
    }
    const step = () => {
      let moving = false
      for (const string of strings) {
        string.speed = (string.speed - string.pull * 0.42) * 0.94
        string.pull += string.speed
        string.at += (0.5 - string.at) * 0.04
        if (Math.abs(string.pull) + Math.abs(string.speed) > 0.08) moving = true
        else { string.pull = 0; string.speed = 0 }
        draw(string)
      }
      running = moving ? requestAnimationFrame(step) : 0
    }
    const pluck = (x, strength) => {
      const place = (x / width) * 3
      const string = strings[Math.floor(place)]
      if (!string) return
      string.at = Math.min(0.85, Math.max(0.15, place % 1))
      string.speed += Math.max(-13, Math.min(13, strength))
      if (!running) running = requestAnimationFrame(step)
    }
    const fit = () => { width = stripe.clientWidth; strings.forEach(draw) }
    svg.setAttribute('aria-hidden', 'true')
    stripe.append(svg)
    stripe.classList.add('live')
    new ResizeObserver(fit).observe(stripe)
    fit()
    addEventListener('pointermove', (event) => {
      if (scrollY > innerHeight) return
      const box = stripe.getBoundingClientRect()
      const y = event.clientY - box.top
      if (last !== null && (last < 2) !== (y < 2)) pluck(event.clientX - box.left, (y - last) * 0.9 + Math.sign(y - last) * 5)
      last = y
    }, { passive: true })
    stripe.addEventListener('pointerdown', (event) => pluck(event.clientX - stripe.getBoundingClientRect().left, 13))
  }

  // The name: letters grow heavier and take on colour near the pointer or finger.
  const name = document.querySelector('.name')
  if (!name || calm.matches) return
  const spoken = document.createElement('span')
  spoken.className = 'spoken'
  spoken.textContent = name.textContent
  const letters = []
  const drawn = document.createElement('span')
  drawn.setAttribute('aria-hidden', 'true')
  for (const character of name.textContent) {
    const letter = document.createElement('i')
    letter.textContent = character === ' ' ? '\u00a0' : character
    drawn.append(letter)
    letters.push({ letter, now: 0 })
  }
  name.replaceChildren(spoken, drawn)
  letters.forEach(({ letter }, index) => {
    const at = index / (letters.length - 1)
    letter.style.setProperty('--ink', at < 0.4 ? 'var(--blue)' : at > 0.6 ? 'var(--copper)' : 'var(--fg)')
  })
  drawn.addEventListener('pointerdown', (event) => {
    const hit = letters.findIndex(({ letter }) => letter === event.target)
    if (hit < 0) return
    letters.forEach(({ letter }, index) => {
      const away = Math.abs(index - hit)
      letter.animate({ translate: ['0 0', `0 ${-0.32 / (1 + away)}em`, '0 0'] }, { duration: 520, delay: away * 45, easing: 'cubic-bezier(.3,0,.3,1)' })
    })
  })
  let pointer = null
  let queued = 0
  const start = performance.now()
  const frame = (time) => {
    queued = 0
    const box = drawn.getBoundingClientRect()
    const age = (time - start) / 1700
    const wave = age < 1.25 ? box.left + (age * 1.3 - 0.15) * box.width : null
    let busy = wave !== null
    for (const item of letters) {
      const spot = item.letter.getBoundingClientRect()
      const middle = spot.left + spot.width / 2
      const reach = box.width * 0.13
      let goal = 0
      if (pointer) goal = Math.exp(-(((middle - pointer.x) / reach) ** 2) - ((spot.top + spot.height / 2 - pointer.y) / (spot.height * 0.9)) ** 2)
      else if (wave !== null) goal = Math.exp(-(((middle - wave) / reach) ** 2))
      item.now += (goal - item.now) * 0.14
      if (Math.abs(goal - item.now) > 0.004) busy = true
      item.letter.style.setProperty('--n', item.now.toFixed(3))
    }
    if (busy) wake()
  }
  const wake = () => { if (!queued) queued = requestAnimationFrame(frame) }
  addEventListener('pointermove', (event) => { pointer = { x: event.clientX, y: event.clientY }; if (scrollY < innerHeight) wake() }, { passive: true })
  for (const kind of ['pointerup', 'pointercancel']) addEventListener(kind, (event) => { if (event.pointerType !== 'mouse') { pointer = null; wake() } })
  document.addEventListener('pointerleave', () => { pointer = null; wake() })
  wake()
})()
