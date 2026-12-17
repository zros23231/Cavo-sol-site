#!/usr/bin/env node
// Draws the site's icons from the logo (src/components/brand.ts, made by scripts/brand.py from the logo pack):
//   src/app/icon.svg          browser tab icon: a simpler emblem (5 rays, 3 waves, bolder lines) that still reads at 16 px
//   src/app/apple-icon.png    180 px, iPhone home screen (full bleed: the phone rounds the corners)
//   public/icon-192.png       Android and the web app manifest (rounded square)
//   public/icon-512.png
//   public/icon-mask-512.png  the "maskable" one: full bleed, the emblem inside the centre safe zone
//   public/logo.png           600 px seal on white, the logo search engines show (structured data)
//
//   node scripts/icons.cjs      (needs Playwright and Chrome; no local preview needed)
//
// Run it again whenever the logo changes (for example when the designer delivers final files).
/* eslint-disable @typescript-eslint/no-require-imports */
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const SUN = '#EF7F3E'
const INK = '#1B140F'

const src = fs.readFileSync(path.join(ROOT, 'src/components/brand.ts'), 'utf8')
const lit = (name) => {
  const v = src.match(new RegExp(`export const ${name} = (.+)\\n`))[1].trim()
  return v.startsWith("'") ? v.slice(1, -1) : JSON.parse(v)
}
const EMBLEM = lit('EMBLEM')
const SEAL_TEXT = lit('SEAL_TEXT')
const SEAL_R = Number(lit('SEAL_R'))

/** The emblem's parts as plain SVG, with its own ids; `keepRays` and `keepWaves` pick which of them stay
 *  (the rays are listed from the middle outwards in pairs, the waves from the top down). */
function emblem({ id, color, stroke, keepRays, keepWaves }) {
  let i = -1,
    j = -1
  const body = EMBLEM.replaceAll('__ID__', id)
    .replace(/<path class="e-ray"[^>]*\/>/g, (m) => (++i, !keepRays || keepRays.includes(i) ? m : ''))
    .replace(/<path class="e-wave"[^>]*\/>/g, (m) => (++j, !keepWaves || keepWaves.includes(j) ? m : ''))
  return `<g fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`
}
const svg = (vb, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${inner}</svg>`

// 1. the tab icon: sun-orange rounded square, white emblem with fewer, bolder lines
const favicon = svg(
  '-64 -64 128 128',
  `<rect x="-64" y="-64" width="128" height="128" rx="28" fill="${SUN}"/>` +
    `<g transform="scale(0.9)">${emblem({ id: 'f', color: '#fff', stroke: 5.2, keepRays: [0, 3, 4, 7, 8], keepWaves: [0, 2, 4] })}</g>`,
)
// 2. home-screen icons: the full emblem in fine white lines
const tile = (bleed, scale, stroke) =>
  svg(
    '-64 -64 128 128',
    (bleed ? `<rect x="-64" y="-64" width="128" height="128" fill="${SUN}"/>` : `<rect x="-64" y="-64" width="128" height="128" rx="28" fill="${SUN}"/>`) +
      `<g transform="scale(${scale})">${emblem({ id: 't', color: '#fff', stroke })}</g>`,
  )
// 3. the seal on white: ring, lettering in ink, the emblem in sun orange
const seal = svg(
  '-86 -86 172 172',
  `<rect x="-86" y="-86" width="172" height="172" fill="#fff"/>` +
    `<circle r="${SEAL_R}" fill="none" stroke="${SUN}" stroke-width="0.8"/>` +
    `<g fill="${INK}">${SEAL_TEXT.replace(/class="s-star"/g, `class="s-star" fill="${SUN}"`)}</g>` +
    emblem({ id: 's', color: SUN, stroke: 0.8 }),
)

;(async () => {
  fs.writeFileSync(path.join(ROOT, 'src/app/icon.svg'), favicon + '\n')
  console.log('src/app/icon.svg')
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
  })
  const p = await (await b.newContext({ viewport: { width: 600, height: 600 }, deviceScaleFactor: 1 })).newPage()
  const shot = async (markup, size, out, transparent) => {
    await p.setViewportSize({ width: size, height: size })
    await p.setContent(`<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${markup}`)
    await p.screenshot({ path: path.resolve(ROOT, out), omitBackground: !!transparent, clip: { x: 0, y: 0, width: size, height: size } })
    console.log(out)
  }
  await shot(tile(true, 0.84, 1.3), 180, 'src/app/apple-icon.png')
  await shot(tile(false, 0.92, 1.25), 192, 'public/icon-192.png', true)
  await shot(tile(false, 0.92, 1.05), 512, 'public/icon-512.png', true)
  await shot(tile(true, 0.74, 1.1), 512, 'public/icon-mask-512.png')
  await shot(seal, 600, 'public/logo.png')
  // previews of the tab icon at the sizes browsers use, to check it still reads
  if (process.env.PREVIEW) {
    for (const s of [16, 32, 48, 64]) await shot(favicon, s, `${process.env.PREVIEW}/favicon-${s}.png`, true)
  }
  await b.close()
})()
