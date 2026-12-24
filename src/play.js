// Every page: a ball on a thread that opens the other pages. The home page: a name that responds to the pointer.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)')

  // The thread runs along the bottom of the screen. Pull the ball back like a sling and let go, or throw it: it flies up the page,
  // strikes a word in the bar and opens that page. On small screens the bar is folded away, so the words come out while the ball is in hand.
  // The keyboard, and anyone who prefers less movement, just uses the links.
  const stage = document.querySelector('.thread')
  if (stage && !calm.matches) {
    const ball = stage.querySelector('.ball')
    const string = stage.querySelector('path')
    const sag = 0 // at rest the thread is a straight line
    const near = [...stage.querySelectorAll('nav a')]
    const booking = near.pop()
    const [me, theme, speaker, book] = ['.me', '.theme', '.sound', '.book'].map((name) => document.querySelector(name))
    const bar = [...document.querySelectorAll('.top nav li>a')]
    const menu = document.getElementById('menu')
    let words = near
    const size = { width: 0, reach: 0 }
    const at = { x: 0, y: sag }
    const speed = { x: 0, y: 0 }
    let mode = 'rest'
    let targets = []
    let aim = null
    let flight = null
    let grip = null
    let queued = 0
    let before = 0
    let side = null
    let drag = 5
    let hum = 0
    let spin = 0
    let lesson = null
    let clock = 0

    // The thread itself: two lengths of loose string, from each side of the page to the ball. More is let out than the ball
    // needs while it's in hand or in the air, so it trails and lies on the ground. Afterwards it's drawn in again until it's straight.
    const LINKS = 26
    const TICK = 1 / 120
    const ropes = [0, 1].map(() => ({ length: 0, points: Array.from({ length: LINKS + 1 }, () => ({ x: 0, y: 0, px: 0, py: 0 })) }))
    let owed = 0
    let restless = 0
    const swing = () => {
      restless = 0
      const loose = mode !== 'rest'
      const end = { x: size.width / 2 + at.x, y: at.y }
      const ground = size.height - 5
      ropes.forEach((rope, side) => {
        const { points } = rope
        const from = { x: side ? size.width : 0, y: 0 }
        const wanted = Math.hypot(end.x - from.x, end.y - from.y) * (loose ? 1.24 : 1.004)
        rope.length = wanted > rope.length ? rope.length + (wanted - rope.length) * 0.5 : rope.length + (wanted - rope.length) * (loose ? 0.02 : 0.045)
        const link = rope.length / LINKS
        const taut = !loose && rope.length < wanted * 1.05
        for (const spot of points) {
          const vx = (spot.x - spot.px) * 0.982
          const vy = (spot.y - spot.py) * 0.982
          spot.px = spot.x
          spot.py = spot.y
          spot.x += vx
          spot.y += vy + (taut ? 0 : 1900 * TICK * TICK)
          if (spot.y > ground) { spot.y = ground; spot.px += (spot.x - spot.px) * 0.35 }
          restless = Math.max(restless, Math.abs(vx) + Math.abs(vy))
        }
        if (taut) points.forEach((spot, index) => {
          const part = index / LINKS
          spot.x += (from.x + (end.x - from.x) * part - spot.x) * 0.12
          spot.y += (from.y + (end.y - from.y) * part - spot.y) * 0.12
        })
        for (let pass = 0; pass < 18; pass += 1) {
          Object.assign(points[0], from)
          Object.assign(points[LINKS], end)
          for (let index = 0; index < LINKS; index += 1) {
            const a = points[index]
            const b = points[index + 1]
            const x = b.x - a.x
            const y = b.y - a.y
            const away = Math.hypot(x, y) || 1
            if (away <= link) continue // string can be pulled but not pushed
            const fix = (away - link) / away / 2
            a.x += x * fix
            a.y += y * fix
            b.x -= x * fix
            b.y -= y * fix
          }
        }
        Object.assign(points[0], from)
        Object.assign(points[LINKS], end)
      })
    }
    const SVG = 'http://www.w3.org/2000/svg'
    const path = document.createElementNS(SVG, 'path')
    const text = document.createElementNS(SVG, 'text')
    const ride = document.createElementNS(SVG, 'textPath')
    path.id = 'ride'
    path.setAttribute('stroke', 'none')
    ride.setAttribute('href', '#ride')
    ride.setAttribute('startOffset', '50%')
    text.append(ride)
    string.after(path, text)
    // The line the words sit on: a slow swell that dips a little wherever the ball is.
    const swell = () => {
      let d = ''
      for (let step = 0; step <= 40; step += 1) {
        const x = (size.width * step) / 40
        const near = Math.exp(-(((x - size.width / 2 - at.x) / 170) ** 2))
        const y = -48 + Math.sin(x / 105 - clock * 1.5) * 5 + Math.max(-26, Math.min(14, at.y * 0.28)) * near
        d += `${step ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(2)}`
      }
      path.setAttribute('d', d)
    }
    const draw = () => {
      if (stage.classList.contains('telling')) swell()
      const x = size.width / 2 + at.x
      const y = at.y
      ball.style.translate = `${x}px ${y}px`
      ball.style.setProperty('--turn', `${at.x * 2.2 + spin}deg`)
      // The thread is drawn as one soft line through its points. Plucked, it shivers.
      const shiver = hum * Math.sin(clock * 62)
      string.setAttribute('d', ropes.map(({ points }, side) => {
        const spots = points.map((spot, index) => [spot.x, spot.y + shiver * (side ? -1 : 1) * Math.sin((Math.PI * index) / LINKS)])
        const line = spots.slice(1, -1).map(([a, b], index) => { const [c, d] = spots[index + 2]; return `Q${a.toFixed(1)} ${b.toFixed(1)} ${((a + c) / 2).toFixed(1)} ${((b + d) / 2).toFixed(1)}` }).join('')
        return `M${spots[0][0]} ${spots[0][1]}${line}L${spots[LINKS][0].toFixed(1)} ${spots[LINKS][1].toFixed(1)}`
      }).join(''))
    }
    const point = (target) => {
      aim = target
      for (const word of words) word.classList.toggle('aim', word === target?.word)
      document.body.classList.toggle('aiming', Boolean(target))
    }
    const measure = () => {
      const box = stage.getBoundingClientRect()
      size.height = box.height
      if (size.width !== box.width) {
        size.width = box.width
        ropes.forEach((rope, side) => rope.points.forEach((spot, index) => { spot.x = spot.px = (size.width / 2) * (side ? 2 - index / LINKS : index / LINKS); spot.y = spot.py = (sag * index) / LINKS }))
        for (let count = 0; count < 160; count += 1) swing()
      }
      // Everything in the bar can be struck, from the name on the left to the call on the right.
      const folded = !bar[0]?.offsetParent
      words = [me, ...(folded ? near : bar), theme, speaker, folded ? booking : book].filter((word) => word?.getClientRects().length)
      size.reach = box.height - 22
      targets = words.map((word) => {
        const spot = word.getBoundingClientRect()
        return { word, x: spot.left + spot.width / 2 - box.left - box.width / 2, y: spot.bottom - box.top }
      })
      draw()
    }
    // Pulled down, it works like a sling: further to one side lands further along the other. Lifted up, it goes where it points.
    const facing = () => {
      if (at.y > 0) {
        const turn = Math.max(-1, Math.min(1, Math.atan2(-at.x, at.y) / 0.96))
        return targets[Math.round(((turn + 1) / 2) * (targets.length - 1))]
      }
      const miss = ({ x, y }) => Math.abs(x - at.x * Math.min(5, Math.max(1, y / Math.min(-1, at.y)))) + Math.hypot(x - at.x, y - at.y) * 0.15
      return targets.reduce((best, target) => miss(target) < miss(best) ? target : best)
    }
    const strike = (target) => {
      point(null)
      quiet()
      mode = 'fly'
      const ahead = document.createElement('link')
      ahead.rel = 'prefetch'
      ahead.href = target.word.href
      if (target.word.origin === location.origin) document.head.append(ahead)
      stage.classList.add('flying')
      flight = { target, from: { ...at }, age: 0, takes: 0.5 + Math.min(0.45, Math.hypot(target.x - at.x, target.y - at.y) / 1700) }
      window.sound.swipe(flight.takes, 1.3)
      hum = 7
      wake()
    }
    const settle = () => {
      mode = 'rest'
      window.finale.clear()
      for (const word of words) word.classList.remove('struck')
      wake()
    }
    // Most words are pages. Services is a part of the home page, so from there the page just comes back in the right place.
    // The theme, the sound and the name on the home page do their own thing, right where they are.
    const here = (word) => word === theme || word === speaker || (word === me && document.querySelector('.name'))
    const open = (word) => {
      if (here(word)) {
        settle()
        if (word !== me) return word.click()
        scrollTo({ top: 0, behavior: 'smooth' })
        document.querySelector('.name').dispatchEvent(new Event('struck'))
        return
      }
      const part = word.pathname === location.pathname && word.hash && document.querySelector(word.hash)
      if (!part) { location.href = word.href; return }
      if (location.hash !== word.hash) history.pushState(null, '', word.hash)
      part.scrollIntoView({ behavior: 'instant' })
      settle()
      for (const area of document.querySelectorAll('main, .top')) area.animate({ opacity: [0, 1] }, 500)
    }
    const land = ({ word, x, y }) => {
      // A beat of stillness, then the ball drops back and the word takes the hit.
      mode = 'hit'
      window.sound.click(1.6)
      at.x = x
      at.y = y
      ball.style.translate = `${size.width / 2 + x}px ${y}px`
      ball.classList.add('squash')
      word.classList.add('struck')
      setTimeout(() => {
        ball.classList.remove('squash')
        mode = 'rest'
        drag = 13
        hum = 11
        speed.x = speed.y = 0
        wake()
      }, 110)
      const hit = word.getBoundingClientRect()
      if (here(word)) return setTimeout(() => open(word), 700)
      setTimeout(() => window.finale.run({ x: hit.left + hit.width / 2, y: hit.top + hit.height / 2 }, () => open(word)), 260)
      setTimeout(() => window.sound.swipe(1.3, 1.5), 300)
    }
    const move = (seconds) => {
      clock += seconds
      owed += seconds
      if (owed >= TICK) { owed -= TICK; swing() }
      hum *= Math.exp(-5 * seconds)
      if (mode === 'fly') {
        flight.age = Math.min(1, flight.age + seconds / flight.takes)
        const t = 1 - Math.cos((flight.age * Math.PI) / 2)
        const { from, target } = flight
        spin += 620 * seconds
        at.x = (1 - t) ** 2 * from.x + t * t * target.x
        at.y = (1 - t) ** 2 * from.y + t * t * target.y
        if (flight.age === 1) land(target)
      } else if (mode === 'show') {
        lesson.left -= seconds
        at.x += (lesson.x - at.x) * 3.2 * seconds
        at.y += (lesson.y - at.y) * 3.2 * seconds
        if (lesson.left < 1.7 && aim !== lesson.target) point(lesson.target)
        if (lesson.left < 0) { point(null); mode = 'rest'; hum = 6 }
      } else if (mode === 'rest') {
        for (const axis of ['x', 'y']) {
          speed[axis] += (((axis === 'y' ? sag : 0) - at[axis]) * 120 - speed[axis] * drag) * seconds
          at[axis] += speed[axis] * seconds
        }
      }
    }
    const frame = (time) => {
      queued = 0
      let left = Math.min(0.05, (time - before) / 1000)
      before = time
      for (; left > 0; left -= 0.004) move(Math.min(0.004, left))
      const still = mode === 'rest' && restless < 0.05 && hum < 0.15 && Math.hypot(at.x, at.y - sag) < 0.2 && Math.hypot(speed.x, speed.y) < 4
      if (still) {
        at.x = 0
        at.y = sag
        speed.x = speed.y = hum = 0
        drag = 5
        stage.classList.remove('flying')
      }
      draw()
      if (!still || stage.classList.contains('telling')) wake()
    }
    const wake = () => {
      if (queued) return
      if (performance.now() - before > 50) before = performance.now()
      queued = requestAnimationFrame(frame)
    }

    ball.addEventListener('pointerdown', (event) => {
      if (mode === 'fly' || mode === 'hit' || event.button) return
      event.preventDefault()
      ball.setPointerCapture(event.pointerId)
      point(null)
      measure()
      mode = 'held'
      stage.classList.add('flying')
      grip = { x: event.clientX - at.x, y: event.clientY - at.y }
      wake()
      speed.x = speed.y = hum = 0
    })
    ball.addEventListener('pointermove', (event) => {
      if (mode !== 'held') return
      const x = event.clientX - grip.x
      const y = event.clientY - grip.y
      const pull = Math.hypot(x, y)
      // Pulling down gets heavier the further it goes. Lifting up is free.
      const keep = y > 0 && pull ? (size.reach * (1 - Math.exp(-pull / size.reach))) / pull : 1
      at.x = x * keep
      at.y = y * keep
      const next = pull > 30 ? facing() : null
      point(next)
      if (next && at.y < 0 && at.y <= next.y + 14) {
        point(null)
        land(next)
        return
      }
      draw()
    })
    ball.addEventListener('pointerup', () => {
      if (mode !== 'held') return
      if (aim) return strike(aim)
      // Only tapped: it dips, to show that it moves, and says how.
      delete note.dataset.word
      tell()
      mode = 'rest'
      speed.y = 420
      wake()
    })
    ball.addEventListener('pointercancel', () => { point(null); mode = 'rest'; wake() })

    // One tap on a word doesn't open it. The ball shows how it's done, and a note says so. A second tap does open it,
    // and the keyboard always goes straight through.
    const note = document.createElement('p')
    note.className = 'spoken'
    note.setAttribute('role', 'status')
    stage.append(note)
    let hideNote = 0
    // The words ride on the thread, one after another, and drift with it.
    const quiet = () => { clearTimeout(hideNote); stage.classList.remove('telling', 'teaching') }
    const tell = (word) => {
      note.textContent = word ? `Pull the ball down and let go to strike ${word}, or choose ${word} again.` : 'Pull the ball down and let go.'
      ride.replaceChildren(...['Strike', 'the', 'bomb'].map((part, index) => {
        const piece = document.createElementNS(SVG, 'tspan')
        piece.textContent = index < 2 ? `${part} ` : part
        piece.style.animationDelay = `${index * 260}ms`
        return piece
      }))
      stage.classList.add('telling')
      stage.classList.toggle('teaching', Boolean(word))
      clearTimeout(hideNote)
      hideNote = setTimeout(quiet, 9000)
      wake()
    }
    const demonstrate = (target) => {
      const angle = ((targets.indexOf(target) / (targets.length - 1)) * 2 - 1) * 0.96
      const pull = size.reach * 0.8
      lesson = { x: -Math.sin(angle) * pull, y: Math.cos(angle) * pull, left: 2.7, target }
      mode = 'show'
      stage.classList.add('flying')
      wake()
    }
    for (const list of [bar, near, [...menu.querySelectorAll('nav a')]]) {
      list.forEach((word, index) => word.addEventListener('click', (event) => {
        if (!event.detail || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        if (mode === 'fly' || mode === 'hit') return event.preventDefault()
        measure()
        const target = targets.find((one) => one.word.href === word.href && one.word !== me)
        const again = stage.classList.contains('telling') && note.dataset.word === word.href
        if (again) {
          if (list === near) { event.preventDefault(); strike(target) }
          return
        }
        event.preventDefault()
        note.dataset.word = word.href
        menu.hidePopover?.()
        tell(bar[index].textContent)
        demonstrate(target)
      }))
    }

    // Crossing the thread with the cursor plucks it.
    addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || mode !== 'rest') return
      const below = event.clientY > innerHeight - stage.offsetHeight
      if (side !== null && side !== below) { hum = Math.min(12, hum + 7); wake() }
      side = below
    }, { passive: true })
    document.addEventListener('pointerleave', () => { side = null })

    // Coming back to this page finds everything at rest.
    addEventListener('pageshow', (event) => {
      if (event.persisted) settle()
    })
    stage.classList.add('live')
    new ResizeObserver(measure).observe(stage)
    document.fonts?.ready.then(measure)
    measure()
    // One small dip as it comes into view.
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      setTimeout(() => { if (mode === 'rest') { speed.y = 420; wake() } }, 900)
    }, { threshold: 0.8 })
    seen.observe(stage)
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
    letter.style.setProperty('--at', letters.length)
    drawn.append(letter)
    letters.push({ letter, now: 0 })
  }
  name.replaceChildren(spoken, drawn)
  letters.forEach(({ letter }, index) => {
    const at = index / (letters.length - 1)
    letter.style.setProperty('--ink', at < 0.4 ? 'var(--blue)' : at > 0.6 ? 'var(--copper)' : 'var(--fg)')
  })
  // Struck by the ball, the name flies apart in colour and comes back together.
  name.addEventListener('struck', () => {
    const paints = ['#2d46a0', '#c4532a', '#e3a72f', '#1f7f78', '#e9a39b']
    letters.forEach(({ letter }, index) => {
      const x = (index / (letters.length - 1) - 0.5) * 1.6 + (Math.random() - 0.5) * 0.8
      const lean = (Math.random() - 0.5) * 260
      const color = paints[index % 5]
      letter.animate([
        { transform: 'none', easing: 'cubic-bezier(.05,.8,.3,1)' },
        { transform: `translate(${x}em,${0.35 + Math.random() * 1.5}em) rotate(${lean}deg)`, color, offset: 0.36, easing: 'ease-in-out' },
        { transform: `translate(${x * 1.08}em,${0.5 + Math.random() * 1.5}em) rotate(${lean * 1.25}deg)`, color, offset: 0.58, easing: 'cubic-bezier(.6,0,.15,1)' },
        { transform: 'none', color, offset: 0.9 },
        { transform: 'none' },
      ], { duration: 2600, delay: index * 14 })
    })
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
