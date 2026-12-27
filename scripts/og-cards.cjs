#!/usr/bin/env node
// Draws the share pictures (1200 x 630) that link previews show on WhatsApp, Facebook,
// LinkedIn, X and iMessage, into public/og/. Run it again after a page title or picture changes.
//
//   1. start the local preview:  npx wrangler dev --port 8788 --ip 127.0.0.1
//   2. node scripts/og-cards.cjs            (needs Playwright and Chrome)
//      node scripts/og-cards.cjs journal-   (only the cards whose name starts like this)
//
// It opens the local site so the real fonts are used, lays a card over the page and screenshots it.
// The logo (sun-on-sea emblem and CAVO Sol) comes from src/components/brand.ts, the same drawing the
// site uses. Pictures are the same mood images the pages use.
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
const LOGO =
  `<svg class="emb" viewBox="${lit('EMB_VB')}" aria-hidden="true">${lit('EMBLEM').replaceAll('__ID__', 'og')}</svg>` +
  `<svg class="wmk" viewBox="${lit('WORD_VB')}" aria-hidden="true">${lit('WORD')}</svg>`

const projects = read('projects.json')
const residences = read('residences.json')
const pages = read('pages.json')

const FLOOR = ['Ground', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth']

/** One card: k = small line above, t = title (*italic* allowed), s = line under, img = picture, plan = drawing */
const cards = [
  { f: 'home', k: 'Residential developer in Cyprus', t: 'Homes that face *the sun.*', s: 'A small number of residences in Cyprus, each planned around where the light falls.', img: pages.home.heroDusk },
  { f: 'projects', k: 'Projects', t: 'Each named for *its place*', s: pages.projects.lede, img: '/media/mood/12-gallery-marina.webp' },
  { f: 'residences', k: 'Residences', t: 'Choose *a residence*', s: 'Every home for sale, with its plan, floor and size.', img: '/media/mood/08-residence-a.webp' },
  { f: 'about', k: 'About Cavo Sol', t: 'Built around *the light.*', s: 'A Cyprus developer making a few homes at a time, each designed around sun, sea and shade.', img: '/media/mood/15-gallery-terrace.webp' },
  { f: 'living', k: 'Living in Limassol', t: 'Limassol, *by the sea.*', s: pages.limassol.lede, img: '/media/mood/18-limassol-marina.webp' },
  { f: 'buying', k: 'Buying in Cyprus', t: 'Buying in *Cyprus*', s: pages.buying.lede, img: '/media/mood/06-collage-linen.webp' },
  { f: 'journal', k: 'Journal', t: 'Notes from *the coast*', s: 'Building news, area guides and notes on buying in Cyprus.', img: '/media/mood/13-gallery-linen.webp' },
  { f: 'contact', k: 'Contact', t: 'Come and *see the light.*', s: 'Book a viewing or ask us anything. We reply within one working day.', img: '/media/mood/14-gallery-promenade.webp' },
]

for (const p of projects) {
  if (p.announced === false) continue
  cards.push({
    f: `project-${p.slug}`,
    k: `N°${p.number} · ${p.location ?? 'Limassol'}`,
    t: p.name.replace(/ (\S+)$/, ' *$1*'),
    s: p.summary,
    img: p.heroMood ?? p.cardImage ?? p.heroImage,
  })
  const homes = residences.filter((r) => r.project === p.slug)
  for (const r of homes) {
    const l = (p.layouts || []).find((x) => x.key === r.layout) || {}
    cards.push({
      f: `residence-${p.slug}-${r.code}`,
      k: `${p.name} · ${FLOOR[r.floor] ?? r.floor} floor`,
      t: `Residence *No. ${r.code}*`,
      s: [l.beds && `${l.beds} bedrooms`, l.baths && `${l.baths} bathrooms`, l.area && `about ${l.area} m²`].filter(Boolean).join(' · '),
      plan: l.plan ?? null,
      img: p.heroMood,
    })
  }
}

for (const j of read('posts.json')) {
  if (j.sample) continue
  cards.push({ f: `journal-${j.slug}`, k: 'Journal', t: j.title, s: j.excerpt, img: j.cover, long: j.title.length > 34 })
}

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const ital = (s) => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>')

const CSS = `
#og{position:fixed;left:0;top:0;width:1200px;height:630px;z-index:2147483647;background:#fff;color:#1f1a17;overflow:hidden;font-family:var(--f-sans),sans-serif}
#og .l{position:absolute;left:72px;top:64px;bottom:60px;width:610px;display:flex;flex-direction:column}
#og .b{display:flex;align-items:flex-end;gap:18px}
#og .b .emb{width:58px;height:58px;--lw:1.5px;color:#ef7f3e}
#og .b .wmk{width:200px;height:auto;--wc:#1f1a17;margin-bottom:6px}
#og .k{margin-top:auto;font:500 14px var(--f-sans),sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#8a5a3c}
#og h1{margin:18px 0 0;font:400 76px/1.02 var(--f-display),serif;letter-spacing:-.005em}
#og h1.long{font-size:56px;line-height:1.08}
#og h1.long+p{font-size:20px;-webkit-line-clamp:3}
#og h1 em{font-family:var(--f-serif),serif;font-style:italic;font-weight:400;font-size:.92em}
#og p{margin:22px 0 0;font:300 22px/1.42 var(--f-sans),sans-serif;color:#5b4f47;max-width:540px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#og .f{margin-top:30px;padding-top:18px;border-top:1px solid #e9dfd5;display:flex;justify-content:space-between;font:500 12.5px var(--f-sans),sans-serif;letter-spacing:.28em;text-transform:uppercase;color:#6f6259}
#og .w{position:absolute;right:86px;bottom:0;width:346px;height:540px;border-radius:173px 173px 0 0;overflow:hidden;background:#fff4ea}
#og .w img{width:100%;height:100%;object-fit:cover;display:block}
#og .w.plan img{object-fit:contain;padding:96px 26px 40px;box-sizing:border-box;mix-blend-mode:multiply}
#og .o{position:absolute;right:72px;bottom:0;width:374px;height:554px;border:1px solid #ef7f3e;border-bottom:0;border-radius:187px 187px 0 0}
`

;(async () => {
  fs.mkdirSync(OUT, { recursive: true })
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
  })
  const p = await (await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })).newPage()
  await p.goto(BASE + '/legal/', { waitUntil: 'load' })
  await p.evaluate(() => sessionStorage.setItem('cs-intro', '1'))
  await p.goto(BASE + '/legal/', { waitUntil: 'load' })
  await p.waitForTimeout(2500) // let the short intro finish
  await p.addStyleTag({ content: CSS })
  const only = process.argv[2]
  for (const c of cards) {
    if (only && !c.f.startsWith(only)) continue
    const pic = c.plan || c.img
    const html = `<div class="l"><div class="b">${LOGO}</div>
      <div class="k">${esc(c.k)}</div><h1${c.long ? ' class="long"' : ''}>${ital(c.t)}</h1>${c.s ? `<p>${esc(c.s)}</p>` : ''}
      <div class="f"><span>Cavo Sol Developments · Cyprus</span><span>cavosol.com.cy</span></div></div>
      <div class="o"></div><div class="w${c.plan ? ' plan' : ''}">${pic ? `<img src="${esc(pic)}" alt="">` : ''}</div>`
    await p.evaluate((html) => {
      document.getElementById('og')?.remove()
      const d = document.createElement('div')
      d.id = 'og'
      d.innerHTML = html
      document.body.appendChild(d)
    }, html)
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
