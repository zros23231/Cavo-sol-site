'use client'

// The full-screen picture viewer: a press zooms in and out, two fingers zoom as far as one likes, a drag or the wheel looks
// around, a swipe or the arrow keys lead to the next picture. It opens from a home's plans (Residences.tsx) and from a row of
// pictures (Pictures.tsx).
import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'

import { srcSet } from '@/lib/img'
import { DIR, t } from '@/lib/i18n'
import { onBack } from '@/lib/onBack'
import { opener, returnTo } from '@/lib/opener'
import { Ar, Icon } from './icons'

export type Shot = {
  src: string
  title: string
  alt: string
  /** small print that stays with the large picture */
  note?: string
  /** where this very place can be walked through in the 3D tour */
  tour?: string
}

/** Where a picture was pressed (a share of its width and height) and how wide it stands on the page. */
export type Spot = { x: number; y: number; w: number }

type Box = { left: number; top: number; width: number; height: number }

const share = (v: number) => Math.min(1, Math.max(0, v))

/** the picture itself inside its frame, which it need not fill (object-fit: contain) */
function inFrame(img: HTMLImageElement, b: Box): Box {
  const r = img.naturalWidth / img.naturalHeight || b.width / b.height
  const width = Math.min(b.width, b.height * r),
    height = width / r
  return { left: b.left + (b.width - width) / 2, top: b.top + (b.height - height) / 2, width, height }
}

/** The spot under the pointer; none for a press with the keyboard. */
export function spotOf(e: MouseEvent, img: HTMLImageElement | null): Spot | undefined {
  if (!e.detail || !img) return
  const b = inFrame(img, img.getBoundingClientRect())
  return { x: share((e.clientX - b.left) / b.width), y: share((e.clientY - b.top) / b.height), w: b.width }
}

// how the picture stands on the stage: z times as large, moved by x and y
type View = { z: number; x: number; y: number }
const WHOLE: View = { z: 1, x: 0, y: 0 }
const NEAR = 2.5
const MOST = 4

/** A picture larger than the stage moves until its edge is in sight; a smaller one stays in the middle. */
function within(stage: HTMLElement, v: View): View {
  const img = stage.querySelector('img')!
  const b = inFrame(img, { left: 0, top: 0, width: img.offsetWidth, height: img.offsetHeight })
  const stop = (at: number, size: number, room: number) => {
    const most = size * v.z > room ? (size * v.z - room) / 2 + 24 : 0
    return Math.min(most, Math.max(-most, at))
  }
  return { z: v.z, x: stop(v.x, b.width, stage.clientWidth), y: stop(v.y, b.height, stage.clientHeight) }
}

/** Zoomed to z, with what lies under (x, y) now under (tx, ty). */
function zoomed(stage: HTMLElement, v: View, z: number, x: number, y: number, tx = x, ty = y): View {
  const b = stage.getBoundingClientRect(),
    mx = b.left + b.width / 2,
    my = b.top + b.height / 2
  return within(stage, { z, x: tx - mx - ((x - mx - v.x) / v.z) * z, y: ty - my - ((y - my - v.y) / v.z) * z })
}

