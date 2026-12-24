// What happens to the page when the ball hits a word. It explodes, five different ways that take turns, each a couple of seconds long.
// Any tap or key during one skips straight to the next page.
window.finale = (() => {
  const colours = ['#2d46a0', '#c4532a', '#e3a72f', '#1f7f78', '#e9a39b', '#111114']
  const any = (from, to) => from + Math.random() * (to - from)
  const pick = (list) => list[Math.floor(Math.random() * list.length)]
  const paper = () => getComputedStyle(document.body).backgroundColor
  const sheet = () => {
    const box = document.createElement('div')
    box.className = 'finale'
    box.setAttribute('aria-hidden', 'true')
    box.inert = true
    document.body.append(box)
    return box
  }
  // How fast every ending plays. 1 is a sharp bang; lower is slower and softer.
  const PACE = 0.8
  // A canvas over the page. draw(context, seconds, step) runs every frame.
  const canvas = (draw) => {
    const box = sheet()
    const board = box.appendChild(document.createElement('canvas'))
    const scale = Math.min(2, devicePixelRatio || 1)
    board.width = innerWidth * scale
    board.height = innerHeight * scale
    const pen = board.getContext('2d')
    const start = performance.now()
    let last = start
    const frame = (time) => {
      if (!box.isConnected) return
      pen.setTransform(scale, 0, 0, scale, 0, 0)
      pen.clearRect(0, 0, innerWidth, innerHeight)
      draw(pen, (Math.max(0, time - start) / 1000) * PACE, Math.min(0.033, Math.max(0, time - last) / 1000) * PACE)
      last = time
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
  // The page is its content and the bar at the top: whatever happens, happens to both.
  const whole = () => ['main', '.top'].map((name) => document.querySelector(name))
  const visible = () => {
    const [main, top] = whole()
    return [...main.children, top].filter((part) => { const spot = part.getBoundingClientRect(); return spot.bottom > 0 && spot.top < innerHeight })
  }

  const mixed = () => { const list = colours.slice(0, 5); for (let at = 4; at > 0; at -= 1) { const swap = Math.floor(Math.random() * (at + 1)); [list[at], list[swap]] = [list[swap], list[at]] } return list }
  const leave = (duration, delay) => { for (const part of whole()) part.animate({ opacity: [1, 0] }, { duration, delay, fill: 'forwards', id: 'leaving' }) }
  // The page takes the blow: a short shake, away from the hit.
  const jolt = () => { for (const part of whole()) part.animate({ transform: ['none', 'translate(3px,11px)', 'translate(-4px,-6px)', 'translate(2px,3px)', 'none'] }, 320) }

  // Paint, thrown from where the ball hit. One colour runs over another until the page is clean.
  const paint = (hit) => {
    const far = Math.hypot(Math.max(hit.x, innerWidth - hit.x), innerHeight - hit.y) * 1.12
    const coats = [...mixed(), paper()].map((colour, index) => ({ colour, from: index * 0.27, bumps: Array.from({ length: 5 }, () => [any(2, 9), any(0, 6.3), any(0.02, 0.06)]) }))
    const drops = Array.from({ length: 70 }, () => { const way = any(0.1, Math.PI - 0.1); const force = any(300, 1150); return { colour: pick(colours.slice(0, 5)), x: hit.x, y: hit.y, vx: Math.cos(way) * force, vy: Math.sin(way) * force * 0.7, size: any(4, 24) } })
    canvas((pen, time, step) => {
      for (const drop of drops) {
        drop.x += drop.vx * step
        drop.y += drop.vy * step
        drop.vx *= 1 - step * 2.4
        drop.vy *= 1 - step * 2.4
        pen.fillStyle = drop.colour
        pen.beginPath()
        pen.arc(drop.x, drop.y, drop.size * Math.min(1, time * 5), 0, 7)
        pen.fill()
      }
      for (const coat of coats) {
        const age = Math.min(1, Math.max(0, (time - 0.12 - coat.from) / 1.15))
        if (!age) continue
        const radius = far * (age < 0.5 ? 2 * age * age : 1 - (2 - 2 * age) ** 2 / 2)
        pen.fillStyle = coat.colour
        pen.beginPath()
        for (let turn = 0; turn < 6.3; turn += 0.06) {
          const edge = radius * (1 + coat.bumps.reduce((sum, [times, shift, size]) => sum + Math.sin(Math.round(times) * turn + shift + time * 2) * size, 0))
          pen.lineTo(hit.x + Math.cos(turn) * edge, hit.y + Math.sin(turn) * edge)
        }
        pen.fill()
      }
    })
    return 2650
  }

  // Rings of colour running out from the hit, the last one clean paper.
  const rings = (pen, hit, time, coats, gap, takes) => {
    const far = Math.hypot(Math.max(hit.x, innerWidth - hit.x), innerHeight - hit.y) * 1.05
    coats.forEach((colour, index) => {
      const age = Math.min(1, Math.max(0, (time - index * gap) / takes))
      if (!age) return
      pen.fillStyle = colour
      pen.beginPath()
      pen.arc(hit.x, hit.y, far * (1 - (1 - age) ** 2.4), 0, 7)
      pen.fill()
    })
  }

  // The page cracks from where it was hit, holds for a beat, and blows apart. Colour runs out behind the pieces.
  const shatter = (hit) => {
    const copy = document.createElement('div')
    for (const part of visible()) {
      const twin = part.cloneNode(true)
      // Rows off the screen keep their size but not their contents: every piece carries a copy, so less is faster.
      const rows = twin.querySelectorAll('li')
      part.querySelectorAll('li').forEach((row, index) => {
        const { top, bottom, height } = row.getBoundingClientRect()
        if (top < innerHeight && bottom > 0) return
        rows[index].replaceChildren()
        rows[index].style.height = `${height}px`
      })
      const spot = part.getBoundingClientRect()
      twin.style.cssText = `position:absolute;left:${spot.left}px;width:${spot.width}px;top:${spot.top}px;margin:0`
      copy.append(twin)
    }
    for (const twin of copy.querySelectorAll('[id]')) twin.removeAttribute('id')
    const coats = [...mixed().slice(0, 4), paper()]
    canvas((pen, time) => rings(pen, hit, time - 0.3, coats, 0.2, 1.1))
    const box = sheet()
    const small = innerWidth < 700
    const spokes = small ? 9 : 12
    const reach = Math.hypot(Math.max(hit.x, innerWidth - hit.x), innerHeight)
    const circles = small ? [0, 0.16, 0.42, 1.25] : [0, 0.13, 0.42, 1.25]
    // The cracks: spokes from the hit, crossed by uneven rings.
    const corners = Array.from({ length: spokes }, (_, spoke) => circles.map((circle, ring) => {
      const way = (Math.PI * 2 * (spoke + any(-0.26, 0.26))) / spokes
      const away = reach * circle * (ring && ring < circles.length - 1 ? any(0.78, 1.25) : 1)
      return { x: hit.x + Math.cos(way) * away, y: hit.y + Math.sin(way) * away }
    }))
    corners.push(corners[0])
    for (let spoke = 0; spoke < spokes; spoke += 1) {
      for (let ring = 0; ring < circles.length - 1; ring += 1) {
        const cell = [corners[spoke][ring], corners[spoke][ring + 1], corners[spoke + 1][ring + 1], corners[spoke + 1][ring]]
        const xs = cell.map(({ x }) => x)
        const ys = cell.map(({ y }) => y)
        if (Math.max(...xs) < 0 || Math.min(...xs) > innerWidth || Math.max(...ys) < 0 || Math.min(...ys) > innerHeight) continue
        const middle = { x: xs.reduce((a, b) => a + b) / 4, y: ys.reduce((a, b) => a + b) / 4 }
        const away = Math.hypot(middle.x - hit.x, middle.y - hit.y) || 1
        const way = { x: (middle.x - hit.x) / away, y: (middle.y - hit.y) / away }
        const piece = document.createElement('div')
        piece.append(copy.cloneNode(true))
        piece.style.clipPath = `polygon(${cell.map(({ x, y }) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`
        piece.style.transformOrigin = `${middle.x}px ${middle.y}px`
        box.append(piece)
        const gone = Math.max(innerWidth, innerHeight) * 1.25
        const lean = any(-1, 1)
        piece.animate([
          { transform: 'none', easing: 'cubic-bezier(.1,.8,.3,1)' },
          { transform: `translate(${way.x * any(4, 13)}px,${way.y * any(4, 13)}px) rotate(${lean * 2.5}deg)`, offset: 0.24, easing: 'cubic-bezier(.45,0,.75,.55)' },
          { transform: `translate(${way.x * gone}px,${way.y * gone + 260}px) rotate(${lean * 120}deg)` },
        ], { duration: any(1150, 1500), delay: ring * 70, fill: 'both' })
      }
    }
    document.body.classList.add('emptied')
    return 2250
  }

  // Cut paper, fired out of the word: mid-century shapes that fly, slow down and flutter.
  const confetti = (hit) => {
    const bits = Array.from({ length: innerWidth < 700 ? 170 : 380 }, (_, index) => {
      const way = any(-0.25, Math.PI + 0.25)
      const force = any(0.15, 1) ** 0.6 * Math.max(innerWidth, innerHeight) * 2.6
      return { x: hit.x, y: hit.y, vx: Math.cos(way) * force, vy: Math.sin(way) * force * 0.75, size: any(5, 17), turn: any(0, 6), spin: any(-7, 7), flip: any(0, 6), pace: any(5, 12), sway: any(0, 6), colour: colours[index % 5], kind: index % 5, wait: index % 3 ? 0 : 0.32 }
    })
    leave(500, 250)
    canvas((pen, time, step) => {
      for (const bit of bits) {
        if (time < bit.wait) continue
        const slow = Math.exp(-3.4 * step)
        bit.vx *= slow
        bit.vy = bit.vy * slow + (time > 1.7 ? 3400 : 620) * step
        bit.x += (bit.vx + Math.sin(time * 4 + bit.sway) * 46) * step
        bit.y += bit.vy * step
        bit.turn += bit.spin * step
        const { size } = bit
        pen.save()
        pen.translate(bit.x, bit.y)
        pen.rotate(bit.turn)
        pen.scale(1, Math.cos(bit.flip + time * bit.pace))
        pen.fillStyle = bit.colour
        pen.beginPath()
        if (bit.kind === 0) pen.arc(0, 0, size * 0.7, 0, 7)
        else if (bit.kind === 1) pen.arc(0, 0, size, 0, Math.PI)
        else if (bit.kind === 2) pen.rect(-size, -size * 0.3, size * 2, size * 0.6)
        else if (bit.kind === 3) { pen.moveTo(0, -size); pen.lineTo(size, size * 0.7); pen.lineTo(-size, size * 0.7) }
        else { pen.moveTo(-size, size); pen.quadraticCurveTo(-size, -size, size, -size); pen.quadraticCurveTo(size, size, -size, size) }
        pen.fill()
        pen.restore()
      }
    })
    return 2500
  }

  // Every word on the page is blown outward from the hit, taking a colour as it goes.
  const blast = (hit) => {
    const box = sheet()
    const words = []
    for (const part of visible()) {
      const walk = document.createTreeWalker(part, NodeFilter.SHOW_TEXT)
      while (walk.nextNode() && words.length < 240) {
        const node = walk.currentNode
        const parent = node.parentElement
        if (!node.data.trim() || parent.closest('.spoken, script, style, svg, [hidden]')) continue
        const look = getComputedStyle(parent)
        if (look.visibility === 'hidden') continue
        for (const { 0: text, index } of node.data.matchAll(/\S+/g)) {
          const range = document.createRange()
          range.setStart(node, index)
          range.setEnd(node, index + text.length)
          const spot = range.getBoundingClientRect()
          if (!spot.width || spot.bottom < (part.matches('.top') ? 0 : 60) || spot.top > innerHeight) continue
          words.push({ text, spot, look })
        }
      }
    }
    const coats = [...mixed().slice(0, 2), paper()]
    canvas((pen, time) => rings(pen, hit, time - 1.35, coats, 0.18, 0.75))
    for (const { text, spot, look } of words) {
      const item = document.createElement('span')
      item.textContent = text
      item.style.cssText = `position:absolute;left:${spot.left}px;top:${spot.top}px;white-space:nowrap;font:${look.fontWeight} ${look.fontSize}/${spot.height}px ${look.fontFamily};letter-spacing:${look.letterSpacing};color:${pick(colours.slice(0, 5))};will-change:transform`
      box.append(item)
      const x = spot.left + spot.width / 2 - hit.x
      const y = spot.top + spot.height / 2 - hit.y
      const away = Math.hypot(x, y) || 1
      const push = Math.max(innerWidth, innerHeight) * any(0.16, 0.42)
      const lean = any(-1, 1)
      // Thrown out, slowing as if the air thickened, then gone.
      item.animate([
        { transform: 'none', easing: 'cubic-bezier(.05,.75,.2,1)' },
        { transform: `translate(${(x / away) * push}px,${(y / away) * push * 0.7}px) rotate(${lean * 50}deg) scale(${any(1, 1.5)})`, offset: 0.62, easing: 'cubic-bezier(.6,0,.9,.5)' },
        { transform: `translate(${(x / away) * push * 6}px,${(y / away) * push * 5}px) rotate(${lean * 150}deg) scale(1.6)` },
      ], { duration: 1900, delay: away * 0.22, fill: 'both' })
    }
    document.body.classList.add('emptied')
    return 2550
  }

  // The lights go down. The ball splits, and each part goes off on its own.
  const fireworks = (hit) => {
    const small = innerWidth < 700
    const lights = ['#6f8cff', '#ff7d4d', '#ffc94a', '#3fc4b8', '#ffb9b0']
    const many = small ? 5 : 9
    const shells = Array.from({ length: many }, (_, index) => ({
      x: innerWidth * (0.1 + (0.8 * ((index * 4) % many)) / (many - 1)), y: innerHeight * any(0.22, 0.72),
      from: 0.12 + index * 0.13, takes: any(0.4, 0.55), colour: lights[index % 5], other: lights[(index + 2) % 5], lit: false,
    }))
    const sparks = []
    canvas((pen, time, step) => {
      pen.globalAlpha = Math.min(1, time * 3.5)
      pen.fillStyle = '#111114'
      pen.fillRect(0, 0, innerWidth, innerHeight)
      pen.globalAlpha = 1
      pen.lineCap = 'round'
      for (const shell of shells) {
        const age = (time - shell.from) / shell.takes
        if (age < 0) continue
        if (age < 1) {
          const spot = (part) => { const out = 1 - (1 - part) ** 2; return [hit.x + (shell.x - hit.x) * out, hit.y + (shell.y - hit.y) * part ** 1.3] }
          pen.strokeStyle = shell.colour
          pen.lineWidth = 3
          pen.beginPath()
          pen.moveTo(...spot(Math.max(0, age - 0.2)))
          pen.lineTo(...spot(age))
          pen.stroke()
        } else if (!shell.lit) {
          shell.lit = true
          const count = small ? 46 : 84
          for (let index = 0; index < count; index += 1) {
            const inner = index % 3 === 0
            const way = (index / count) * Math.PI * 2 + any(-0.05, 0.05)
            const force = (inner ? any(150, 260) : any(420, 560)) * (small ? 0.7 : 1.15)
            sparks.push({ x: shell.x, y: shell.y, vx: Math.cos(way) * force, vy: Math.sin(way) * force, colour: inner ? shell.other : shell.colour, age: 0, life: any(0.85, 1.35), wide: inner ? 3.4 : 2.2 })
          }
        }
      }
      for (const spark of sparks) {
        spark.age += step
        const left = 1 - spark.age / spark.life
        if (left <= 0) continue
        const slow = Math.exp(-2.5 * step)
        spark.vx *= slow
        spark.vy = spark.vy * slow + 170 * step
        spark.x += spark.vx * step
        spark.y += spark.vy * step
        pen.globalAlpha = Math.min(1, left * 2)
        pen.strokeStyle = spark.colour
        pen.lineWidth = spark.wide
        pen.beginPath()
        pen.moveTo(spark.x - spark.vx * 0.07, spark.y - spark.vy * 0.07)
        pen.lineTo(spark.x, spark.y)
        pen.stroke()
      }
      pen.globalAlpha = Math.min(1, Math.max(0, (time - 2.35) * 2.6))
      pen.fillStyle = paper()
      pen.fillRect(0, 0, innerWidth, innerHeight)
      pen.globalAlpha = 1
    })
    return 2800
  }

  const endings = { shatter, confetti, paint, blast, fireworks }
  const names = Object.keys(endings)
  const clear = () => {
    for (const box of document.querySelectorAll('.finale')) box.remove()
    document.body.classList.remove('emptied')
    for (const move of whole().flatMap((part) => part.getAnimations())) if (move.id === 'leaving') move.cancel()
  }
  const run = (hit, done, name) => {
    let turn = Math.floor(Math.random() * names.length)
    try {
      const before = sessionStorage.getItem('aatika-ending')
      if (before !== null) turn = (Number(before) + 1) % names.length
      sessionStorage.setItem('aatika-ending', turn)
    } catch { /* private windows may refuse; any ending will do */ }
    let over = false
    const finish = () => {
      if (over) return
      over = true
      clearTimeout(timer)
      for (const kind of ['pointerdown', 'keydown']) removeEventListener(kind, finish, true)
      done()
    }
    jolt()
    const timer = setTimeout(finish, endings[name ?? names[turn]](hit) / PACE)
    const moving = [...whole(), ...document.querySelectorAll('.finale')].flatMap((part) => part.getAnimations({ subtree: true }))
    for (const move of moving) if (move.constructor === Animation) move.playbackRate = PACE
    setTimeout(() => { if (!over) for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, finish, true) }, 250)
  }
  return { run, clear }
})()
