// One small flat drawing per page, about what the page is about. Each plays once on arrival and can
// then be handled (src/touch.js). The markup is the finished picture, so without animation nothing is missing.
// Motion classes: dr draws a line, pop grows, up rises, mv arrives from --x --y, gro and grx stretch, turn settles from --r, gone leaves.
const at = (delay, extra = '') => `style="--d:${delay}s${extra ? `;${extra}` : ''}"`
const line = (d, delay, tone = '', extra = '') => `<path class="dr ${tone}" pathLength="1" d="${d}" ${at(delay, extra)}/>`
const box = (x, y, w, h, move, delay, tone, extra = '', r = 4) => `<rect class="${move} ${tone}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${at(delay, extra)}/>`
const dot = (x, y, r, move, delay, tone, extra = '') => `<circle class="${move} ${tone}" cx="${x}" cy="${y}" r="${r}" ${at(delay, extra)}/>`
const group = (move, delay, body, extra = '') => `<g class="${move}" ${at(delay, extra)}>${body}</g>`
const shape = (d, move, delay, tone, extra = '') => `<path class="${move} ${tone}" d="${d}" ${at(delay, extra)}/>`
const many = (list, make) => list.map(make).join('')
const chair = 'M150 96c-5-22 25-28 31-7l19 70c3 12 12 18 24 18h58'

