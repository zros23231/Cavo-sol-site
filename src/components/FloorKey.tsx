/** Small elevation of the building: floors stacked over the parking, with one residence lit in sun. */
export function FloorKey({ floors, perFloor, floor, pos, label }: { floors: number; perFloor: number; floor: number; pos: number; label: string }) {
  const W = 200,
    fh = 22,
    gh = 26,
    top = 14,
    x0 = 30,
    w = W - x0 - 6
  const H = top + floors * fh + gh + 6
  const cw = w / perFloor
  return (
    <svg className="fkey" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {/* roof */}
      <line x1={x0 - 4} x2={x0 + w + 4} y1={top} y2={top} className="fk-roof" />
      <text x={x0 - 10} y={top + 3} className="fk-n" textAnchor="end">
        R
      </text>
      {Array.from({ length: floors }, (_, i) => {
        const f = floors - i
        const y = top + i * fh
        return (
          <g key={f}>
            <text x={x0 - 10} y={y + fh / 2 + 3.5} className={`fk-n${f === floor ? ' on' : ''}`} textAnchor="end">
              {f}
            </text>
            {Array.from({ length: perFloor }, (_, j) => (
              <rect key={j} x={x0 + j * cw + 1.5} y={y + 2.5} width={cw - 3} height={fh - 5} rx={1.5} className={f === floor && j === pos ? 'fk-on' : 'fk-u'} />
            ))}
          </g>
        )
      })}
      {/* ground floor on columns: covered parking */}
      <g>
        <text x={x0 - 10} y={top + floors * fh + gh / 2 + 3.5} className="fk-n" textAnchor="end">
          G
        </text>
        <line x1={x0} x2={x0 + w} y1={top + floors * fh} y2={top + floors * fh} className="fk-slab" />
        {Array.from({ length: perFloor * 2 + 1 }, (_, k) => {
          const x = x0 + 4 + (k * (w - 8)) / (perFloor * 2)
          return <line key={k} x1={x} x2={x} y1={top + floors * fh} y2={top + floors * fh + gh} className="fk-col" />
        })}
        <line x1={x0 - 14} x2={x0 + w + 6} y1={top + floors * fh + gh} y2={top + floors * fh + gh} className="fk-ground" />
      </g>
    </svg>
  )
}
