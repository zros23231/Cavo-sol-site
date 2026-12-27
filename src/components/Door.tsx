// A Cavo Sol front door, drawn in hairlines: the arch with its inner line and a dot at each foot, the sun as the
// fanlight, two leaves that open when the pointer comes near, a number plate, a step and a strip of terrazzo.
// Decoration only: every use hides it from screen readers.

/** Terrazzo chips for the pavement, the same on every build (a small fixed generator, no Math.random). */
const chips = (() => {
  let s = 7
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
  const tones = ['c1', 'c2', 'c3', 'c4']
  return Array.from({ length: 46 }, (_, i) => {
    const x = 6 + rnd() * 288,
      y = 287 + rnd() * 20,
      r = 1.6 + rnd() * 2.8,
      a = rnd() * Math.PI
    const pts = [0, 1, 2, 3].map((k) => {
      const t = a + (k * Math.PI) / 2 + (rnd() - 0.5) * 0.7,
        d = r * (0.7 + rnd() * 0.5)
      return `${(x + Math.cos(t) * d).toFixed(1)},${(y + Math.sin(t) * d).toFixed(1)}`
    })
    return { pts: pts.join(' '), tone: tones[i % tones.length] }
  })
})()

/** The rays of the fanlight, fanned around the middle of the transom. */
const rays = Array.from({ length: 9 }, (_, i) => {
  const t = Math.PI - (Math.PI * (i + 1)) / 10
  return { x1: 110 + Math.cos(t) * 22, y1: 110 - Math.sin(t) * 22, x2: 110 + Math.cos(t) * 62, y2: 110 - Math.sin(t) * 62 }
})

export function Door({ number, className = '' }: { number?: string; className?: string }) {
  return (
    <svg className={`door-d ${className}`} viewBox="0 0 300 312" aria-hidden="true" focusable="false">
      {/* what the open door shows: the sun on its way up */}
      <g className="dd-in">
        <circle cx="110" cy="232" r="30" />
      </g>
      <g className="dd-leaf dd-l">
        <rect x="40" y="110" width="70" height="160" />
        <rect className="dd-p" x="51" y="124" width="48" height="58" />
        <rect className="dd-p" x="51" y="196" width="48" height="60" />
        <circle className="dd-k" cx="103" cy="190" r="2.6" />
      </g>
      <g className="dd-leaf dd-r">
        <rect x="110" y="110" width="70" height="160" />
        <rect className="dd-p" x="121" y="124" width="48" height="58" />
        <rect className="dd-p" x="121" y="196" width="48" height="60" />
        <circle className="dd-k" cx="117" cy="190" r="2.6" />
      </g>
      {/* the fanlight is the emblem's sun */}
      <g className="dd-fan">
        <path d="M40 110A70 70 0 0 1 180 110Z" />
        <path className="dd-s" d="M92 110A18 18 0 0 1 128 110" />
        {rays.map((r, i) => (
          <line key={i} className="dd-s" x1={r.x1.toFixed(1)} y1={r.y1.toFixed(1)} x2={r.x2.toFixed(1)} y2={r.y2.toFixed(1)} />
        ))}
      </g>
      <path className="dd-o" d="M14 270V110A96 96 0 0 1 206 110V270" />
      <path className="dd-i" d="M27 270V110A83 83 0 0 1 193 110V270" />
      <circle className="dd-k" cx="27" cy="270" r="3" />
      <circle className="dd-k" cx="193" cy="270" r="3" />
      {number && (
        <g className="dd-plate">
          <rect x="222" y="150" width="70" height="34" rx="17" />
          <text x="257" y="174.5" textAnchor="middle">{number}</text>
        </g>
      )}
      <path className="dd-o" d="M0 270H220M-8 282H300" />
      {chips.map((c, i) => (
        <polygon key={i} className={`dd-${c.tone}`} points={c.pts} />
      ))}
    </svg>
  )
}
