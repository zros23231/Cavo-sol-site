'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { duskNow } from '@/lib/dusk'
import { Icon } from './icons'
import { srcSet } from '@/lib/img'
import { DIR, t } from '@/lib/i18n'

/** Hero arch with the day / dusk switch. Opens at dusk after 17:00 Limassol time. */
export function DayDusk({ caption, children, day, dusk: duskImg }: { caption?: string; children?: ReactNode; day?: string | null; dusk?: string | null }) {
  const [dusk, setDusk] = useState(false)
  useEffect(() => {
    if (duskNow()) setDusk(true)
  }, [])
  return (
    <figure className={`ph arch heroimg${dusk ? ' dusk' : ''}${day && duskImg ? ' has-img' : ''}`} id="heroimg">
      {children}
      {day && duskImg ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="img hi-day" src={day} srcSet={srcSet(day)} sizes="(max-width: 700px) 100vw, 64vw" alt="" fetchPriority="high" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="img hi-dusk" src={duskImg} srcSet={srcSet(duskImg)} sizes="(max-width: 700px) 100vw, 64vw" alt="" loading="lazy" />
        </>
      ) : (
        <>
          <span className="sunh" />
          {caption ? <figcaption>{caption}</figcaption> : null}
        </>
      )}
      <div className="dn" role="group" aria-label={t('Time of day')}>
        <button type="button" aria-pressed={!dusk} onClick={() => setDusk(false)}>{t('By day')}</button>
        <span className={`dn-div${dusk ? ' is-dusk' : ''}`} aria-hidden="true" />
        <button type="button" aria-pressed={dusk} onClick={() => setDusk(true)}>{t('At dusk')}</button>
      </div>
    </figure>
  )
}

/** Sideways gallery: a native scroller with arrow keys and previous / next buttons. */
export function Strip({ items, label, id }: { items: { image: string | null; caption: string }[]; label: string; id?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const by = (d: number) => ref.current?.scrollBy({ left: d * DIR * ref.current.clientWidth * 0.7, behavior: 'smooth' })
  return (
    <>
      <div
        className="strip"
        id={id}
        ref={ref}
        tabIndex={0}
        aria-label={label}
        data-cur={t('Drag')}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') by(DIR)
          if (e.key === 'ArrowLeft') by(-DIR)
        }}
      >
        {items.map((c, i) => (
          <figure key={i}>
            <div className="ph">
              {c.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="img" src={c.image} srcSet={srcSet(c.image)} sizes="(max-width: 700px) 80vw, 34vw" alt={c.caption} loading="lazy" />
              ) : null}
            </div>
            <figcaption>{c.caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className="snav">
        <button type="button" onClick={() => by(-1)} aria-label={t('Previous pictures')}>
          <Icon name="arrow" className="flip" />{' '}{t('Previous')}</button>
        <button type="button" onClick={() => by(1)} aria-label={t('Next pictures')}>{t('Next')}{' '}<Icon name="arrow" />
        </button>
      </div>
    </>
  )
}

/** Journal category filter: the list fades out, re-forms and rises back; the choice is kept in the address. */
export function JournalFilter({ cats }: { cats: [string, string][] }) {
  const [k, setK] = useState('all')
  const apply = (v: string, animate = true) => {
    setK(v)
    const list = document.getElementById('jfull')
    const empty = document.getElementById('jempty')
    if (!list) return
    const run = () => {
      let n = 0
      for (const r of list.querySelectorAll<HTMLElement>(':scope > a')) {
        const show = v === 'all' || r.dataset.k === v
        r.style.display = show ? '' : 'none'
        if (show) n++
      }
      if (empty) empty.hidden = n > 0
      const u = new URL(location.href)
      if (v === 'all') u.searchParams.delete('k')
      else u.searchParams.set('k', v)
      history.replaceState(history.state, '', u)
    }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!animate || reduce) return run()
    gsap.to(list, {
      opacity: 0,
      duration: 0.4,
      ease: 'csOut',
      onComplete: () => {
        run()
        gsap.fromTo(list, { opacity: 0, y: '4vw' }, { opacity: 1, y: 0, duration: 1.2, ease: 'csOut', clearProps: 'transform', onComplete: () => ScrollTrigger.refresh() })
      },
    })
  }
  useEffect(() => {
    const q = new URLSearchParams(location.search).get('k')
    if (q && cats.some(([c]) => c === q)) apply(q, false)
    const all = (e: Event) => (e.target as Element).closest('[data-jall]') && apply('all')
    document.addEventListener('click', all)
    return () => document.removeEventListener('click', all)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="filt" role="group" aria-label={t('Filter entries')}>
      {[['all', t('All')] as [string, string], ...cats].map(([v, l]) => (
        <button type="button" key={v} aria-pressed={k === v} onClick={() => apply(v)}>
          {l}
        </button>
      ))}
    </div>
  )
}

/** Opens the enquiry pop-up with the project, residence and message filled in. */
export function Prefill({ children, project, residence, msg, label, className = 'lnk' }: { children: ReactNode; project?: string; residence?: string; msg?: string; label?: string; className?: string }) {
  return (
    <a className={className} href="#enquire" aria-label={label} onClick={() => dispatchEvent(new CustomEvent('cs:prefill', { detail: { project, residence, msg } }))}>
      {children}
    </a>
  )
}

/** Pulsing pins on a picture. Each opens a note: trailing the pointer on desktop, a sheet on phones. */
export function Pins({ pins }: { pins?: { x: number; y: number; title: string; text: string }[] }) {
  if (!pins?.length) return null
  return (
    <>
      {pins.map((p) => (
        <button type="button" className="ppin" key={p.title} style={{ left: `${p.x}%`, top: `${p.y}%` }} data-t={p.title} data-d={p.text} aria-label={`${p.title}. ${p.text}`}>
          <span className="pulse" />
          <span className="pulse" />
          <span className="pin-dot">
            <i />
          </span>
        </button>
      ))}
    </>
  )
}
