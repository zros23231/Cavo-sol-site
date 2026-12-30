'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { preload } from 'react-dom'

import { duskNow } from '@/lib/dusk'
import { Icon } from './icons'
import { onPhone, SMALL, srcSet, upright } from '@/lib/img'
import { DIR, t } from '@/lib/i18n'

/** On a phone held upright the hero's arch shows the middle of the wide picture: there it takes the upright cut. */
const UPRIGHT = '(max-width: 700px) and (max-aspect-ratio: 3/5)'
/** Wider windows show it 92 hundredths wide. Told 70, a large screen takes the 1920 copy and a laptop with two dots to each
 *  point the original; a tablet held upright, whose arch is nearly square, needs the 1920 copy too. */
const HERO = `${SMALL}(max-width: 700px) 96vw, (orientation: portrait) 92vw, 70vw`

/** Hero arch with the day / dusk switch. Opens at dusk after 17:00 Limassol time. */
export function DayDusk({ children, day, dusk: duskImg }: { children?: ReactNode; day?: string | null; dusk?: string | null }) {
  const [dusk, setDusk] = useState(false)
  useEffect(() => {
    if (duskNow()) setDusk(true)
  }, [])
  // the page's first picture is announced in its head; React does that by itself, but not for one that has a cut
  const cut = upright(day)
  if (day && cut) {
    preload(cut, { as: 'image', media: UPRIGHT, fetchPriority: 'high' })
    preload(day, { as: 'image', imageSrcSet: srcSet(day), imageSizes: HERO, media: `not all and ${UPRIGHT}`, fetchPriority: 'high' })
  }
  return (
    <figure className={`ph arch heroimg${dusk ? ' dusk' : ''}${day && duskImg ? ' has-img' : ''}`} id="heroimg">
      {children}
      {day && duskImg ? (
        <>
          <picture>
            {cut ? <source media={UPRIGHT} srcSet={cut} /> : null}
            <img className="img hi-day" src={day} srcSet={srcSet(day)} sizes={HERO} alt="" fetchPriority="high" />
          </picture>
          <picture>
            {upright(duskImg) ? <source media={UPRIGHT} srcSet={upright(duskImg)} /> : null}
            <img className="img hi-dusk" src={duskImg} srcSet={srcSet(duskImg)} sizes={HERO} alt="" loading="lazy" fetchPriority="low" />
          </picture>
        </>
      ) : (
        <span className="sunh" />
      )}
      <div className="dn" role="group" aria-label={t('Time of day')}>
        <button type="button" aria-pressed={!dusk} onClick={() => setDusk(false)}>{t('By day')}</button>
        <span className={`dn-div${dusk ? ' is-dusk' : ''}`} aria-hidden="true" />
        <button type="button" aria-pressed={dusk} onClick={() => setDusk(true)}>{t('At dusk')}</button>
      </div>
    </figure>
  )
}

/** A picture of the row on a phone, on a tablet held upright (small, large) and on anything wider. The small tablet shows it
 *  74 hundredths wide and is told 60: so it takes the 1000 copy, not the original of twice the weight. */
const STRIP = `${onPhone(76, 720)}, (orientation: portrait) and (max-width: 991px) 60vw, (orientation: portrait) 46vw, 34vw`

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
                <img className="img" src={c.image} srcSet={srcSet(c.image)} sizes={STRIP} alt={c.caption} loading="lazy" />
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
