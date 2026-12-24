// Things on the page that can be handled. Lines are strings, drawings are thread, and a few behave like what they show.
// None of it is needed to read or use the site, and it all stays still for anyone who prefers less movement.
(() => {
  const { sound } = window
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const make = (name, attributes = {}) => {
    const item = document.createElementNS('http://www.w3.org/2000/svg', name)
    for (const [key, value] of Object.entries(attributes)) item.setAttribute(key, value)
    return item
  }
  // Runs step 120 times a second, whatever the screen does, until it returns false.
  const loop = (step, draw) => {
    let running = false
    let last = 0
    let owed = 0
    const frame = (time) => {
      owed = Math.min(0.05, owed + (time - last) / 1000)
      last = time
      let going = true
      for (; owed > 1 / 120; owed -= 1 / 120) going = step()
      draw()
      if (going) requestAnimationFrame(frame)
      else running = false
    }
    return () => {
      if (running) return
      running = true
      last = performance.now()
      owed = 0
      requestAnimationFrame(frame)
    }
  }
  const place = (svg, event) => new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse())

  // ---------- the thin lines between things are strings: cross one and it sounds ----------
  const ruled = [...document.querySelectorAll('.product, .job, .proof li, .next-up')]
  const playing = new WeakSet()
  const pluck = (item, x, force) => {
    if (playing.has(item)) return
    playing.add(item)
    const width = item.offsetWidth
    const svg = make('svg', { class: 'string', 'aria-hidden': 'true' })
    const path = svg.appendChild(make('path'))
    item.classList.add('plucked')
    item.append(svg)
    let time = 0
    const at = Math.min(width * 0.92, Math.max(width * 0.08, x))
    const wake = loop(() => { time += 1 / 120; return time < 1.1 }, () => {
      const swing = force * Math.exp(-4.2 * time) * Math.cos(time * 58)
      path.setAttribute('d', `M0 .5Q${at + (width / 2 - at) * Math.min(1, time * 3)} ${0.5 + swing * 2} ${width} .5`)
      if (time >= 1.1) { svg.remove(); item.classList.remove('plucked'); playing.delete(item) }
    })
    wake()
  }
  let was = null
  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return
    if (was !== null && was !== event.clientY) {
      for (const item of ruled) {
        const box = item.getBoundingClientRect()
        if ((was < box.top) !== (event.clientY < box.top) && event.clientX > box.left && event.clientX < box.right) {
          pluck(item, event.clientX - box.left, Math.sign(event.clientY - was) * Math.min(11, 3 + Math.abs(event.clientY - was) * 0.35))
        }
      }
    }
    was = event.clientY
  }, { passive: true })
  addEventListener('scroll', () => { was = null }, { passive: true })

  // ---------- what I can do: one phrase at a time, then four words that sum it up ----------
  const offers = document.querySelector('.offers')
  if (offers) {
    const [line, four] = offers.querySelectorAll('p')
    const phrases = [...line.querySelectorAll('a')]
    const stack = document.createElement('span')
    stack.className = 'stack'
    stack.append(...phrases)
    line.replaceChildren(Object.assign(document.createElement('span'), { textContent: 'I can' }), ' ', stack)
    four.hidden = false
    offers.classList.add('turns')
    const pause = (time) => new Promise((done) => setTimeout(done, time))
    const seen = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      line.classList.add('on')
      for (const [index, phrase] of phrases.entries()) {
        phrase.classList.add('on')
        // It starts slowly enough to catch, then picks up.
        await pause(1150 - Math.min(index, 6) * 55)
        phrase.classList.replace('on', 'off')
        await pause(130)
      }
      line.classList.replace('on', 'off')
      await pause(200)
      four.classList.add('on')
    }, { threshold: 0.6 })
    seen.observe(line)
  }

  // ---------- recommendations: a dialogue, each line spoken in turn ----------
  const said = document.querySelector('.said ul')
  if (said) {
    const people = [...said.children]
    const counts = people.map((person) => {
      const line = person.querySelector('p')
      const words = line.textContent.split(' ')
      line.replaceChildren(...words.flatMap((word, index) => {
        const bit = Object.assign(document.createElement('span'), { textContent: word })
        bit.style.setProperty('--in', index)
        return index ? [' ', bit] : [bit]
      }))
      return words.length
    })
    said.classList.add('by-turns')
    const seen = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      await sound.ready()
      for (const [index, person] of people.entries()) {
        person.classList.add('on')
        sound.click(0.5)
        // The next person waits until this one has nearly finished.
        await new Promise((done) => setTimeout(done, 500 + counts[index] * 75))
      }
    }, { threshold: 0.3 })
    seen.observe(said)
  }

  // ---------- drawings ----------

  // Any drawing: made of thread. Brush past and it gives. Take hold and pull, and it springs back.
  const thread = (svg) => {
    const strands = []
    for (const shape of svg.querySelectorAll('path, rect, circle')) {
      const parts = shape.tagName === 'path' ? shape.getAttribute('d').match(/M[^M]*/g) : [null]
      const runs = parts.map((part) => {
        const source = part ? svg.appendChild(make('path', { d: part })) : shape
        const length = source.getTotalLength()
        const count = Math.max(2, Math.round(length / 5))
        const closed = !part || /z\s*$/i.test(part) || (length > 30 && Math.hypot(source.getPointAtLength(0).x - source.getPointAtLength(length).x, source.getPointAtLength(0).y - source.getPointAtLength(length).y) < 1)
        const points = Array.from({ length: closed ? count : count + 1 }, (_, index) => {
          const { x, y } = source.getPointAtLength((length * index) / count)
          return { x, y, dx: 0, dy: 0, vx: 0, vy: 0 }
        })
        if (part) source.remove()
        return { points, closed }
      })
      const path = make('path', { class: [...shape.classList].filter((name) => /^(f-|s-|thin|thick|lens)/.test(name)).join(' ') })
      if (shape.classList.contains('gone') || shape.classList.contains('sweep')) path.style.opacity = 0
      strands.push({ shape, path, runs })
    }
    for (const { shape, path } of strands) shape.replaceWith(path)
    let held = null
    const draw = () => {
      for (const { path, runs } of strands) {
        path.setAttribute('d', runs.map(({ points, closed }) => `M${points.map((point) => `${(point.x + point.dx).toFixed(1)} ${(point.y + point.dy).toFixed(1)}`).join('L')}${closed ? 'z' : ''}`).join(''))
      }
    }
    const wake = loop(() => {
      let energy = 0
      for (const { runs } of strands) {
        for (const { points, closed } of runs) {
          const last = points.length - 1
          points.forEach((point, index) => {
            const a = points[index ? index - 1 : closed ? last : 0]
            const b = points[index < last ? index + 1 : closed ? 0 : last]
            point.vx = (point.vx + (a.dx + b.dx - 2 * point.dx) * 0.2 - point.dx * 0.007) * 0.965
            point.vy = (point.vy + (a.dy + b.dy - 2 * point.dy) * 0.2 - point.dy * 0.007) * 0.965
          })
          for (const point of points) {
            if (point === held?.point) { point.dx = held.x - point.x; point.dy = held.y - point.y; point.vx = point.vy = 0 }
            else { point.dx += point.vx; point.dy += point.vy }
            energy = Math.max(energy, Math.abs(point.dx) + Math.abs(point.dy) + Math.abs(point.vx) * 8 + Math.abs(point.vy) * 8)
          }
        }
      }
      return held !== null || energy > 0.15
    }, draw)
    const each = (use) => { for (const { path, runs } of strands) for (const { points } of runs) for (const point of points) use(point, path) }
    const closest = (event, reach) => {
      let best = null
      let near = reach
      each((point, path) => {
        const spot = place(path, event)
        const away = Math.hypot(point.x + point.dx - spot.x, point.y + point.dy - spot.y)
        if (away < near) { near = away; best = { point, path, x: spot.x, y: spot.y } }
      })
      return best
    }
    let past = null
    draw()
    return {
      down(event) { held = closest(event, 34); if (held) wake(); return held },
      move(event) {
        if (held) { const spot = place(held.path, event); held.x = spot.x; held.y = spot.y; return wake() }
        if (past && event.pointerType === 'mouse') {
          const gone = { x: Math.max(-14, Math.min(14, event.clientX - past.x)), y: Math.max(-14, Math.min(14, event.clientY - past.y)) }
          const maps = new Map()
          each((point, path) => {
            if (!maps.has(path)) maps.set(path, place(path, event))
            const spot = maps.get(path)
            const away = Math.hypot(point.x + point.dx - spot.x, point.y + point.dy - spot.y)
            if (away < 20) { point.vx += gone.x * 0.09 * (1 - away / 20); point.vy += gone.y * 0.09 * (1 - away / 20) }
          })
          wake()
        }
        past = { x: event.clientX, y: event.clientY }
      },
      up() { held = null; wake() },
      leave() { past = null },
    }
  }

  // The compass needle turns to whoever is there.
  const compass = (svg) => {
    const needle = svg.querySelector('.turn')
    needle.style.transformOrigin = '0 0'
    let angle = 0
    let speed = 0
    let goal = 0
    const wake = loop(() => {
      speed = (speed + (goal - angle) * 0.0035) * 0.965
      angle += speed
      return Math.abs(goal - angle) + Math.abs(speed) * 20 > 0.1
    }, () => needle.setAttribute('transform', `rotate(${angle} 200 150)`))
    addEventListener('pointermove', (event) => {
      const spot = place(svg, event)
      const aim = (Math.atan2(spot.x - 200, 150 - spot.y) * 180) / Math.PI
      goal = angle + ((((aim - angle) % 360) + 540) % 360) - 180
      wake()
    }, { passive: true })
    return {}
  }

  // Frames on a wall: they swing from their nail when brushed.
  const wall = (svg) => {
    const frames = [...svg.querySelectorAll('.turn')].map((group) => {
      const box = group.firstElementChild
      group.style.transformOrigin = '0 0'
      const [x, y, width, height] = ['x', 'y', 'width', 'height'].map((name) => Number(box.getAttribute(name)))
      return { group, x, y, width, height, angle: 0, speed: 0 }
    })
    let past = null
    const wake = loop(() => {
      let energy = 0
      for (const frame of frames) {
        frame.speed = (frame.speed - frame.angle * (0.5 / frame.height)) * 0.988
        frame.angle = Math.max(-38, Math.min(38, frame.angle + frame.speed))
        energy = Math.max(energy, Math.abs(frame.angle) + Math.abs(frame.speed) * 10)
      }
      return energy > 0.08
    }, () => { for (const { group, angle, x, y, width } of frames) group.setAttribute('transform', `rotate(${angle} ${x + width / 2} ${y})`) })
    const push = (event) => {
      const spot = place(svg, event)
      if (past) for (const frame of frames) {
        if (spot.x > frame.x && spot.x < frame.x + frame.width && spot.y > frame.y && spot.y < frame.y + frame.height) {
          frame.speed -= Math.max(-12, Math.min(12, spot.x - past.x)) * 0.09 * ((spot.y - frame.y) / frame.height + 0.3)
          wake()
        }
      }
      past = spot
    }
    return { down(event) { past = place(svg, event); return true }, move: push, leave() { past = null } }
  }

  // The pen writes wherever it's taken, and the ink dries out.
  const pen = (svg) => {
    const nib = svg.querySelector('.nib')
    const ink = svg.insertBefore(make('path', { class: 's-copper' }), nib)
    let marks = []
    let clock = 0
    const at = { x: 226, y: 180 }
    let goal = null
    const wake = loop(() => {
      clock += 1 / 120
      const to = goal ?? { x: 226, y: 180 }
      at.x += (to.x - at.x) * 0.16
      at.y += (to.y - at.y) * 0.16
      if (goal && Math.hypot(at.x - (marks.at(-1)?.x ?? 0), at.y - (marks.at(-1)?.y ?? 0)) > 2) marks.push({ ...at, clock, lift: marks.lifted })
      marks.lifted = !goal
      while (marks.length && clock - marks[0].clock > 2.6) marks.shift()
      return marks.length > 0 || Math.hypot(to.x - at.x, to.y - at.y) > 0.3
    }, () => {
      nib.setAttribute('transform', `translate(${at.x - 226} ${at.y - 180})`)
      ink.setAttribute('d', marks.map((mark, index) => `${index && !mark.lift ? 'L' : 'M'}${mark.x.toFixed(1)} ${mark.y.toFixed(1)}`).join(''))
    })
    return {
      down() { return true },
      move(event) { if (!goal) marks.lifted = true; goal = place(svg, event); wake() },
      leave() { goal = null; wake() },
      up(event) { if (event.pointerType !== 'mouse') { goal = null; wake() } },
    }
  }

  // The logbook wants a signature: yours.
  const sign = (svg) => {
    const old = [...svg.querySelectorAll('path')].at(-1)
    const ink = svg.appendChild(make('path', { class: 's-copper' }))
    const stamp = svg.appendChild(make('text', { x: 200, y: 288, 'text-anchor': 'middle' }))
    let writing = false
    let d = ''
    let timer = 0
    return {
      down(event) {
        const { x, y } = place(svg, event)
        if (x < 110 || x > 290 || y < 164 || y > 256) return false
        clearTimeout(timer)
        old.style.opacity = 0
        stamp.textContent = ''
        writing = true
        d += `M${x.toFixed(1)} ${y.toFixed(1)}`
        return true
      },
      move(event) {
        if (!writing) return
        const { x, y } = place(svg, event)
        d += `L${Math.min(288, Math.max(112, x)).toFixed(1)} ${Math.min(254, Math.max(166, y)).toFixed(1)}`
        ink.setAttribute('d', d)
      },
      up() {
        if (!writing) return
        writing = false
        timer = setTimeout(() => {
          stamp.textContent = `Signed, ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
          d = ''
        }, 700)
      },
    }
  }

  // A ball at the top of the years. Touch it and it goes down them, one at a time.
  const stairs = (svg) => {
    const steps = [...svg.querySelectorAll('rect')]
    const tops = steps.map((step) => ({ x: Number(step.getAttribute('x')) + 13, y: Number(step.getAttribute('y')) - 9 }))
    const ball = svg.appendChild(make('circle', { r: 9, class: 'full' }))
    const stops = [...tops].reverse().concat({ x: 48, y: 235 })
    let leg = 0
    let age = 0
    let rolling = false
    const put = (x, y) => { ball.setAttribute('cx', x); ball.setAttribute('cy', y) }
    put(stops[0].x, stops[0].y)
    const wake = loop(() => {
      age += 1 / 120 / 0.34
      if (age >= 1) {
        age = 0
        leg += 1
        steps[steps.length - 1 - leg]?.classList.add('lit')
        if (leg === stops.length - 1) {
          rolling = false
          setTimeout(() => { leg = 0; for (const step of steps) step.classList.remove('lit'); put(stops[0].x, stops[0].y); ball.animate({ opacity: [0, 1] }, 500) }, 1500)
        }
      }
      return rolling
    }, () => {
      const from = stops[leg]
      const to = stops[leg + 1]
      if (!to) return put(from.x, from.y)
      put(from.x + (to.x - from.x) * age, from.y + (to.y - from.y) * age - 30 * 4 * age * (1 - age) * 0.7)
    })
    const go = () => { if (rolling || leg) return; rolling = true; age = 0; steps.at(-1).classList.add('lit'); wake() }
    return { down() { go(); return true }, enter: go }
  }

  // Two cups and a string. Slack, it sags. Pull it tight and it carries the message: the address, copied.
  const cups = (svg) => {
    const string = svg.querySelector('.hum')
    const ends = [...svg.querySelectorAll('path')].filter((path) => path !== string).map((path, index) => ({ path, home: index ? 304 : 96, x: 0, y: 0, vx: 0, vy: 0 }))
    const note = svg.appendChild(make('text', { x: 200, y: 250, 'text-anchor': 'middle' }))
    note.setAttribute('aria-live', 'polite')
    const length = 214
    let held = null
    let hum = 0
    let clock = 0
    let tight = false
    const wake = loop(() => {
      clock += 1 / 120
      hum *= 0.985
      for (const end of ends) {
        if (end === held) continue
        end.vx = (end.vx - end.x * 0.02) * 0.92
        end.vy = (end.vy - end.y * 0.02) * 0.92
        end.x += end.vx
        end.y += end.vy
      }
      return Boolean(held) || hum > 0.2 || ends.some((end) => Math.abs(end.x) + Math.abs(end.y) > 0.2)
    }, () => {
      const [a, b] = ends.map((end) => ({ x: end.home + end.x, y: 150 + end.y }))
      const slack = Math.max(0, length - Math.hypot(b.x - a.x, b.y - a.y))
      const drop = Math.sqrt(slack * length) * 0.75 * (held ? 1 : Math.min(1, slack / 12)) + hum * Math.sin(clock * 70)
      for (const end of ends) end.path.setAttribute('transform', `translate(${end.x} ${end.y})`)
      string.setAttribute('d', `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + drop} ${b.x} ${b.y}`)
    })
    return {
      down(event) {
        const spot = place(svg, event)
        held = ends.find((end) => Math.abs(spot.x - (end.home < 200 ? 74 : 326)) < 46 && Math.abs(spot.y - 150) < 50)
        if (!held) { hum = 14; wake(); return false }
        held.grip = spot
        tight = false
        wake()
        return true
      },
      move(event) {
        if (!held) return
        const spot = place(svg, event)
        const out = held.home < 200 ? -1 : 1
        const x = spot.x - held.grip.x
        held.x = x * out > 0 ? out * 34 * (1 - Math.exp((-x * out) / 34)) : x
        held.y = Math.max(-90, Math.min(90, spot.y - held.grip.y))
        if (!tight && held.x * out > 20) { tight = true; hum = 12 }
        wake()
      },
      async up() {
        if (!held) return
        held = null
        hum = 16
        wake()
        if (!tight) return
        const address = document.querySelector('.hero a[href^="mailto:"]').textContent
        try { await navigator.clipboard.writeText(address); note.textContent = 'Email address copied' } catch { note.textContent = address }
      },
    }
  }

  // Pulled out at the wall. Plug it back in and you're home.
  const plug = (svg) => {
    const [cable] = svg.querySelectorAll('path')
    const [loose] = svg.querySelectorAll('g')
    const sparks = [...svg.querySelectorAll('path')].at(-1)
    const at = { x: 0, y: 0 }
    const speed = { x: 0, y: 0 }
    let grip = null
    let done = false
    const wake = loop(() => {
      if (!grip && !done) for (const axis of ['x', 'y']) { speed[axis] = (speed[axis] - at[axis] * 0.012) * 0.93; at[axis] += speed[axis] }
      return !done && (Boolean(grip) || Math.abs(at.x) + Math.abs(at.y) + Math.abs(speed.x) > 0.2)
    }, () => {
      loose.setAttribute('transform', `translate(${at.x} ${at.y})`)
      cable.setAttribute('d', `M40 190C${80 + at.x * 0.2} 190 ${84 + at.x * 0.6} ${140 + at.y} ${130 + at.x} ${140 + at.y}`)
    })
    return {
      down(event) { if (done) return false; const spot = place(svg, event); if (Math.abs(spot.x - 156 - at.x) > 60 || Math.abs(spot.y - 140 - at.y) > 60) return false; grip = { x: spot.x - at.x, y: spot.y - at.y }; wake(); return true },
      move(event) {
        if (!grip) return
        const spot = place(svg, event)
        at.x = Math.max(-70, Math.min(54, spot.x - grip.x))
        at.y = Math.max(-80, Math.min(80, spot.y - grip.y))
        if (at.x > 44 && Math.abs(at.y) < 22) {
          done = true
          grip = null
          at.x = 54
          at.y = 0
          wake()
          sparks.animate({ opacity: [1, 0, 1, 0] }, { duration: 420, fill: 'forwards' })
          setTimeout(() => { location.href = '/' }, 700)
        }
        wake()
      },
      up() { grip = null; wake() },
    }
  }

  const special = { 'fractional-cto': compass, work: wall, blog: pen, pandalogs: sign, resume: stairs, contact: cups, missing: plug }
  for (const picture of document.querySelectorAll('.scene[data-scene]')) {
    if (picture.closest('a')) continue
    const svg = picture.querySelector('svg')
    // The drawing finishes arriving first. After that it's the reader's.
    Promise.allSettled(picture.getAnimations({ subtree: true }).filter((move) => move.effect.getComputedTiming().iterations !== Infinity).map((move) => move.finished)).then(() => {
      picture.classList.add('loose')
      const hand = (special[picture.dataset.scene] ?? thread)(svg)
      svg.addEventListener('dragstart', (event) => event.preventDefault())
      picture.addEventListener('pointerdown', (event) => {
        if (event.button || !hand.down?.(event)) return
        event.preventDefault()
        try { picture.setPointerCapture(event.pointerId) } catch { /* the pointer has already gone */ }
        picture.classList.add('held')
      })
      picture.addEventListener('pointermove', (event) => hand.move?.(event))
      picture.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') hand.enter?.(event) })
      picture.addEventListener('pointerleave', (event) => hand.leave?.(event))
      for (const kind of ['pointerup', 'pointercancel']) picture.addEventListener(kind, (event) => { picture.classList.remove('held'); hand.up?.(event) })
    })
  }
})()
