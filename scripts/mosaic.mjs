// Draws the mosaic floor that front doors stand on (public/media/pattern/mosaic.svg): four- to six-sided chips in the
// brand's colours, loose on a sand ground, the same on every run (a small fixed generator). The tile repeats sideways
// without a seam: a chip that crosses the right edge comes in again on the left. Run: node scripts/mosaic.mjs
import { writeFileSync } from 'node:fs'

const W = 640
const H = 64
let s = 20261228
const rnd = () => ((s = (s * 48271) % 2147483647) - 1) / 2147483646
const TONES = ['#EF7F3E', '#29452F', '#EFA3C4', '#F4C552', '#5F8F4E', '#FFFFFF', '#1F1A17', '#EF7F3E', '#29452F', '#CDBBA3']

const placed = []
const free = (x, y, r) =>
  placed.every((p) => {
    const dx = Math.min(Math.abs(p.x - x), W - Math.abs(p.x - x))
    return Math.hypot(dx, p.y - y) > p.r + r + 2.4
  })
let tries = 0
while (placed.length < 150 && tries++ < 9000) {
  const r = 1.6 + rnd() ** 2 * 5.2
  const x = rnd() * W
  const y = -2 + rnd() * (H + 4)
  if (free(x, y, r)) placed.push({ x, y, r })
}

const chip = ({ x, y, r }) => {
  const n = 4 + Math.floor(rnd() * 3)
  const a = rnd() * Math.PI
  return Array.from({ length: n }, (_, k) => {
    const t = a + (k / n) * 2 * Math.PI + (rnd() - 0.5) * 0.6
    const d = r * (0.78 + rnd() * 0.34)
    return [x + Math.cos(t) * d, y + Math.sin(t) * d]
  })
}
const at = (pts, dx) => pts.map(([x, y]) => `${+(x + dx).toFixed(1)},${+y.toFixed(1)}`).join(' ')
const byTone = new Map()
placed.forEach((p, i) => {
  const pts = chip(p)
  const tone = TONES[i % TONES.length]
  const out = byTone.get(tone) ?? []
  out.push(at(pts, 0))
  if (p.x + p.r > W) out.push(at(pts, -W))
  if (p.x - p.r < 0) out.push(at(pts, W))
  byTone.set(tone, out)
})

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path fill="#EFE5D8" d="M0 0H${W}V${H}H0z"/>` +
  [...byTone].map(([tone, list]) => `<g fill="${tone}">${list.map((p) => `<polygon points="${p}"/>`).join('')}</g>`).join('') +
  `</svg>\n`
writeFileSync(new URL('../public/media/pattern/mosaic.svg', import.meta.url), svg)
console.log('mosaic.svg', placed.length, 'chips', svg.length, 'bytes')
