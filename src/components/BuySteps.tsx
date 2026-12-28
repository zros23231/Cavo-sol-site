'use client'
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'

import { FrontDoor, HOUSE_DOOR } from './FrontDoor'
import { NamePlate } from './NamePlate'
import { Icon, type IconName } from './icons'

type Step = { mark: string; title: string; text: string; icon: string }

/** Months the balance is paid over: as many tiles are laid in front of the door. */
const TILES = Array.from({ length: 18 }, (_, i) => i)
/** How long after the one before it each step is taken when the scene plays by itself, in ms. */
const PACE = [900, 1500, 1500, 1900, 1500]
/** From here on the five steps stand side by side with the door at the end of the row (steps.css). */
const WIDE = '(min-width: 901px)'

/** The five steps of buying and the front door they lead to. One knocks, the name goes on the plate, a tile is laid for
 *  every month, the keys hang in the door, and it opens. On a computer the steps are taken one after another when the row
 *  comes into view, and pointing at a step shows the door as it is then; on a phone the door stays beside the step being
 *  read. All of it hangs on one number, --st, in steps.css: without script, or with reduced motion, it is 5 and the door
 *  stands open. */
export function BuySteps({ steps }: { steps: Step[] }) {
  const [at, setAt] = useState<number | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const stop = useCallback(() => {
    for (const x of timers.current) clearTimeout(x)
    timers.current = []
  }, [])

  useEffect(() => {
    if (document.documentElement.classList.contains('rm')) return
    const mq = matchMedia(WIDE)
    let io: IntersectionObserver | undefined
    const start = () => {
      stop()
      io?.disconnect()
      const items = [...list.current!.children]
      if (mq.matches) {
        setAt(0)
        io = new IntersectionObserver(
          ([e], me) => {
            if (!e.isIntersecting) return
            me.disconnect()
            let ms = 0
            timers.current = PACE.map((p, i) => setTimeout(() => setAt(i + 1), (ms += p)))
          },
          { threshold: 0.5 },
        )
        io.observe(list.current!)
      } else {
        // the step being read is the last one whose first line has come up past the middle of the screen
        const read = () => setAt(items.filter((x) => x.getBoundingClientRect().top < innerHeight * 0.62).length)
        io = new IntersectionObserver(read, { rootMargin: '0px 0px -38% 0px', threshold: [0, 0.01] })
        for (const x of items) io.observe(x)
        read()
      }
    }
    // on the first page of a visit the opening plays over the steps: they wait until it is gone
    if (document.getElementById('loader')) document.addEventListener('cs:page', start, { once: true })
    else start()
    mq.addEventListener('change', start)
    return () => {
      stop()
      io?.disconnect()
      document.removeEventListener('cs:page', start)
      mq.removeEventListener('change', start)
    }
  }, [stop])

  const point = (i: number) => (e: React.PointerEvent) => {
    if (at === null || e.pointerType !== 'mouse' || !matchMedia(WIDE).matches) return
    stop()
    setAt(i)
  }

  return (
    <div className="steps" ref={root} data-at={at ?? undefined} style={at === null ? undefined : ({ '--st': at } as CSSProperties)}>
      <div className="bd">
        <div className="bd-in">
          <i className="bd-rail" aria-hidden="true" />
          <span className="bd-lay" aria-hidden="true">
            <i className="mosaic" />
          </span>
          <span className="bd-tiles" aria-hidden="true">
            {TILES.map((i) => (
              <i key={i} style={{ '--i': i } as CSSProperties} />
            ))}
          </span>
          <span className="bd-foot mosaic" aria-hidden="true" />
          <span className="bd-door" aria-hidden="true">
            <FrontDoor door={HOUSE_DOOR} leaves hung={<img className="bd-keys" src="/media/things/keys.webp" alt="" width={255} height={220} draggable={false} />}>
              <span className="bd-pat" />
            </FrontDoor>
          </span>
          <NamePlate className="bd-np" />
          <img className="bd-pot" src="/media/things/geranium.webp" alt="" width={300} height={480} draggable={false} />
          <i className="bd-dot" aria-hidden="true" />
        </div>
      </div>
      <ol ref={list} onPointerLeave={point(steps.length)}>
        {steps.map((x, i) => (
          <li key={x.title} onPointerEnter={point(i + 1)}>
            <Icon name={x.icon as IconName} className="si" />
            <b>{x.mark}</b>
            <h3>{x.title}</h3>
            <p className="soft">{x.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
