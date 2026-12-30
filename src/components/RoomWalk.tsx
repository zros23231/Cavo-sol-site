'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { Point, Walk } from '@/lib/content'
import { t } from '@/lib/i18n'
import { Italic } from '@/lib/text'

const BOTH = 'cubic-bezier(.76,0,.24,1)'
// the plan drawings are 935 by 2030; the trail is drawn in the same numbers
const W = 935
const H = 2030

const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1]
/** From one room to another through the doors: back to where the two ways part, then on. */
function between(a: Point[], b: Point[]) {
  let k = 0
  while (k < a.length && k < b.length && same(a[k], b[k])) k++
  return [...a.slice(k ? k - 1 : 0).reverse(), ...b.slice(k)]
}

/** The rooms of a home the way the 3D tour shows them: numbered doors, a plate with the room's name, and the plan, on
 *  which the orange dot walks from room to room through the real openings. The names come from the table of rooms. */
export function RoomWalk({ rooms, walk }: { rooms: [string, number][]; walk: Walk }) {
  const box = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLSpanElement>(null)
  const line = useRef<SVGPolylineElement>(null)
  const [at, setAt] = useState(0)
  const now = useRef(-1)

  const go = useCallback(
    (to: number) => {
      if (to === now.current) return
      const way = now.current < 0 ? [...walk.enter, ...walk.rooms[to]] : between(walk.rooms[now.current], walk.rooms[to])
      now.current = to
      setAt(to)
      const d = dot.current!
      const l = line.current!
      ;[d, l].forEach((x) => x.getAnimations().forEach((a) => a.cancel()))
      const end = way[way.length - 1]
      const spot = ([x, y]: Point) => `${x * 100}cqw ${y * 100}cqh`
      d.style.translate = spot(end)
      l.setAttribute('points', way.map(([x, y]) => `${x * W},${y * H}`).join(' '))
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return box.current?.style.setProperty('--walk', '0ms')
      const steps = way.slice(1).map((p, i) => Math.hypot((p[0] - way[i][0]) * W, (p[1] - way[i][1]) * H))
      const all = steps.reduce((a, b) => a + b, 0) || 1
      let sum = 0
      const timing = { duration: Math.min(1700, 420 + all * 0.95), easing: BOTH }
      box.current?.style.setProperty('--walk', `${Math.round(timing.duration * 0.86)}ms`)
      d.animate(way.map((p, i) => ({ translate: spot(p), offset: i ? (sum += steps[i - 1]) / all : 0 })), timing)
      l.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], timing)
    },
    [walk],
  )

  // the first time the plan is seen, the dot comes in through the front door
  useEffect(() => {
    const el = box.current!
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        el.classList.add('rw-in')
        go(0)
      },
      { threshold: 0.45 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [go])

  const n = rooms.length
  const [name, size] = rooms[at]
  return (
    <>
      <div className="rw-plan" ref={box}>
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <polyline ref={line} pathLength="1" />
        </svg>
        <span className="rw-dot" ref={dot} aria-hidden="true" />
        {rooms.map(([r], i) => {
          const [x, y] = walk.rooms[i][walk.rooms[i].length - 1]
          return (
            <button
              key={r}
              type="button"
              className="rw-pin"
              tabIndex={-1}
              aria-hidden="true"
              data-on={i === at ? '' : undefined}
              style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
              onClick={() => go(i)}
            >
              {i + 1}
            </button>
          )
        })}
      </div>
      <div className="rw-plate">
        <div className="rw-t" aria-live="polite">
          <p className="rw-n" key={name}>
            <Italic text={t('The *{room}*', { room: name.toLowerCase(), Room: name })} />
          </p>
          <p className="cap">{t('about {size}', { size: t('{n} m²', { n: size }) })}</p>
        </div>
        <div className="rw-go">
          <button type="button" onClick={() => go((at - 1 + n) % n)} aria-label={t('Previous room')}>
            <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M8 1v8L2 5z" /></svg>
          </button>
          <button type="button" onClick={() => go((at + 1) % n)} aria-label={t('Next room')}>
            <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1v8l6-4z" /></svg>
          </button>
        </div>
        <ul className="rw-doors">
          {rooms.map(([r], i) => (
            <li key={r}>
              <button type="button" onClick={() => go(i)} aria-label={`${i + 1}. ${r}`} aria-current={i === at ? 'true' : undefined} title={r}>
                <span className="rw-d" aria-hidden="true">
                  <i />
                </span>
                <b aria-hidden="true">{i + 1}</b>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
