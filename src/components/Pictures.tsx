'use client'

// The pictures of a building or of a home in one row: all at one height, each in its own proportions. The row is swiped, pulled
// with the mouse, or moved with the arrow keys and the two buttons. A press opens a picture large (Viewer.tsx), with its small
// print and the way into the 3D tour.
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'

import { srcSet } from '@/lib/img'
import { DIR, t } from '@/lib/i18n'
import { Icon } from './icons'
import { Viewer, type Shot } from './Viewer'

export type Picture = Shot & {
  /** width and height of the file */
  size?: [number, number]
  /** the name under the picture in the row, where it says more than the title: that the picture is computer-generated */
  label?: string
  /** a second line under the name: what one sees outside is modelled, or made with AI */
  line?: string
}

export function Pictures({ items, label, children }: { items: Picture[]; label: string; /** stands beside the two buttons */ children?: ReactNode }) {
  const row = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [end, setEnd] = useState<'first' | 'last' | null>('first')
  const by = (d: number) => row.current?.scrollBy({ left: d * DIR * row.current.clientWidth * 0.7, behavior: 'smooth' })
  const where = () => {
    const r = row.current!
    const x = Math.abs(r.scrollLeft)
    setEnd(x < 8 ? 'first' : x > r.scrollWidth - r.clientWidth - 8 ? 'last' : null)
  }
  // the mouse takes the row and pulls it, as a finger does; let go, it comes to rest at the start of a picture or at the row's end
  const pull = useRef<{ x: number; from: number; on: boolean } | null>(null)
  const pulled = useRef(false)
  const take = (e: PointerEvent) => {
    pulled.current = false
    if (e.pointerType === 'mouse' && e.button === 0) pull.current = { x: e.clientX, from: row.current!.scrollLeft, on: false }
  }
  const move = (e: PointerEvent) => {
    const p = pull.current,
      r = row.current!
    if (!p) return
    if (!(e.buttons & 1)) pull.current = null // let go outside the row, before it moved
    else if (p.on || Math.abs(e.clientX - p.x) > 5) {
      if (!p.on) {
        p.on = pulled.current = true
        r.setPointerCapture(e.pointerId)
        r.dataset.pull = ''
      }
      r.scrollLeft = p.from + p.x - e.clientX
    }
  }
  const letGo = () => {
    const p = pull.current,
      r = row.current!
    pull.current = null
    if (!p?.on) return
    const box = r.getBoundingClientRect(),
      pad = parseFloat(getComputedStyle(r).scrollPaddingInlineStart) || 0,
      max = r.scrollWidth - r.clientWidth,
      now = r.scrollLeft
    const rests = [...r.querySelectorAll('figure')].map((f) => {
      const b = f.getBoundingClientRect()
      const at = now + (DIR > 0 ? b.left - box.left - pad : b.right - box.right + pad)
      return DIR > 0 ? Math.min(at, max) : Math.max(at, -max)
    })
    r.scrollTo({ left: rests.reduce((a, b) => (Math.abs(b - now) < Math.abs(a - now) ? b : a)), behavior: 'smooth' })
    setTimeout(() => pull.current ?? delete r.dataset.pull, 700) // until then the row must not snap by itself
  }
  return (
    <>
      <div
        className="pics"
        role="group"
        aria-label={label}
        ref={row}
        onScroll={where}
        onPointerDown={take}
        onPointerMove={move}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        // the end of a pull is no press on the picture under the pointer
        onClickCapture={(e) => {
          if (pulled.current && e.detail) e.stopPropagation()
        }}
        onDragStart={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
          e.preventDefault()
          by(e.key === 'ArrowRight' ? DIR : -DIR)
        }}
      >
        {items.map((p, i) => {
          const [w, h] = p.size ?? [4, 5]
          const set = srcSet(p.src)
          return (
            <figure key={p.src} style={{ '--r': w / h } as CSSProperties}>
              <button type="button" onClick={() => setOpen(i)} aria-haspopup="dialog" data-cur={t('Zoom')}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.src}
                  srcSet={set}
                  // the row's height (.pics in more.css) times the picture's proportions
                  sizes={set ? `(max-width: 575px) ${Math.round((230 * w) / h)}px, (max-width: 1400px) ${Math.round((40 * w) / h)}vw, ${Math.round((560 * w) / h)}px` : undefined}
                  width={w}
                  height={h}
                  alt={p.alt}
                  loading="lazy"
                  decoding="async"
                />
              </button>
              <figcaption>
                {p.label ?? p.title}
                {p.line ? <small>{p.line}</small> : null}
              </figcaption>
            </figure>
          )
        })}
      </div>
      <div className="pics-foot">
        {children}
        <div className="snav">
          <button type="button" onClick={() => by(-1)} aria-label={t('Previous pictures')} aria-disabled={end === 'first'}>
            <Icon name="arrow" className="flip" /> {t('Previous')}
          </button>
          <button type="button" onClick={() => by(1)} aria-label={t('Next pictures')} aria-disabled={end === 'last'}>
            {t('Next')} <Icon name="arrow" />
          </button>
        </div>
      </div>
      {open !== null ? <Viewer shots={items} start={open} onClose={() => setOpen(null)} /> : null}
    </>
  )
}
