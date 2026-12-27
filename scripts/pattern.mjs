// Draws the footer's pattern tile (public/media/pattern/whisper.svg) from the brand's measures:
// one turn is 100 units, the frame is four wide with a band of one, and the tile is a seamless 4 by 4 repeat
// whose rows read C, door, vase, sun (the door turned three ways and the emblem spell CAVO), each row moved on by one.
// Inside every band runs ONE line that stops short of the foot and ends in a dot. No words: it is a CSS background.
// Run: node scripts/pattern.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const brand = readFileSync(new URL('../src/components/brand.ts', import.meta.url), 'utf8')
const emblem = JSON.parse(brand.match(/export const EMBLEM = (".*")/)[1])
// the emblem's own lines, without the classes and clip ids the site's animated copy needs
const lines = [...emblem.matchAll(/<path class="e-(ray|wave|sun)" d="([^"]+)"/g)].map((m) => m[2])

// the pale volume: white bands on the footer's shell ground, the line and the emblem in sun orange
const BAND = '#fff'
const LINE = '#EF7F3E'
const turn = (x, y, rot) =>
  `<g transform="translate(${x} ${y}) rotate(${rot} 50 50)"><path d="M0 100V50A50 50 0 0 1 100 50V100H75V50A25 25 0 0 0 25 50V100Z" fill="${BAND}"/>` +
  `<path d="M12.5 89.5V50A37.5 37.5 0 0 1 87.5 50V89.5" fill="none" stroke="${LINE}" stroke-opacity=".2" stroke-width="1.1"/>` +
  `<circle cx="12.5" cy="89.5" r="2.42" fill="${LINE}" fill-opacity=".34"/><circle cx="87.5" cy="89.5" r="2.42" fill="${LINE}" fill-opacity=".34"/></g>`
const sun = (x, y) =>
  `<circle cx="${x + 50}" cy="${y + 50}" r="50" fill="${BAND}"/><use href="#em" x="${x + 3.5}" y="${y + 3.5}" width="93" height="93"/>`

let cells = ''
for (let j = 0; j < 4; j++)
  for (let i = 0; i < 4; i++) {
    const k = (i + j) % 4 // 0 C, 1 door, 2 vase, 3 sun
    cells += k === 3 ? sun(i * 100, j * 100) : turn(i * 100, j * 100, [270, 0, 180][k])
  }

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><symbol id="em" viewBox="-52 -52 104 104">` +
  `<clipPath id="ec"><circle r="49.6"/></clipPath><g fill="none" stroke="${LINE}" stroke-opacity=".26" stroke-width=".8" stroke-linecap="round"><circle r="50"/><g clip-path="url(#ec)">${lines.map((d) => `<path d="${d}"/>`).join('')}</g></g></symbol>${cells}</svg>\n`
writeFileSync(new URL('../public/media/pattern/whisper.svg', import.meta.url), svg)
console.log('whisper.svg', svg.length, 'bytes')
