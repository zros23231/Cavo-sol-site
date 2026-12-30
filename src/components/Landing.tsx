'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import type { Home } from '@/lib/content'
import { COMMA, t, u } from '@/lib/i18n'

import { DoorWay } from './FrontDoor'
import { NamePlate, useName } from './NamePlate'
import { Ar } from './icons'

export type LandingHome = Pick<Home, 'id' | 'code' | 'floor' | 'door' | 'status'> & {
  floorName: string
  /** What stands on the bell in place of a name once the home is no longer free. */
  taken?: string
  sub: string
  /** Its place on the landing as one comes up the stairs, from the left. */
  place: number
}

/** The entrance of the building: a panel with one bell for every home, and the landing with its two front doors. The panel
 *  hangs at the street door, so its bells stand as the homes do seen from the street; the landing is seen from the stairs.
 *  Ringing a bell goes to that floor and opens the door; whoever lives there comes out. A visitor can put a name
 *  beside the bell, which is the same name as on the plate of the home's page and on the letter. */
export function Landing({ homes, name, title, text }: { homes: LandingHome[]; name: string; title: ReactNode; text: string }) {
  const floors = [...new Set(homes.map((h) => h.floor))].sort((a, b) => b - a)
  // the second floor opens the scene: a chair on one side, the flamingo on the other
  const first = homes.find((h) => h.floor === floors[floors.length - 2] && h.status === 'available') ?? homes[0]
  const [floor, setFloor] = useState(first.floor)
  const [cur, setCur] = useState('')
  const [rung, setRung] = useState(0)
  const visitor = useName()
  const scene = useRef<HTMLDivElement>(null)
  const touched = useRef(false)

  const ring = useCallback((h: LandingHome) => {
    touched.current = true
    setFloor(h.floor)
    setCur(h.code)
    setRung((n) => n + 1)
  }, [])

  // the first bell rings by itself when the landing comes into view, so everyone sees what the bells do
  useEffect(() => {
    let wait: ReturnType<typeof setTimeout>
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        wait = setTimeout(() => !touched.current && ring(first), 700)
      },
      { threshold: 0.6 },
    )
    io.observe(scene.current!)
    return () => {
      io.disconnect()
      clearTimeout(wait)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // the line under the doors holds the words of the first home from the start, unseen, so that nothing below it moves when
  // the first bell rings: the scenes further down are held at places measured before that
  const shown = homes.find((h) => h.code === cur) ?? first
  return (
    <section className="lan g" data-bg="light" aria-labelledby="lan-h">
      <h2 className="bigt bigt-s" id="lan-h">
        {title}
      </h2>
      <div className="lan-a">
        <p className="soft">{text}</p>
        <div className="bells" role="group" aria-label={t('The bells of {name}', { name })}>
          {floors.map((f) => (
            <div className="bells-r" key={f} data-on={f === floor ? '' : undefined}>
              <span className="bells-f" aria-hidden="true">
                {f}
              </span>
              {homes
                .filter((h) => h.floor === f)
                .map((h) => (
                  <button type="button" key={h.code} data-st={h.status} aria-pressed={h.code === cur} aria-label={t('Ring the bell of No. {code}', { code: h.code })} onClick={() => ring(h)}>
                    <b>{h.code}</b>
                    <span className="bells-n">{h.taken ?? (h.code === cur ? visitor : '')}</span>
                    <i key={h.code === cur ? rung : 0} className={h.code === cur ? 'rung' : undefined} />
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>
      <div className="lan-b" ref={scene}>
        {floors.map((f) => (
          <div className="lan-f" key={f} data-on={f === floor ? '' : undefined} data-from={f > floor ? 'up' : 'down'} aria-hidden="true">
            <span className="lan-no">{f}</span>
            {homes
              .filter((h) => h.floor === f)
              .sort((a, b) => a.place - b.place)
              .map((h) => (
                <a
                  key={h.code}
                  className="lan-d"
                  href={u(`/residences/${h.id}/`)}
                  tabIndex={-1}
                  data-open={h.code === cur ? '' : undefined}
                  onClick={(e) => {
                    // a shut door is rung first; an open one is walked through
                    if (h.code === cur) return
                    e.preventDefault()
                    ring(h)
                  }}
                >
                  <DoorWay code={h.code} door={h.door} phone={29} sizes="(max-width: 900px) 27vw, 17vw" />
                  <span className="lan-p">{h.code}</span>
                </a>
              ))}
          </div>
        ))}
      </div>
      <span className="mosaic lan-floor" aria-hidden="true" />
      <div className="lan-c" data-on={cur ? '' : undefined}>
        <p aria-live="polite">
          <b>{t('No. {code}', { code: shown.code })}</b>
          {/* one text, not three: where the browser translates the page, only a whole text is changed again by the next bell */}
          <span className="soft">{`${shown.floorName}${COMMA}${shown.sub}`}</span>
        </p>
        {shown.taken ? null : <NamePlate />}
        <a className="lnk" href={u(`/residences/${shown.id}/`)}>
          <span className="lt">{t('See this home')}</span> <Ar />
        </a>
      </div>
    </section>
  )
}
