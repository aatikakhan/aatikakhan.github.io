// Small working models of Treasure Fox. Each reads fine as it is; src/play.js makes it playable.
const demo = (name, label, body) => `<figure class="demo" data-demo="${name}" aria-label="${label}">${body}</figure>`
const status = (text) => `<p class="say" role="status">${text}</p>`

const steps = [
  ['Photograph', 'Take one photo.'],
  ['Identify', 'See what it is, roughly when it was made and what it might sell for.'],
  ['List', 'Put it up for sale, one piece or forty.'],
  ['Sell', 'Buyers make offers in chat. An accepted offer becomes the price.'],
  ['Ship', 'By parcel, freight, white-glove or pickup.'],
]

const logbook = (label, first, line) => demo('logbook', label, `
<dl class="sheet" data-done="0">
  <div><dt>Equipment</dt><dd><span>Granulator 2</span><svg viewBox="0 0 128 28" aria-hidden="true"><path d="M4 18c6-14 12-14 10-2s10 4 12-4 8 12 13 2 6-9 9 0 10 4 13-6 7 13 12 4 9-8 11 1 9 3 12-4 8 7 14 3M116 8c4 3 4 9 1 12"/></svg></dd></div>
  <div><dt>Temperature</dt><dd><span>22.4 °C</span><svg viewBox="0 0 128 28" aria-hidden="true"><path d="M58 9c7-6 12 2 5 8l-6 6h13M76 9c7-6 12 2 5 8l-6 6h13M94 22v1M108 6l-8 12h13M109 13v11M121 6a2 2 0 1 0 .1 0"/></svg></dd></div>
  <div><dt>Cleaned</dt><dd><span>09:15</span><svg viewBox="0 0 128 28" aria-hidden="true"><path d="M66 6c-8 2-8 17 0 17s8-17 0-17M88 12c-2-8-12-6-10 0s10 2 10-1-1 9-4 13M96 12v1M96 20v1M106 8l5-3v19M126 6h-9l-1 8c9-3 12 8 1 9"/></svg></dd></div>
</dl>
<div class="steps" role="group" aria-label="Three steps, in order"><button type="button" data-say="${line}">${first}</button><button type="button">Check the values</button><button type="button">Sign</button></div>
${status('Try to sign before the other steps are done.')}`)

export const demos = {
  app: demo('app', 'One chair, from photo to delivery', `
<svg class="chair" viewBox="0 0 320 210" aria-hidden="true">
  <path class="line" d="M116 34c3 44 8 74 24 84 14 8 46 5 74 3M138 117l-19 65M204 122l21 60M127 154l88 2M112 82c26-8 60-8 92-3M200 79l4 42"/>
  <g class="s1"><path d="M66 44V20h24M230 20h24v24M254 172v24h-24M90 196H66v-24"/></g>
  <g class="s2"><path d="M124 62H72M209 100h44"/><circle cx="124" cy="62" r="4"/><circle cx="209" cy="100" r="4"/><text x="66" y="67" text-anchor="end">Walnut</text><text x="259" y="105">1950s</text></g>
  <g class="s3"><path d="M204 79l22-34"/><path d="M226 45l12-16h44v32h-44z"/><circle cx="238" cy="45" r="2.5"/><path d="M252 45h20"/></g>
  <g class="s4"><path d="M222 24h66v30h-46l-12 11V54h-8z"/><text x="255" y="44" text-anchor="middle">Offer</text></g>
  <g class="s5"><path d="M84 26h172v164H84zM84 52h172M170 26v26"/></g>
</svg>
<div class="steps" role="group" aria-label="Follow one chair">${steps.map(([title, text], index) => `<button type="button" data-say="${text}" aria-pressed="${index === 0}">${title}</button>`).join('')}</div>
${status(steps[0][1])}`),

  backend: demo('backend', 'What happens when the cache goes down', `
<div class="route"><span class="node">App</span><i></i><span class="node redis">Redis</span><i class="fall"></i><span class="node pg">PostgreSQL</span></div>
${status('Redis answers the busiest screens, so PostgreSQL can rest.')}
<button class="do" type="button" hidden>Turn Redis off</button>`),

  payments: demo('payments', 'One payment, however many webhooks arrive', `
<dl class="count"><div><dt>Webhooks received</dt><dd class="got">1</dd></div><div><dt>Times charged</dt><dd class="paid">1</dd></div></dl>
<ol class="log"><li>Payment succeeded<b>Recorded</b></li></ol>
${status('Stripe can send the same message twice. Try it.')}
<button class="do" type="button" hidden>Send the webhook again</button>`),

  ai: demo('ai', 'How a scan checks itself', `
<ul class="match"><li style="--w:94%"><span>Closest record</span><b>Nobody has verified it</b></li><li style="--w:88%"><span>Next closest</span><b>Verified by a person</b></li><li style="--w:41%"><span>Not that close</span><b>Verified by a person</b></li></ul>
${status('A photo goes in. Which record should the answer trust?')}
<button class="do" type="button" hidden>Run the scan</button>`),

  logbook: logbook('A paper log becoming a signed record', 'Fill in the log', 'Same page, now on a screen. Next, a person checks it.'),
  scan: logbook('A scanned page becoming a signed record', 'Scan the page', 'Handwriting read into proper fields. Now a person checks it.'),

  rag: demo('rag', 'An assistant that answers from its sources', `
<div class="chat"><p class="ask">What stops two people paying for the same chair?</p><p class="reply">The first paid order wins. The second is refunded in full, automatically.</p></div>
<p class="from">Source: <a href="/blog/payments-escrow-and-delivery-design/">Payments, escrow, and delivery</a></p>
<div class="steps" role="group" aria-label="Ask something else"><button type="button">Two buyers</button><button type="button">A failed cache</button><button type="button">Something off topic</button></div>
${status('A small scripted example, answered from my own blog.')}`),

  servers: demo('servers', 'How a change goes live', `
<ol class="ship"><li>Push</li><li>Staging</li><li>Production</li></ol>
${status('Every change goes through staging before anyone sees it.')}
<button class="do" type="button" hidden>Ship a change</button>`),
}
