'use client'

// The island draws itself when it scrolls into view: the coastline first, then a
// route from home to each place, then the pins. Times sit in a numbered key beside
// the map; hovering a row (or a pin) lights its route. With reduced motion the map
// is simply there.
import { useEffect, useRef, useState } from 'react'

import { CY_PATH, CY_VIEW, cyXY as toXY } from '@/lib/cyprus'
import { Icon, iconFor } from './icons'
import { t } from '@/lib/i18n'

export type MapStop = { place: string; time: string; lon: number; lat: number; inland?: boolean; side?: 'l' | 'r' | 't' | 'b' }
export type MapHome = { label: string; sub?: string; lon: number; lat: number }

const PAD = 40
const W = CY_VIEW.w + PAD * 2
const H = CY_VIEW.h + PAD * 2 + 30
const pct = (x: number, y: number) => ({ left: `${((x + PAD) / W) * 100}%`, top: `${((y + PAD) / H) * 100}%` })
// 1° of longitude at 35°N is about 91.2 km; the map draws 1° of longitude as 409.6 units
const KM = 409.6 / 91.2
const grid = { lon: [33, 34], lat: [35] }
const cyXY = (lon: number, lat: number) => {
  const p = toXY(lon, lat)
  return [p.x, p.y] as const
}

export function CoastMap({ home, stops, title, note }: { home: MapHome; stops: MapStop[]; title?: string; note?: string }) {
  const ref = useRef<HTMLElement>(null)
  const [seen, setSeen] = useState(false)
  const [act, setAct] = useState<number | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const [hx, hy] = cyXY(home.lon, home.lat)
  const pts = stops.map((s) => {
    const [x, y] = cyXY(s.lon, s.lat)
    // a gentle bow, always to the same hand, so the routes read as a fan from home
    const dx = x - hx
    const dy = y - hy
    const k = 0.16
    const c = [(hx + x) / 2 + dy * k, (hy + y) / 2 - dx * k]
    return { ...s, x, y, d: `M${hx.toFixed(1)} ${hy.toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`, side: s.side ?? (x < hx ? 'l' : 'r') }
  })
  const bar = Math.round(20 * KM)
  // the scale stands under the name of the lowest place, also where that name is set large (Greek, small laptop)
  const barY = CY_VIEW.h + 54

  return (
    <figure ref={ref} className={`cm${seen ? ' in' : ''}${act !== null ? ' has-act' : ''}`}>
      <div className="cm-map">
        <svg viewBox={`${-PAD} ${-PAD} ${W} ${H}`} aria-hidden="true" focusable="false">
          {grid.lon.map((l) => {
            const [x] = cyXY(l, 35)
            return <line key={l} className="cm-grid" x1={x} x2={x} y1={-PAD} y2={H - PAD} />
          })}
          {grid.lat.map((l) => {
            const [, y] = cyXY(33, l)
            return <line key={l} className="cm-grid" x1={-PAD} x2={W - PAD} y1={y} y2={y} />
          })}
          <path className="cm-land" d={CY_PATH} />
          <path className="cm-coast" d={CY_PATH} pathLength={1} />
          {pts.map((p, i) => (
            <path key={p.place} className={`cm-route${act === i ? ' act' : ''}`} d={p.d} pathLength={1} style={{ transitionDelay: `${1.1 + i * 0.16}s` }} />
          ))}
          <g className="cm-scale" transform={`translate(0 ${barY})`}>
            <line x1={0} x2={bar} y1={0} y2={0} />
            <line x1={0} x2={0} y1={-6} y2={6} />
            <line x1={bar} x2={bar} y1={-6} y2={6} />
          </g>
        </svg>
        {grid.lon.map((l) => (
          <span key={l} className="cm-gl" aria-hidden="true" style={{ left: pct(cyXY(l, 35)[0], 0).left, top: '0%' }}>
            {l}°E
          </span>
        ))}
        {grid.lat.map((l) => (
          <span key={l} className="cm-gl lat" aria-hidden="true" style={{ top: pct(0, cyXY(33, l)[1]).top, left: '0%' }}>
            {l}°N
          </span>
        ))}
        <span className="cm-north" aria-hidden="true">
          <i />N
        </span>
        <span className="cm-sea" aria-hidden="true" style={pct(780, 560)}>{t('Mediterranean Sea')}</span>
        <span className="cm-km" aria-hidden="true" style={pct(bar + 14, barY)}>{t('20 km')}</span>
        {pts.map((p, i) => (
          <span
            key={p.place}
            className={`cm-pin s-${p.side}${p.inland ? ' inl' : ''}${act === i ? ' act' : ''}`}
            style={{ ...pct(p.x, p.y), transitionDelay: `${1.5 + i * 0.16}s` }}
            onPointerEnter={() => setAct(i)}
            onPointerLeave={() => setAct(null)}
            aria-hidden="true"
          >
            <i>{i + 1}</i>
            <span className="cm-l">
              <span className="cap">{p.place}</span>
              <b>{p.time}</b>
            </span>
          </span>
        ))}
        <span className="cm-home" style={pct(hx, hy)} aria-hidden="true">
          <i />
          <span className="cm-l">
            <b>{home.label}</b>
            {home.sub ? <small>{home.sub}</small> : null}
          </span>
        </span>
      </div>
      <figcaption className="cm-key">
        {title ? <p className="cm-t">{title}</p> : null}
        <ol>
          {pts.map((p, i) => (
            <li key={p.place} className={act === i ? 'act' : ''} onPointerEnter={() => setAct(i)} onPointerLeave={() => setAct(null)}>
              <span className="cm-n" aria-hidden="true">
                {i + 1}
              </span>
              <span className="cap">
                <Icon name={iconFor(p.place)} />
                {p.place}
              </span>
              <b>{p.time}</b>
            </li>
          ))}
        </ol>
        {note ? <p className="cm-note">{note}</p> : null}
      </figcaption>
    </figure>
  )
}