export function Viewer({ shots, start, at, onClose }: { shots: Shot[]; start: number; at?: Spot; onClose: () => void }) {
  const [i, setI] = useState(start)
  const [v, setV] = useState(WHOLE)
  // the hint under the picture speaks of a click on a desk and a tap on a phone
  const [press] = useState(() => (matchMedia('(pointer:fine)').matches ? 'click' : 'tap'))
  const box = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLElement | null>(null)
  const now = useRef(WHOLE)
  const n = shots.length
  const set = useCallback((to: View) => {
    now.current = to
    setV(to)
  }, [])
  const go = useCallback(
    (d: number) => {
      setI((k) => (k + d + n) % n)
      set(WHOLE)
    },
    [n, set],
  )
  useEffect(() => {
    back.current = opener()
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
    lenis?.stop()
    document.documentElement.classList.add('lb-open')
    box.current?.querySelector<HTMLElement>('.lb-x')?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(DIR)
      if (e.key === 'ArrowLeft') go(-DIR)
      const s = stage.current!,
        { z, x, y } = now.current
      if (!e.ctrlKey && !e.metaKey && ['+', '=', '-'].includes(e.key)) {
        const b = s.getBoundingClientRect(),
          to = e.key === '-' ? z / 1.5 : Math.min(MOST, z * 1.5)
        set(to < 1.05 ? WHOLE : zoomed(s, now.current, to, b.left + b.width / 2, b.top + b.height / 2))
      }
      if (z > 1 && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) set(within(s, { z, x, y: y + (e.key === 'ArrowUp' ? 90 : -90) }))
      if (e.key === 'Tab' && box.current) {
        const f = [...box.current.querySelectorAll<HTMLElement>('button,a[href]')]
        if (!f.length) return
        const a = f[0],
          b = f[f.length - 1]
        if (e.shiftKey && document.activeElement === a) (e.preventDefault(), b.focus())
        else if (!e.shiftKey && document.activeElement === b) (e.preventDefault(), a.focus())
      }
    }
    // a phone that is turned shows the whole picture again
    let wide = innerWidth
    const turned = () => {
      if (innerWidth !== wide) set(WHOLE)
      wide = innerWidth
    }
    addEventListener('keydown', key)
    addEventListener('resize', turned)
    const offBack = onBack(onClose)
    return () => {
      offBack()
      removeEventListener('keydown', key)
      removeEventListener('resize', turned)
      document.documentElement.classList.remove('lb-open')
      lenis?.start()
      returnTo(back.current)
    }
  }, [go, onClose, set])

  // The wheel moves a picture that is zoomed in. With Ctrl, which is also what two fingers on a trackpad send, it zooms.
  useEffect(() => {
    const s = stage.current!
    let still = 0
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const k = e.deltaMode ? 16 : 1,
        to = now.current
      s.dataset.hold = 'wheel'
      clearTimeout(still)
      still = window.setTimeout(() => delete s.dataset.hold, 200)
      if (e.ctrlKey) {
        const z = Math.min(MOST, to.z * Math.exp(Math.max(-40, Math.min(40, -e.deltaY * k)) / 100))
        set(z < 1.01 ? WHOLE : zoomed(s, to, z, e.clientX, e.clientY))
      } else if (to.z > 1) set(within(s, { z: to.z, x: to.x - e.deltaX * k, y: to.y - e.deltaY * k }))
    }
    s.addEventListener('wheel', wheel, { passive: false })
    return () => {
      s.removeEventListener('wheel', wheel)
      clearTimeout(still)
    }
  }, [set])

  // the fingers that are down, and where they and the picture were when the last of them came or went
  const fingers = useRef(new Map<number, { x: number; y: number }>())
  const from = useRef<{ v: View; x: number; y: number; apart: number; most: number; moved: boolean } | null>(null)
  const hand = () => {
    const [a, b = a] = [...fingers.current.values()]
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, apart: Math.hypot(a.x - b.x, a.y - b.y) }
  }
  const take = () => {
    const most = Math.max(from.current?.most ?? 0, fingers.current.size)
    from.current = { v: now.current, ...hand(), most, moved: most > 1 }
  }
  const down = (e: PointerEvent) => {
    if (fingers.current.size > 1) return
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
    stage.current!.dataset.hold = ''
    take()
  }
  const move = (e: PointerEvent) => {
    const f = from.current
    if (!f || !fingers.current.has(e.pointerId)) return
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const h = hand()
    if (Math.abs(h.x - f.x) + Math.abs(h.y - f.y) > 6) f.moved = true
    if (f.apart) set(zoomed(stage.current!, f.v, Math.min(MOST, Math.max(0.8, (f.v.z * h.apart) / f.apart)), f.x, f.y, h.x, h.y))
    else if (f.v.z > 1 && f.moved) set(within(stage.current!, { z: f.v.z, x: f.v.x + h.x - f.x, y: f.v.y + h.y - f.y }))
  }
  const up = (e: PointerEvent) => {
    const f = from.current
    if (!fingers.current.delete(e.pointerId) || !f) return
    if (fingers.current.size) return take()
    from.current = null
    delete stage.current!.dataset.hold
    const { z } = now.current
    if (z < 1.05) set(WHOLE)
    if (e.type !== 'pointerup') return
    if (!f.moved) return set(z > 1 ? WHOLE : zoomed(stage.current!, WHOLE, NEAR, e.clientX, e.clientY))
    const x = e.clientX - f.x
    if (f.most === 1 && f.v.z === 1 && Math.abs(x) > Math.max(60, Math.abs(e.clientY - f.y))) go(x < 0 ? DIR : -DIR)
  }

  // A plan stands high on the page. Here it is never smaller than there: it comes nearer, at the spot that was pressed.
  const seen = useRef(false)
  const loaded = (img: HTMLImageElement) => {
    if (seen.current) return
    seen.current = true
    const s = stage.current!,
      b = inFrame(img, { left: 0, top: 0, width: img.offsetWidth, height: img.offsetHeight })
    if (!at || b.width > at.w * 1.2) return
    const z = Math.min(MOST, (at.w * 1.6) / b.width)
    set(within(s, { z, x: (0.5 - at.x) * b.width * z, y: (0.5 - at.y) * b.height * z }))
  }
  const s = shots[i]
  const files = srcSet(s.src)
  return (
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={t('{title}, picture {i} of {n}', { title: s.title, i: i + 1, n })}
      ref={box}
    >
      <div className="lb-top">
        <span className="lb-n">
          {String(i + 1).padStart(2, '0')} <i>/</i> {String(n).padStart(2, '0')}
        </span>
        <span className="lb-t">{s.title}</span>
        <button type="button" className="lb-x" onClick={onClose} aria-label={t('Close')}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5l14 14M19 5 5 19" />
          </svg>
        </button>
      </div>
      <div className="lb-bar" aria-hidden="true">
        <i style={{ transform: `scaleX(${(i + 1) / n})` }} />
      </div>
      <div
        className={`lb-stage${v.z > 1 ? ' zoomed' : ''}`}
        ref={stage}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={s.src}
          src={s.src}
          srcSet={files}
          // zoomed in, the picture shows two and a half times as wide: then the large file is worth loading
          sizes={files ? (v.z > 1 ? '250vw' : '100vw') : undefined}
          alt={s.alt}
          draggable={false}
          onLoad={(e) => loaded(e.currentTarget)}
          style={{ transform: `translate(${v.x}px,${v.y}px) scale(${v.z})` }}
        />
      </div>
      <div className="lb-foot">
        {n > 1 ? (
          <button type="button" onClick={() => go(-1)} aria-label={t('Previous picture')}>
            <Icon name="arrow" className="flip" />
          </button>
        ) : (
          <span />
        )}
        <div className="lb-mid">
          {s.tour ? (
            <a className="lb-tour" href={s.tour} aria-label={`${t('3D tour')}: ${s.title}`}>
              {t('3D tour')} <Ar />
            </a>
          ) : null}
          {s.note ? <p className="lb-note">{s.note}</p> : null}
          <span className="cap">
            {v.z > 1
              ? press === 'tap'
                ? t('Drag to look around, tap to zoom out')
                : t('Drag to look around, click to zoom out')
              : press === 'tap'
                ? t('Tap the picture to zoom in')
                : t('Click the picture to zoom in')}
          </span>
        </div>
        {n > 1 ? (
          <button type="button" onClick={() => go(1)} aria-label={t('Next picture')}>
            <Icon name="arrow" />
          </button>
        ) : (
          <span />
        )}
      </div>
    </div>
  )
}
