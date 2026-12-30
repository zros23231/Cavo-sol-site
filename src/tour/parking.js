// The parking under the building as one quiet drawing: the space of one home in the colours of its front door, the way in
// or the way out, and the turning circles a car needs. drawParking(d, no, way, words) returns an SVG string; `d` is
// content/parking.json (scripts/parking.py), `way` is 'in' or 'out'. Coming in is a row of dots, going out a row of
// dashes that backs out first. A circle of the architect's plan is a full line, one that repeats its radii a dashed one.
const K = 10 // drawing units a metre

export function drawParking(d, no, way, words) {
  const [x0, y0, x1, y1] = d.box
  const n = (v) => +v.toFixed(1)
  const X = (x) => n((x - x0) * K)
  const Y = (y) => n((y1 - y) * K)
  const pts = (a) => a.map(([x, y]) => X(x) + ' ' + Y(y)).join('L')
  const shape = (c, a) => '<path class="' + c + '" d="M' + pts(a) + 'Z"/>'
  const line = (c, a) => '<path class="' + c + '" d="M' + pts(a) + '"/>'
  const rect = (c, r, rx) => '<rect class="' + c + '" x="' + X(r[0]) + '" y="' + Y(r[3]) + '" width="' + n((r[2] - r[0]) * K) + '" height="' + n((r[3] - r[1]) * K) + '"' + (rx ? ' rx="' + rx + '"' : '') + '/>'
  const dot = (c, p, r) => '<circle class="' + c + '" cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="' + r + '"/>'
  const text = (c, p, t) => '<text class="' + c + '" x="' + X(p[0]) + '" y="' + Y(p[1]) + '">' + t + '</text>'
  // an arrowhead whose tip stands `len` metres along a line
  const arrow = (a, len) => {
    let i = 1
    let l = 0
    for (; i < a.length; i++) {
      l = Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1])
      if (len <= l || i === a.length - 1) break
      len -= l
    }
    const u = [(a[i][0] - a[i - 1][0]) / (l || 1), (a[i][1] - a[i - 1][1]) / (l || 1)]
    const p = [a[i - 1][0] + u[0] * Math.min(len, l), a[i - 1][1] + u[1] * Math.min(len, l)]
    const L = 0.62
    const w = 0.3
    return shape('g-arrow', [p, [p[0] - u[0] * L - u[1] * w, p[1] - u[1] * L + u[0] * w], [p[0] - u[0] * L + u[1] * w, p[1] - u[1] * L - u[0] * w]])
  }
  const length = (a) => a.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0), 0)

  const out = way === 'out'
  const h = d.homes[no]
  const end = h.drive[h.drive.length - 1]
  const W = X(x1)
  const H = Y(y0)
  let s = '<svg class="cs-gr" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + words.alt + '">'
  s += '<rect class="g-out" width="' + W + '" height="' + H + '"/>' + shape('g-pave', d.pavement) + shape('g-plot', d.plot) + shape('g-above', d.above)
  // in the wall at the road: a low box, and the bay for the bins, open to the street
  for (const v of d.road) {
    s += (v.poly ? shape('g-svc', v.poly) : '') + (v.line ? line('g-binbay', v.line) : '') + (v.bins || []).map((b) => shape('g-bin', b)).join('')
    if (v.name) s += text('g-t', v.at, words[v.name])
  }
  for (const b of d.spaces) {
    // the number stands at the closed end of the space, clear of the car; the home's own wears it as a number plate
    const on = b.no === no
    const r = b.rect
    const c = [(r[0] + r[2]) / 2 + (on ? (end[0] < (r[0] + r[2]) / 2 ? 0.75 : -0.75) : 0), (r[1] + r[3]) / 2]
    s += rect('g-bay' + (on ? ' on' : ''), r, 2)
    if (on) s += '<rect class="g-plate" x="' + n(X(c[0]) - 14) + '" y="' + n(Y(c[1]) - 7.6) + '" width="28" height="15.2" rx="7.6"/>'
    if (b.no) s += text('g-n' + (on ? ' on' : ''), [c[0], c[1] - 0.41], b.no)
  }
  // the room a turning car needs, between the outer and the inner turning circle
  const rings = h.rings[out ? 'out' : 'inn'].map((k) => d.turns[k])
  for (const t of rings) s += shape('g-sweep', t.out.concat(t.inn.slice().reverse()))
  for (const c of d.cols) s += rect('g-col', c)
  for (const c of d.core) s += shape('g-core', c)
  s += text('g-t', [d.stairs[0], d.stairs[1] - 0.26], words.stairs) + line('g-low', d.low)
  for (const w of d.walls) s += line('g-wall', w)
  // a gate is a gap in the wall, and the wall ends in a dot on each side of it
  for (const [a, b] of d.gates) s += dot('g-end', a, 1.7) + dot('g-end', b, 1.7)
  const first = rings.find((r) => r.plan)
  for (const t of rings) {
    const c = 'g-turn' + (t.plan ? '' : ' ours')
    s += line(c, t.out) + line(c, t.inn)
    if (t !== first) continue
    // the radii are written once, on the first circle that the plan itself draws: outside the outer line, inside the inner one
    const a = t.out[t.out.length >> 1]
    const b = t.inn[t.inn.length >> 1]
    const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1
    const u = [(a[0] - b[0]) / l, (a[1] - b[1]) / l]
    // a figure is about 1.4 m wide and 0.7 m high on the drawing: this far out it stands clear of its line on every side
    const off = 0.7 * Math.abs(u[0]) + 0.35 * Math.abs(u[1]) + 0.3
    s += text('g-r', [a[0] + u[0] * off, a[1] + u[1] * off], words.radii[0]) + text('g-r', [b[0] - u[0] * off, b[1] - u[1] * off], words.radii[1])
  }
  for (const c of h.cars[out ? 'out' : 'inn']) s += shape('g-pose', c.p) + line('g-pose', c.v)
  if (out) s += line('g-back', h.back) + line('g-leave', h.go) + arrow(h.go, length(h.go) - 1.5)
  else s += line('g-drive', h.drive) + arrow(h.drive, 3.3)
  return s + dot('g-car', end, 3.1) + '</svg>'
}
