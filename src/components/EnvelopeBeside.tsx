'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { HOME_THINGS } from '@/lib/homeThings'

import { BOTH, EnvelopeParts, flap, IN, LineDoor, move, postmark, press, wait } from './EnvelopeParts'
import { useName } from './NamePlate'

export type Stage = 'shut' | 'open' | 'sent'

// how far the shut envelope lies above its place when open, and how far the letter goes down to be inside
const UP = 'translateY(-32%)'
const IN_IT = { transform: 'translateY(36%)' }
const HERE = { transform: 'none' }

/** The envelope that lies beside the form at the foot of a page. It opens when someone starts to write, and their name
 *  appears on the letter as they type it. Once the server has said yes it takes the letter in, closes, turns over and is
 *  postmarked. A picture of what the form says in words, so it is kept from screen readers. */
export function EnvelopeBeside({ stage, home, who, onTouch, onSeen }: { stage: Stage; home: string; who: string; onTouch: () => void; onSeen: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const go = useRef<(next: Stage) => void>(() => {})
  const seen = useRef(onSeen)
  // the lining is a large picture: it is fetched when the envelope comes into view, not with the page
  const [lined, setLined] = useState(false)
  const typed = useName()
  const name = stage === 'sent' ? who : typed

  useEffect(() => {
    const $ = (q: string) => root.current!.querySelector<HTMLElement>(q)!
    const env = $('.ev-env')
    const letter = $('.eb-let')
    const seal = $('.ev-seal')
    const fin = $('.ev-fin')
    const fout = $('.ev-fout')
    const front = $('.ev-front')
    const mark = $('.ev-pm')
    let at: Stage = 'shut'
    let last: Promise<unknown> = Promise.resolve()

    const turn = async (over: boolean) => {
      await move(env, { transform: `${UP} rotateY(0)` }, { transform: `${UP} rotateY(${over ? 90 : -90}deg)` }, 240, IN)
      front.hidden = !over
      if (over) mark.style.opacity = '0'
      await move(env, { transform: `${UP} rotateY(${over ? -90 : 90}deg)` }, { transform: `${UP} rotateY(0)` }, 520)
    }
    const open = async () => {
      if (at === 'sent') await turn(false)
      await move(seal, { transform: 'none', opacity: 1 }, { transform: 'translateY(-34px) rotate(9deg) scale(1.12)', opacity: 0 }, 240, IN)
      flap(fin, fout, true, 320)
      await wait(330)
      move(env, { transform: UP }, HERE, 760, BOTH)
      await move(letter, IN_IT, HERE, 760, BOTH)
    }
    const send = async () => {
      if (at === 'open') {
        await wait(300)
        move(env, HERE, { transform: UP }, 640, BOTH)
        await move(letter, HERE, IN_IT, 640, BOTH)
        await flap(fin, fout, false, 300)
        await press(seal)
        await wait(140)
      }
      await turn(true)
      await postmark(env, mark)
    }
    // one movement after the other, however fast someone writes and sends
    go.current = (next) => {
      last = last.then(async () => {
        if (next === at || next === 'shut') return
        await (next === 'open' ? open() : send())
        at = next
      })
    }

    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return
      io.disconnect()
      setLined(true)
      seen.current()
    }, { threshold: 0.6 })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])

  useEffect(() => go.current(stage), [stage])

  return (
    <div className={`eb${lined ? ' lined' : ''}`} ref={root} data-ground={HOME_THINGS[home]?.ground ?? 'orange'} aria-hidden="true" onClick={onTouch}>
      <div className="ev-env">
        <EnvelopeParts home={home} load="lazy" who={who}>
          <div className="eb-let">
            <LineDoor className="eb-door" />
            <span className={`eb-np${name ? ' on' : ''}`} style={{ '--n': Math.max(name.length, 10) } as CSSProperties}>
              {name}
            </span>
          </div>
        </EnvelopeParts>
      </div>
    </div>
  )
}
