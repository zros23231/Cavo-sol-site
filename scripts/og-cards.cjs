#!/usr/bin/env node
// Draws the share pictures (1200 x 630) that link previews show on WhatsApp, Facebook,
// LinkedIn, X and iMessage, into public/og/. Run it again after a page title or picture changes.
//
//   1. start the local preview:  npx wrangler dev --port 8788 --ip 127.0.0.1
//   2. node scripts/og-cards.cjs            (needs Playwright and Chrome)
//      node scripts/og-cards.cjs journal-   (only the cards whose name starts like this)
//
// It opens the local site so the real fonts and the real doors are used, lays a card over the page and screenshots it.
// The logo comes from src/components/brand.ts, the same drawing the site uses. There are three kinds of card:
//   a page is a board of the site fence (BOARDS below), like our posts and the wall on the home page;
//   an article is its stamp (scripts/journal-covers.py) with our postmark on it, because a shared article is a letter sent;
//   a home is its postcard, the one that opens on its page when someone sends it to a friend (Postcard.tsx).
/* eslint-disable @typescript-eslint/no-require-imports */
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const BASE = process.env.OG_BASE || 'http://127.0.0.1:8788'
const OUT = path.join(ROOT, 'public/og')
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'))

// the logo, read from the generated brand file (EMBLEM and WORD are JSON strings there)
const brandSrc = fs.readFileSync(path.join(ROOT, 'src/components/brand.ts'), 'utf8')
const lit = (name) => {
  const v = brandSrc.match(new RegExp(`export const ${name} = (.+)\\n`))[1].trim()
  return v.startsWith("'") ? v.slice(1, -1) : JSON.parse(v)
}
const LOGO = `<svg class="wmk" viewBox="${lit('WORD_VB')}" aria-hidden="true">${lit('WORD')}</svg>`

const projects = read('projects.json')
const residences = read('residences.json')