const drawings = {
  // The needle swings, then settles on north.
  'fractional-cto': line('M200 50a100 100 0 1 1-.1 0', 0) + many([0, 90, 180, 270], (turn, i) => `<g transform="rotate(${turn} 200 150)">${line('M200 62v14', 0.7 + i * 0.1)}</g>`)
    + group('turn', 0.9, '<path class="f-copper" d="M200 78l15 72h-30z"/><path class="f-blue" d="M200 222l15-72h-30z"/>', '--r:-250deg;--t:2.2s;transform-origin:200px 150px') + dot(200, 150, 7, 'pop', 0.6, 'f-bg'),
  // One person, then a team.
  'head-of-engineering': many([[80, 'f-blue'], [160, 'f-fg'], [240, 'f-copper'], [320, 'f-blue']], ([x, tone], i) => line(`M200 100V150H${x}V196`, 0.5 + i * 0.15) + dot(x, 214, 19, 'pop', 1.1 + i * 0.15, tone)) + dot(200, 78, 28, 'pop', 0, 'f-copper'),
  // The tangle in your head becomes one line, then a thing.
  'product-development': line('M40 160c10-70 70-70 60-10s-70 50-50-10 90-60 80 10-70 40-40-20 80-30 70 20 20 0 40 0h70', 0, '', '--t:2.4s') + box(272, 104, 92, 92, 'pop', 2.1, 'f-blue') + line('M296 152l16 16 30-34', 2.5, 's-bg'),
  // The shop opens.
  'go-to-market': line('M90 236V120M310 236V120M70 236h260', 0) + many([0, 1, 2, 3, 4], (i) => shape(`M${80 + i * 48} 76h48v44a24 24 0 0 1-48 0z`, 'gro top', 0.4 + i * 0.12, ['f-copper', 'f-fg', 'f-blue', 'f-fg', 'f-copper'][i]))
    + group('turn', 1.3, '<path d="M200 158v14M160 172h80v34h-80z"/><path class="s-copper" d="M176 189h48"/>', '--r:38deg;--t:1.6s;transform-origin:200px 158px'),
  // The chair goes one way, the money goes the other.
  'marketplace-development': `<g transform="translate(-90 -78) scale(1.42)">${line('M60 226h110M230 226h110', 0) + group('mv', 0.5, '<path d="M252 130c-3-13 15-17 19-4l10 38c2 7 7 10 14 10h34M277 172l-10 52M322 174l10 50"/>', '--x:-190px;--t:1.5s') + dot(112, 196, 28, 'mv', 0.5, 'f-copper', '--x:176px;--t:1.5s') + shape('M112 182v28', 'mv', 0.5, 's-bg', '--x:176px;--t:1.5s')}</g>`,
  // Tapped twice, paid once.
  'stripe-payments': group('tap', 0.2, '<rect class="f-blue" x="70" y="76" width="150" height="96" rx="12"/><path class="s-bg" d="M70 106h150"/>') + box(196, 140, 120, 96, 'up', 0, 'f-fg', '', 12) + line('M232 188l18 18 32-36', 1.9, 's-bg'),
  // One build becomes two apps.
  'flutter-app-development': box(112, 62, 76, 172, 'mv', 0.5, 'f-blue', '--x:50px;--t:1.2s', 14) + box(212, 62, 76, 172, 'mv', 0.5, 'f-copper', '--x:-50px;--t:1.2s', 14) + many([112, 212], (x, k) => many([0, 1, 2], (i) => shape(`M${x + 16} ${98 + i * 30}h${44 - i * 8}`, 'fade', 1.6 + i * 0.15 + k * 0.05, 's-bg'))),
  // A mess of points sorts itself out.
  'ai-product-development': many(Array.from({ length: 24 }), (_, i) => dot(110 + (i % 6) * 36, 96 + Math.floor(i / 6) * 36, 9, 'mv', 0.2 + (i % 5) * 0.1, i === 15 ? 'f-copper' : i % 4 === 1 ? 'f-blue' : 'f-fg', `--x:${((i * 97) % 220) - 110}px;--y:${((i * 61) % 170) - 85}px;--t:1.8s`)) + line('M218 150a18 18 0 1 1-.1 0', 2.1, 's-copper'),
  // A question, a think, an answer.
  'chatbot-development': shape('M190 56h130a14 14 0 0 1 14 14v36a14 14 0 0 1-14 14h-8v18l-20-18H190a14 14 0 0 1-14-14V70a14 14 0 0 1 14-14z', 'pop br', 0, 'f-fg') + shape('M202 88h84', 'fade', 0.4, 's-bg') + shape('M80 150h170a14 14 0 0 1 14 14v58a14 14 0 0 1-14 14H108l-20 18v-18h-8a14 14 0 0 1-14-14v-58a14 14 0 0 1 14-14z', 'pop bl', 0.8, 'f-blue')
    + many([0, 1, 2], (i) => dot(100 + i * 24, 193, 7, 'gone', 1 + i * 0.12, 'f-bg')) + line('M92 180h128', 2.1, 's-bg') + line('M92 206h84', 2.4, 's-bg'),
  // Checked, then stamped.
  'business-software': line('M120 50h160v204H120z', 0) + many([0, 1, 2], (i) => line(`M144 ${88 + i * 30}h72`, 0.5 + i * 0.15) + line(`M238 ${88 + i * 30}l7 7 13-15`, 1 + i * 0.25, 's-blue')) + group('stamp', 1.8, '<circle class="s-copper" cx="236" cy="208" r="30"/><path class="s-copper" d="M222 208l10 10 18-21"/>'),
  // One goes dark. The rest carry on.
  'backend-cloud-development': many([62, 130, 198], (y, i) => box(110, y, 180, 52, 'grx', i * 0.18, 'o', '', 8) + dot(136, y + 26, 7, i === 1 ? 'blink' : 'pop', 0.7 + i * 0.18, i === 1 ? 'f-copper' : 'f-blue') + line(`M164 ${y + 26}h${[96, 60, 80][i]}`, 0.8 + i * 0.18)) + line('M290 88h36v136h-36', 2.2, 's-blue'),
  // Look closely, and there it is.
  'technical-consulting': many([0, 1, 2, 3, 4], (i) => line(`M84 ${84 + i * 34}h${[190, 150, 210, 130, 180][i]}`, i * 0.1, i === 2 ? 's-copper' : '')) + group('mv', 0.7, '<circle class="lens" cx="246" cy="146" r="44"/><path d="M278 178l42 44"/>', '--x:-130px;--y:-60px;--t:1.9s'),

  // Straightening the pictures.
  work: line('M50 60h300', 0) + many([[70, 84, 70, 92, 'f-copper', 11], [160, 84, 96, 62, 'f-blue', -9], [276, 84, 58, 78, 'f-fg', 14], [160, 166, 44, 62, 'f-fg', 8], [224, 166, 110, 62, 'f-copper', -7]], ([x, y, w, h, tone, r], i) => group('turn', 0.3 + i * 0.15, `<rect x="${x}" y="${y}" width="${w}" height="${h}"/><rect class="${tone}" x="${x + 9}" y="${y + 9}" width="${w - 18}" height="${h - 18}"/>`, `--r:${r}deg;--t:1.4s;transform-origin:${x + w / 2}px ${y}px`)),
  // A chair, being drawn.
  'treasure-fox': line(chair, 0, 'thick', '--t:1.6s') + line('M196 178l-22 72M270 178l22 72M184 216h98', 1.2) + line('M120 78v172M112 78h16M112 250h16', 1.9, 's-copper thin') + line('M150 274h146M150 266v16M296 266v16', 2.2, 's-blue thin'),
  // A paper log, filled and signed.
  pandalogs: line('M110 44h180v212H110zM110 84h180M110 124h180M110 164h180M176 84v80', 0, 'thin', '--t:1.3s') + many([104, 144], (y, i) => line(`M194 ${y}h${70 - i * 20}`, 1.2 + i * 0.3, 's-blue')) + line('M134 224c10-34 22-34 18-4s18 8 22-8 14 20 24 4 12-16 16 0 20 6 26-10 14 20 28 4', 2, 's-copper', '--t:1.4s'),
  // Things to sell, each with its price tag.
  ebuygumm: many([[60, 'f-blue'], [160, 'f-fg'], [260, 'f-copper']], ([x, tone], i) => box(x, 96, 80, 80, 'pop', i * 0.25, tone) + line(`M${x} 200h80`, 0.5 + i * 0.25) + line(`M${x} 222h44`, 0.7 + i * 0.25, 's-copper')),
  // The delivery goes round the houses and arrives.
  easeyourlife: line('M70 226h90a34 34 0 0 0 0-68h-20a34 34 0 0 1 0-68h130', 0.1, 's-blue', '--t:1.8s') + dot(70, 226, 11, 'pop', 0, 'f-fg') + group('pop', 1.6, '<path class="f-copper" d="M300 128c-22-26-32-40-32-56a32 32 0 0 1 64 0c0 16-10 30-32 56z"/><circle class="f-bg" cx="300" cy="72" r="11"/>'),
  // Writing, one line after another.
  blog: many([92, 136, 180], (y, i) => line(`M84 ${y}q14-18 28 0t28 0 28 0 28 0 28 0${i < 2 ? ' 28 0 28 0' : ''}`, i * 0.8, i === 1 ? 's-blue' : '', '--t:.8s')) + group('nib', 0, '<path class="f-copper" d="M226 180l12-34 52-52 22 22-52 52z"/>'),
  // Four parts that fit.
  'designing-a-marketplace': many([[126, 76, 'f-blue', -90, -40], [204, 76, 'f-fg', 90, -50], [126, 154, 'f-fg', -90, 50], [204, 154, 'f-copper', 90, 40]], ([x, y, tone, dx, dy], i) => box(x, y, 70, 70, 'mv', 0.2 + i * 0.3, tone, `--x:${dx}px;--y:${dy}px`)) + line('M112 62h176v176H112z', 1.7),
  // Money waits in the middle.
  'payments-escrow-and-delivery-design': line('M150 140h100v84H150z', 0) + line('M172 140v-20a28 28 0 0 1 56 0v20', 1.7) + dot(200, 182, 22, 'mv', 0.5, 'f-copper', '--y:-150px;--t:1s') + line('M60 182h66M274 182h66', 2.1, 's-blue') + dot(60, 182, 8, 'pop', 0, 'f-fg') + dot(340, 182, 8, 'pop', 0, 'f-fg'),
  // The camera finds the lamp.
  'scans-listings-and-search-design': line('M200 40v50', 0) + shape('M150 146a50 50 0 0 1 100 0z', 'pop', 0.3, 'f-copper') + shape('M172 160h56', 'fade', 0.7, '') + many(['M100 90V50h40', 'M260 50h40v40', 'M300 170v40h-40', 'M140 210h-40v-40'], (d) => line(d, 0.6, 's-blue')) + shape('M100 60h200', 'sweep', 1, 's-blue') + line('M140 244h120', 2.4),
  // Seven years, climbing.
  resume: many([0, 1, 2, 3, 4, 5, 6], (i) => box(78 + i * 36, 206 - i * 24, 26, 30 + i * 24, 'gro', 0.1 + i * 0.16, ['f-blue', 'f-fg', 'f-copper'][i % 3], '', 3)) + line('M64 244h272', 0),
  // Two cups and a string.
  contact: shape('M52 118l44 10v44l-44 10z', 'mv', 0, 'f-blue', '--x:-40px') + shape('M348 118l-44 10v44l44 10z', 'mv', 0, 'f-copper', '--x:40px') + '<path class="hum" d="M96 150Q148 150 200 150T304 150"/>',
  // Pulled out at the wall.
  missing: line('M40 190c40 0 40-50 80-50h32', 0) + line('M360 110c-40 0-40 40-80 40h-22', 0) + group('mv', 0.7, '<path class="f-blue" d="M130 118h34v44h-34z"/><path d="M164 130h18M164 150h18"/>', '--x:34px;--t:.6s') + group('mv', 0.7, '<path class="f-copper" d="M236 114h34v52h-34z"/>', '--x:-20px;--t:.6s') + line('M204 118l-6-16M210 170l-4 18M216 118l8-14', 1.2, 's-copper'),
}

export const hasScene = (name) => name in drawings
export const scene = (name) => `<div class="scene" data-scene="${name}" aria-hidden="true"><svg viewBox="0 0 400 300">${drawings[name]}</svg></div>`
