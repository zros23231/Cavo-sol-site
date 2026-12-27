// A Cavo Sol front door, drawn to the brand's measures: the frame is four units wide (band one, opening two) under
// a true half circle, with ONE line inside the band that ends in a dot at each foot. The fanlight has five spokes
// and a half hub, the leaves are flat orange and open when the pointer comes near, the knob is a dot.
// 'half' is the stable door: the lower leaf shut, the top left open. Decoration only: hidden from screen readers.

/** Mosaic chips for the pavement, the same on every build (a small fixed generator, no Math.random). */
const chips = (() => {
  let s = 7
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
  const tones = ['c1', 'c2', 'c3', 'c1', 'c3']
  return Array.from({ length: 30 }, (_, i) => {
    const x = 3 + rnd() * 144,
      y = 190.5 + rnd() * 9,
      r = 1 + rnd() * 1.7,
      a = rnd() * Math.PI
    const pts = [0, 1, 2, 3].map((k) => {
      const t = a + (k * Math.PI) / 2 + (rnd() - 0.5) * 0.7,
        d = r * (0.7 + rnd() * 0.5)
      return `${(x + Math.cos(t) * d).toFixed(1)},${(y + Math.sin(t) * d).toFixed(1)}`
    })
    return { pts: pts.join(' '), tone: tones[i % tones.length] }
  })
})()

/** Five spokes at 30, 60, 90, 120 and 150 degrees, from the middle of the transom to the opening's arch. */
const spokes = [30, 60, 90, 120, 150].map((d) => {
  const t = (d * Math.PI) / 180
  return `M75 60L${(75 + Math.cos(t) * 25).toFixed(2)} ${(60 - Math.sin(t) * 25).toFixed(2)}`
})

export function Door({ number, half = false, className = '' }: { number?: string; half?: boolean; className?: string }) {
  return (
    <svg className={`door-d ${half ? 'door-h' : ''} ${className}`} viewBox="0 0 180 202" aria-hidden="true" focusable="false">
      <rect className="dd-s1" x="12.5" y="170" width="125" height="7.5" />
      <rect className="dd-s2" x="0" y="177.5" width="150" height="7.5" />
      <path className="dd-f" d="M25 170V60A50 50 0 0 1 125 60V170H100V60A25 25 0 0 0 50 60V170Z" />
      <path className="dd-i" d="M37.5 159.5V60A37.5 37.5 0 0 1 112.5 60V159.5" />
      <circle className="dd-k" cx="37.5" cy="159.5" r="2.64" />
      <circle className="dd-k" cx="112.5" cy="159.5" r="2.64" />
      <path className="dd-w" d="M50 170V60A25 25 0 0 1 100 60V170Z" />
      {/* what the open door shows: the sun on its way up */}
      <circle className="dd-in" cx="75" cy={half ? 124 : 150} r="13" />
      {half ? (
        <g className="dd-leaf dd-b">
          <rect className="dd-o" x="50" y="106" width="50" height="64" />
          <rect className="dd-e" x="50" y="105.3" width="50" height="1.44" />
          <rect className="dd-p" x="60" y="119" width="30" height="38" />
          <circle className="dd-n" cx="93.5" cy="138" r="2.04" />
        </g>
      ) : (
        <>
          <g className="dd-leaf dd-l">
            <rect className="dd-o" x="50" y="60" width="25" height="110" />
            <rect className="dd-e" x="74.4" y="60" width="0.6" height="110" />
            <rect className="dd-p" x="55" y="71" width="15" height="41.8" />
            <rect className="dd-p" x="55" y="121.6" width="15" height="37.4" />
            <circle className="dd-n" cx="71.16" cy="115" r="2.04" />
          </g>
          <g className="dd-leaf dd-r">
            <rect className="dd-o" x="75" y="60" width="25" height="110" />
            <rect className="dd-e" x="75" y="60" width="0.6" height="110" />
            <rect className="dd-p" x="80" y="71" width="15" height="41.8" />
            <rect className="dd-p" x="80" y="121.6" width="15" height="37.4" />
            <circle className="dd-n" cx="78.84" cy="115" r="2.04" />
          </g>
          <path className="dd-w" d="M50 60A25 25 0 0 1 100 60Z" />
          {spokes.map((d) => (
            <path key={d} className="dd-sp" d={d} />
          ))}
          <path className="dd-e" d="M66 60A9 9 0 0 1 84 60Z" />
          <rect className="dd-e" x="50" y="59.4" width="50" height="1.2" />
        </>
      )}
      {number && (
        <g className="dd-plate">
          <rect x="133.75" y="74" width="42.5" height="22.5" rx="11.25" />
          <text x="155" y="90.4" textAnchor="middle">{number}</text>
        </g>
      )}
      {chips.map((c, i) => (
        <polygon key={i} className={`dd-${c.tone}`} points={c.pts} />
      ))}
    </svg>
  )
}