const FLOOR = ['Ground', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth']

/** The pages are boards of the site fence: one flat colour, the page's own title in the wall's letters, and one real
 *  thing or one of our drawings, large enough for the edge to cut it. b names the picture in BOARDS, below. */
const cards = [
  { f: 'home', b: 'house', t: 'Your name<br>on a door<br>*in Cyprus.*' },
  { f: 'projects', b: 'plumb', t: 'Our<br>*projects*' },
  { f: 'residences', b: 'eight', t: 'Choose<br>*a residence*' },
  { f: 'about', b: 'pattern', t: 'Who you are<br>*buying from.*' },
  { f: 'living', b: 'flipflops', t: 'Living in<br>*Limassol*' },
  { f: 'buying', b: 'hand', t: 'How buying<br>*works.*' },
  { f: 'journal', b: 'letters', t: 'Buying<br>and living<br>*in Cyprus*' },
  { f: 'contact', b: 'coffee', t: 'Come for<br>*a coffee.*' },
]

for (const p of projects) {
  if (p.announced === false) continue
  const drawn = (f) => fs.existsSync(path.join(ROOT, 'public/media', f))
  if (drawn(`drawings/${p.slug}-cut-open.webp`)) cards.push({ f: `project-${p.slug}`, b: 'rooms', t: p.name.replace(/ (\S+)$/, '<br>*$1*'), slug: p.slug })
  else cards.push({ f: `project-${p.slug}`, k: `N°${p.number} · ${p.location ?? 'Limassol'}`, t: p.name.replace(/ (\S+)$/, ' *$1*'), s: p.summary, img: p.heroMood ?? p.cardImage ?? p.heroImage })
  if (drawn('construction/frame.webp')) cards.push({ f: `construction-${p.slug}`, b: 'building', t: 'How it<br>is *built*' })
  const homes = residences.filter((r) => r.project === p.slug)
  for (const r of homes) {
    const l = (p.layouts || []).find((x) => x.key === r.layout) || {}
    cards.push({
      f: `residence-${p.slug}-${r.code}`,
      k: `${p.name} · ${FLOOR[r.floor] ?? r.floor} floor`,
      t: `Residence *No. ${r.code}*`,
      s: [l.beds && `${l.beds} bedrooms`, l.baths && `${l.baths} bathrooms`, l.area && `about ${l.area} m²`].filter(Boolean).join(' · '),
      card: fs.existsSync(path.join(ROOT, 'public/media/postcards', `${r.code}.webp`)) ? r.code : '',
      plan: l.plan ?? null,
      img: p.heroMood,
    })
  }
}

for (const x of read('tours.json')) {
  if (x.enabled) cards.push({ f: `tour-${x.project}`, b: 'open', t: `Walk through<br>*No. ${x.home}*`, home: `${x.project}-${x.home}`, no: x.home })
}

for (const j of read('posts.json')) {
  if (j.sample) continue
  cards.push({ f: `journal-${j.slug}`, k: 'Journal', t: j.title, s: j.excerpt, img: j.cover, stamp: stampOf(j.cover), long: j.title.length > 34 })
}

function stampOf(cover) {
  const f = (cover || '').replace('/journal/', '/stamps/').replace('.webp', '-l.webp')
  return f && fs.existsSync(path.join(ROOT, 'public', f)) ? f : ''
}

/** What stands on each board. g is its colour, c the one ink of the title and the logo (none on white: the logo keeps its
 *  orange). `at` moves the title up where something lies along the lower edge, `size` makes it fit. The doors come from the
 *  pages themselves. */
const img = (src, css) => `<img src="/media/${src}" alt="" style="${css}">`
const FLOOR_H = 48
const INK = '#1f1a17'
/** The wall each home's door stands on, never the colour of its frame. */
const WALLS = { 401: 'sun', 402: 'pink', 301: 'lemon', 302: 'leaf', 201: 'pink', 202: 'pine', 101: 'leaf', 102: 'lemon' }
const BOARDS = {
  // the house's own door, the one that stands in the pattern, with a plate for a name beside it
  house: { g: 'sun', c: '#fff', at: 92, html: (_, doors) => `
    <span class="mosaic" style="position:absolute;inset:auto 0 0;height:${FLOOR_H}px"></span>
    <div class="dw" style="--dw:336px;position:absolute;left:652px;bottom:${FLOOR_H}px">${doors.house}</div>
    <div class="pl" style="left:1012px;top:262px;width:138px;height:50px;font-size:23px"><em>Your name</em></div>
    ${img('things/geranium.webp', `left:1016px;bottom:${FLOOR_H - 14}px;width:128px;filter:drop-shadow(0 8px 7px rgba(40,20,10,.28))`)}` },
  // the door of the home that can be walked through, open, with its living room behind it
  open: { g: 'sun', c: '#fff', size: 96, html: (c, doors) => `
    <span class="mosaic" style="position:absolute;inset:auto 0 0;height:${FLOOR_H}px"></span>
    <div class="dr-go" style="position:absolute;left:706px;bottom:${FLOOR_H}px;width:330px"><div class="dw" style="--dw:330px">${doors.open[c.home]}</div></div>
    <div class="pl" style="left:1064px;top:300px;width:96px;height:48px;font-size:25px">${c.no}</div>
    <div class="pl" style="left:768px;bottom:7px;width:408px;height:34px;border-color:transparent;font:400 17px var(--f-sans),sans-serif">Computer-generated image. Not the real view.</div>` },
  // a door that is only a line so far, and what a builder checks it with
  plumb: { g: 'leaf', c: '#fff', html: () => `
    <svg viewBox="0 0 404 640" style="position:absolute;left:560px;top:78px;width:348px;overflow:visible" fill="none" stroke="#fff" stroke-width="4">
      <path d="M2 640V202a200 200 0 0 1 400 0V640M102 640V202a100 100 0 0 1 200 0V640M202 102V640"/>
      <path d="M52 560V202a150 150 0 0 1 300 0V560" stroke-width="3"/><g fill="#fff" stroke="none"><circle cx="52" cy="562" r="8"/><circle cx="352" cy="562" r="8"/></g></svg>
    <i class="string" style="left:987px;top:0;height:92px"></i>
    ${img('things/plumb.webp', 'left:870px;top:58px;width:240px;filter:drop-shadow(30px 14px 14px rgba(20,30,10,.34))')}` },
  // the drawing of the building cut open, from the first floor to the roof
  rooms: { g: 'white', html: (c) => img(`drawings/${c.slug}-cut-open.webp`, 'right:-64px;top:-14px;width:806px') },
  building: { g: 'white', html: () => img('construction/frame.webp', 'right:14px;bottom:-14px;width:786px') },
  // the eight front doors, each on its own wall
  eight: { g: 'white', html: (_, doors) => `<div class="eight">${doors.homes.map(([wall, d]) => `<div style="background:var(--d-${wall})"><span class="mosaic"></span>${d}</div>`).join('')}</div>` },
  // the pattern spells the name
  pattern: { g: 'white', size: 94, html: () => '<div style="position:absolute;inset:0 0 0 610px;background:url(/media/pattern/cloth.webp) -8px -8px/1180px"></div>' },
  flipflops: { g: 'lemon', c: INK, html: () => img('objects/flipflops.webp', 'left:622px;top:-34px;width:604px;filter:drop-shadow(16px 20px 14px rgba(40,20,10,.3))') },
  // the brass hand on the door
  hand: { g: 'pink', c: INK, html: () => `
    <i style="position:absolute;left:716px;top:-60px;width:404px;height:592px;border:11px solid var(--d-leaf)"></i>
    <div style="position:absolute;left:786px;top:16px;width:264px;aspect-ratio:598/1347;filter:drop-shadow(10px 16px 12px rgba(40,20,10,.36))">
      ${img('doors/knocker-plates-large.webp', 'inset:0;width:100%')}${img('doors/knocker-hand-large.webp', 'inset:0;width:100%')}</div>` },
  // three letters from the journal
  letters: { g: 'shell', html: () =>
    [['towns', 640, 96, -8], ['swim', 900, 84, 9], ['buying', 766, 132, 1]].map(([f, x, y, r]) => img(`stamps/${f}-l.webp`, `left:${x}px;top:${y}px;width:318px;rotate:${r}deg;filter:drop-shadow(0 1px 1px rgba(40,20,10,.3)) drop-shadow(0 16px 18px rgba(40,20,10,.2))`)).join('') +
    img('envelope/sent.webp', 'left:668px;top:372px;width:196px;mix-blend-mode:multiply') },
  // our coffee, on a cloth in our pattern
  coffee: { g: 'sun', c: '#fff', at: 286, html: () => `
    <div class="table"><div class="top"></div><div class="drop"></div></div>
    <i style="position:absolute;left:650px;top:432px;width:560px;height:92px;border-radius:50%;background:radial-gradient(closest-side,rgba(40,20,10,.5),rgba(40,20,10,.2) 60%,rgba(40,20,10,0))"></i>
    ${img('things/coffee.webp', 'left:612px;top:64px;width:620px')}` },
}

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const ital = (s) => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>')

const CSS = `
html{overflow:hidden!important;scrollbar-gutter:auto!important}
#og{position:fixed;left:0;top:0;width:1200px;height:630px;z-index:2147483647;background:#fff;color:#1f1a17;overflow:hidden;font-family:var(--f-sans),sans-serif}
#og .l{position:absolute;left:72px;top:64px;bottom:60px;width:610px;display:flex;flex-direction:column}
#og .wmk{width:236px;height:auto;--wc:#1f1a17}
#og .k{margin-top:auto;font:500 14px var(--f-sans),sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#8a5a3c}
#og h1{text-wrap:balance;margin:18px 0 0;font:400 76px/1.02 var(--f-display),serif;letter-spacing:-.005em}
#og h1.long{font-size:56px;line-height:1.08}
#og h1.long+p{font-size:20px;-webkit-line-clamp:3}
#og h1 em{font-family:var(--f-serif),serif;font-style:italic;font-weight:400;font-size:.92em}
#og p{margin:22px 0 0;font:300 22px/1.42 var(--f-sans),sans-serif;color:#5b4f47;max-width:540px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#og .f{margin-top:30px;padding-top:18px;border-top:1px solid #e9dfd5;display:flex;justify-content:space-between;font:500 12.5px var(--f-sans),sans-serif;letter-spacing:.28em;text-transform:uppercase;color:#6f6259}
#og .w{position:absolute;right:86px;bottom:0;width:346px;height:540px;border-radius:173px 173px 0 0;overflow:hidden;background:#fff4ea}
#og .w img{width:100%;height:100%;object-fit:cover;display:block}
#og .w.plan img{object-fit:contain;padding:96px 26px 40px;box-sizing:border-box;mix-blend-mode:multiply}
#og.stamped{background:#fbf6f0}
#og .st{position:absolute;right:92px;top:62px;width:388px;transform:rotate(3deg);filter:drop-shadow(0 1px 1px rgba(40,20,10,.3)) drop-shadow(0 18px 22px rgba(40,20,10,.16))}
#og .pm{position:absolute;right:348px;top:348px;width:196px;mix-blend-mode:multiply}
#og .cb,#og .cf{position:absolute;background:#fff;box-shadow:0 0 0 1px #e9dfd5,0 26px 40px -24px rgba(70,40,20,.55)}
#og .cb{left:684px;top:74px;width:492px;height:349px;transform:rotate(5deg)}
#og .cb i{position:absolute;right:34px;width:192px;height:1px;background:#dacbb8}
#og .cb .ps{position:absolute;right:26px;top:22px;width:88px}
#og .cb .pm{right:76px;top:58px;width:92px}
#og .cf{left:706px;top:66px;width:356px;height:502px;transform:rotate(-4deg)}
#og .cf img{display:block;width:100%;height:100%}
#og.board{color:var(--c,#1f1a17)}
#og.board>:not(.wmk):not(h1){pointer-events:none}
#og.board .wmk{position:absolute;z-index:3;left:64px;top:58px;width:262px;--wc:var(--c,#1f1a17)}
#og.board h1{position:absolute;z-index:3;left:62px;bottom:var(--at,58px);margin:0;font-size:var(--size,104px);line-height:.98;white-space:nowrap}
#og.board img{position:absolute;display:block;height:auto}
#og.board .dw .dr{position:absolute;inset:0;width:100%;height:100%}
#og.board .dr img{height:100%}
#og.board .dw-th img{position:static}
#og .pl{position:absolute;display:grid;place-items:center;border:1.5px solid #1f1a17;border-radius:99px;background:#fff;color:#1f1a17;font-family:var(--f-serif),serif;box-shadow:inset 0 0 0 4px #fff,inset 0 0 0 5px #e4e0da}
#og .dr-go *{animation:none!important}
#og .string{position:absolute;width:5px;background:repeating-linear-gradient(-32deg,#f4ece0 0 5px,#d9cbb6 5px 7px);box-shadow:26px 6px 5px rgba(20,30,10,.2)}
#og .eight{position:absolute;inset:0 0 0 600px;display:grid;grid-template:repeat(2,1fr)/repeat(4,1fr)}
#og .eight>div{position:relative;overflow:hidden}
#og .eight .mosaic{position:absolute;inset:auto 0 0;height:22px}
#og .eight .dw{--dw:118px;position:absolute;left:16px;bottom:22px}
#og .table{position:absolute;inset:0;overflow:hidden;perspective:3400px;perspective-origin:50% 0}
#og .table div{position:absolute;background:url(/media/pattern/cloth.webp) 0 0/900px 900px}
#og .table .top{left:-300px;right:-300px;bottom:84px;height:820px;background-position:50% 100%;transform-origin:50% 100%;transform:rotateX(83.4deg)}
#og .table .drop{left:0;right:0;bottom:0;height:84px;background-position:50% 0}
#og .table .drop::after{content:'';position:absolute;inset:0;background:linear-gradient(rgba(255,246,232,.42),rgba(255,246,232,0) 5px),linear-gradient(rgba(20,10,5,.12),rgba(20,10,5,.34))}
#og .o{position:absolute;right:72px;bottom:0;width:374px;height:554px;border:1px solid #ef7f3e;border-bottom:0;border-radius:187px 187px 0 0}
`

;(async () => {
  fs.mkdirSync(OUT, { recursive: true })
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
  })
  const p = await (await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })).newPage()
  await p.goto(BASE + '/privacy/', { waitUntil: 'load' })
  await p.evaluate(() => sessionStorage.setItem('cs-intro', '1'))
  await p.goto(BASE + '/privacy/', { waitUntil: 'load' })
  await p.waitForTimeout(2500) // let the short intro finish
  await p.addStyleTag({ content: CSS })
  // the doors, as the pages show them: the house's own without its keys, and the eight homes' with their things
  const homes = residences.filter((r) => r.door && WALLS[r.code]).sort((a, b) => b.floor - a.floor || a.code.localeCompare(b.code))
  const doors = await p.evaluate(async ([homes, walk]) => {
    const from = async (page, sel) => {
      const d = new DOMParser().parseFromString(await (await fetch(page)).text(), 'text/html').querySelector(sel)
      d.querySelectorAll('img').forEach((i) => i.removeAttribute('loading'))
      d.querySelectorAll('.bd-keys').forEach((k) => k.remove())
      return d.outerHTML
    }
    const open = {}
    for (const id of walk) open[id] = await from(`/residences/${id}/`, '.rz-front .dr')
    return { open, house: await from('/buying-in-cyprus/', '.bd-door .dr'), homes: await Promise.all(homes.map(async (h) => [h.wall, await from(`/residences/${h.slug}/`, '.rz-front .dw')])) }
  }, [homes.map((r) => ({ slug: `${r.project}-${r.code}`, wall: WALLS[r.code] })), cards.filter((c) => c.b === 'open').map((c) => c.home)])
  const only = process.argv.slice(2)
  for (const c of cards) {
    if (only.length && !only.some((o) => c.f.startsWith(o))) continue
    const pic = c.plan || c.img
    const board = BOARDS[c.b]
    const html = board
      ? `${board.html(c, doors)}${LOGO}<h1>${ital(c.t).replace(/&lt;br&gt;/g, '<br>')}</h1>`
      : `<div class="l">${LOGO}
      <div class="k">${esc(c.k)}</div><h1${c.long ? ' class="long"' : ''}>${ital(c.t)}</h1>${c.s ? `<p>${esc(c.s)}</p>` : ''}
      <div class="f"><span>Cavo Sol Developments · Cyprus</span><span>cavosol.com.cy</span></div></div>
      ${
        c.card
          ? `<div class="cb">${[176, 218, 260, 302].map((y) => `<i style="top:${y}px"></i>`).join('')}<img class="ps" src="/media/envelope/stamp-${c.card}.webp" alt=""><img class="pm" src="/media/envelope/nicosia.webp" alt=""></div><div class="cf"><img src="/media/postcards/${c.card}.webp" alt=""></div>`
          : c.stamp
          ? `<img class="st" src="${esc(c.stamp)}" alt=""><img class="pm" src="/media/envelope/sent.webp" alt="">`
          : `<div class="o"></div><div class="w${c.plan ? ' plan' : ''}">${pic ? `<img src="${esc(pic)}" alt="">` : ''}</div>`
      }`
    await p.evaluate(
      ([html, cls, css]) => {
        document.getElementById('og')?.remove()
        const d = document.createElement('div')
        d.id = 'og'
        d.className = cls
        d.style.cssText = css
        d.innerHTML = html
        document.body.appendChild(d)
      },
      [
        html,
        board ? 'board' : c.card || c.stamp ? 'stamped' : '',
        board ? `background:${board.g === 'white' ? '#fff' : `var(--d-${board.g})`};${board.c ? `--c:${board.c};--sun:${board.c};` : ''}${board.at ? `--at:${board.at}px;` : ''}${board.size ? `--size:${board.size}px` : ''}` : '',
      ],
    )
    await p.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.querySelectorAll('#og img')].map((i) => (i.complete ? 0 : new Promise((r) => (i.onload = i.onerror = r)))))
    })
    await p.waitForTimeout(150)
    await p.screenshot({ path: path.join(OUT, `${c.f}.jpg`), type: 'jpeg', quality: 84, clip: { x: 0, y: 0, width: 1200, height: 630 } })
    console.log('og/' + c.f + '.jpg')
  }
  await b.close()
})()
