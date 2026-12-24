// Two small sounds, made on the spot: a click, like a good switch, and a swipe, like a hand over paper.
// Browsers keep a page silent until its reader has clicked or pressed something. The speaker button turns it all off for good.
window.sound = (() => {
  let audio = null
  let wanted = true
  try { wanted = localStorage.getItem('aatika-sound') !== 'off' } catch { /* private mode */ }
  const button = document.querySelector('.sound')
  const on = () => wanted && audio?.state === 'running'
  const label = () => button.setAttribute('aria-pressed', on())
  const ready = async () => {
    const touched = navigator.userActivation?.hasBeenActive ?? true
    if (!wanted || !window.AudioContext || !(touched || document.referrer.startsWith(location.origin))) return
    if (!audio) {
      audio = new AudioContext()
      audio.addEventListener('statechange', label)
    }
    if (audio.state !== 'running') await Promise.race([audio.resume(), new Promise((done) => setTimeout(done, 150))])
    label()
  }
  const noise = (seconds) => {
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * seconds), audio.sampleRate)
    const data = buffer.getChannelData(0)
    for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1
    return Object.assign(audio.createBufferSource(), { buffer })
  }
  // A dry tick on top of a very short, low knock.
  const click = (force = 1) => {
    if (!on()) return
    const now = audio.currentTime
    const tick = noise(0.03)
    const band = Object.assign(audio.createBiquadFilter(), { type: 'bandpass' })
    const edge = audio.createGain()
    band.frequency.value = 2300 + Math.random() * 900
    band.Q.value = 0.9
    edge.gain.setValueAtTime(0.3 * force, now)
    edge.gain.exponentialRampToValueAtTime(0.0005, now + 0.022)
    tick.connect(band).connect(edge).connect(audio.destination)
    tick.start(now)
    const knock = audio.createOscillator()
    const body = audio.createGain()
    knock.frequency.setValueAtTime(210, now)
    knock.frequency.exponentialRampToValueAtTime(80, now + 0.035)
    body.gain.setValueAtTime(0.16 * force, now)
    body.gain.exponentialRampToValueAtTime(0.0005, now + 0.045)
    knock.connect(body).connect(audio.destination)
    knock.start(now)
    knock.stop(now + 0.05)
  }
  // Air: soft noise that opens up and closes again.
  const swipe = (lasts = 0.28, force = 1) => {
    if (!on()) return
    const now = audio.currentTime
    const air = noise(lasts)
    const band = Object.assign(audio.createBiquadFilter(), { type: 'bandpass' })
    const swell = audio.createGain()
    band.Q.value = 0.8
    band.frequency.setValueAtTime(420, now)
    band.frequency.exponentialRampToValueAtTime(2400, now + lasts * 0.55)
    band.frequency.exponentialRampToValueAtTime(700, now + lasts)
    swell.gain.setValueAtTime(0.0005, now)
    swell.gain.exponentialRampToValueAtTime(0.13 * force, now + lasts * 0.45)
    swell.gain.exponentialRampToValueAtTime(0.0005, now + lasts)
    air.connect(band).connect(swell).connect(audio.destination)
    air.start(now)
  }
  // Every link and button clicks. A mouse counts from the press, a finger only once it lifts.
  for (const kind of ['pointerdown', 'pointerup']) {
    addEventListener(kind, async (event) => {
      if ((event.pointerType === 'mouse') !== (kind === 'pointerdown') || event.target.closest?.('.sound')) return
      await ready()
      if (event.target.closest?.('a, button')) click()
    }, { capture: true, passive: true })
  }
  button.hidden = false
  button.addEventListener('click', async () => {
    wanted = !on()
    try { localStorage.setItem('aatika-sound', wanted ? 'on' : 'off') } catch { /* private mode */ }
    if (!wanted) return audio.suspend().then(label)
    await ready()
    click()
  })
  label()
  ready()
  return { ready, click, swipe }
})()
