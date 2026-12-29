'use client'

// Residences: the filterable grid (with story cards between the homes), the save
// button, and the plan viewer that opens a full-screen picture viewer with zoom.
import { FrontDoor, HOUSE_DOOR } from './FrontDoor'
import { Knocker } from './Knocker'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { toast } from './Details'
import { SeenMark } from './Seen'
import { Ar, Icon } from './icons'
import { srcSet } from '@/lib/img'
import { bedsArea } from '@/lib/content'
import { DIR, RTL, source, t, u } from '@/lib/i18n'
import { HOME_THINGS } from '@/lib/homeThings'
import type { Walk } from '@/lib/content'
import { RoomWalk } from './RoomWalk'
import { HomeThing } from './HomeThing'

export type Card = {
  id: string
  code: string
  project: string
  projectName: string
  floor: number
  floorName: string
  beds: number
  baths: number
  area: number
  balcony: number
  layout: string
  layoutName: string
  status: 'available' | 'reserved' | 'sold'
  price: string
  plan: string | null
  mood?: string | null
  door?: { window: string; frame: string; line: string; thing?: string } | null
}

export type Story = {
  kind: 'sun' | 'pic' | 'line'
  big?: string
  title: string
  text?: string
  href: string
  link: string
  image?: string | null
  /** a real thing, cut out, that stands in the card and out of its edge */
  art?: { src: string; w: number; h: number }
  caption?: string
}

const KEY = 'cs-homes'
const STATUS: Record<Card['status'], string> = {
  available: t('Available'),
  reserved: t('Reserved'),
  sold: t('Sold'),
}
type Sort = 'floor' | 'floor-desc' | 'code'
type F = {
  project: string
  layout: string
  floor: number
  status: string
  saved: boolean
  sort: Sort
}
const BLANK: F = { project: '', layout: '', floor: 0, status: '', saved: false, sort: 'floor' }

/* ---------- saved homes, shared by the grid and the residence pages ---------- */
function useSaved() {
  const [saved, set] = useState<string[]>([])
  useEffect(() => {
    try {
      set(JSON.parse(localStorage.getItem(KEY) || '[]'))
    } catch {}
    const on = () => {
      try {
        set(JSON.parse(localStorage.getItem(KEY) || '[]'))
      } catch {}
    }
    addEventListener('cs:saved', on)
    return () => removeEventListener('cs:saved', on)
  }, [])
  const toggle = useCallback((id: string) => {
    const cur: string[] = JSON.parse(localStorage.getItem(KEY) || '[]')
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
    localStorage.setItem(KEY, JSON.stringify(next))
    dispatchEvent(new Event('cs:saved'))
  }, [])
  return [saved, toggle] as const
}

function Heart({ on, pop }: { on: boolean; pop?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`heart${on ? ' on' : ''}${pop ? ' pop' : ''}`}>
      <path d="M12 20.5s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.6c0 5.7-7.5 10.3-7.5 10.3Z" />
    </svg>
  )
}

export function SaveButton({ id, label, big }: { id: string; label: string; big?: boolean }) {
  const [saved, toggle] = useSaved()
  const [pop, setPop] = useState(false)
  const on = saved.includes(id)
  const name = label.charAt(0).toUpperCase() + label.slice(1)
  // the heart answers, and a short message says what happened and how to take it back
  const press = () => {
    toggle(id)
    if (on) {
      toast({ text: t('{name} removed from your list', { name }), action: t('Undo'), onAction: () => toggle(id), key: 'saved' })
    } else {
      setPop(true)
      toast({ text: t('{name} saved', { name }), href: u('/residences/?saved=1'), link: t('See your list'), key: 'saved' })
    }
  }
  return (
    <button
      type="button"
      className={`${big ? 'savebig' : 'rc-save'}${pop ? ' pop' : ''}`}
      aria-pressed={on}
      onClick={press}
      onAnimationEnd={() => setPop(false)}
      aria-label={big ? undefined : on ? t('Remove {name}', { name: label }) : t('Save {name}', { name: label })}
      data-tip={big ? undefined : on ? t('Saved') : t('Save')}
    >
      <Heart on={on} pop={pop} />
      {big ? <span>{on ? t('Saved to your list') : t('Save to your list')}</span> : null}
    </button>
  )
}

/* ---------- the grid ---------- */
function Chips<T extends string | number>({
  label,
  value,
  opts,
  set,
}: {
  label: string
  value: T
  opts: { v: T; l: string }[]
  set: (v: T) => void
}) {
  return (
    <div className="rf-g" role="group" aria-label={label}>
      <span className="rf-l">{label}</span>
      <div className="rf-c">
        {opts.map((o) => (
          <button
            type="button"
            key={String(o.v)}
            aria-pressed={value === o.v}
            onClick={() =>
              set(value === o.v ? (typeof o.v === 'number' ? (0 as T) : ('' as T)) : o.v)
            }
          >
            {o.l}
          </button>
        ))}
      </div>
    </div>
  )
}

export function ResidenceGrid({
  cards: base,
  stories,
  contact,
}: {
  cards: Card[]
  stories: Story[]
  contact: ReactNode
}) {
  const [f, setF] = useState<F>(BLANK)
  // live availability from Stega replaces the statuses in the content once it answers
  const [live, setLive] = useState<Record<string, Card['status']>>({})
  useEffect(() => {
    const on = (e: Event) => {
      const { project, homes } = (
        e as CustomEvent<{ project: string; homes: Record<string, { status: Card['status'] }> }>
      ).detail
      setLive((x) => {
        const n = { ...x }
        for (const [code, v] of Object.entries(homes))
          if (STATUS[v.status]) n[`${project}-${code}`] = v.status
        return n
      })
    }
    addEventListener('cs:homes', on)
    return () => removeEventListener('cs:homes', on)
  }, [])
  const cards = useMemo(
    () =>
      base.map((c) =>
        live[c.id] && live[c.id] !== c.status
          ? { ...c, status: live[c.id], price: live[c.id] === 'sold' ? t('Sold') : c.price }
          : c,
      ),
    [base, live],
  )
  const [ready, setReady] = useState(false)
  const [saved, toggle] = useSaved()
  const set = (p: Partial<F>) => setF((x) => ({ ...x, ...p }))

  // read the filters from the address once, then keep the address in step
  useEffect(() => {
    const q = new URLSearchParams(location.search)
    setF({
      project: q.get('project') ?? '',
      layout: q.get('layout') ?? '',
      floor: Number(q.get('floor')) || 0,
      status: q.get('status') ?? '',
      saved: q.get('saved') === '1',
      sort: (['floor', 'floor-desc', 'code'].includes(q.get('sort') ?? '')
        ? q.get('sort')
        : 'floor') as Sort,
    })
    setReady(true)
    // the Saved link in the header, the menu or a message, pressed while already on this page
    const show = () => {
      setF((x) => ({ ...x, saved: true }))
      const bar = document.querySelector<HTMLElement>('.rf')
      const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o: object) => void } }).__lenis
      if (bar && bar.getBoundingClientRect().top < 0) {
        if (lenis) lenis.scrollTo(bar, { offset: -110 })
        else bar.scrollIntoView()
      }
    }
    addEventListener('cs:show-saved', show)
    return () => removeEventListener('cs:show-saved', show)
  }, [])
  useEffect(() => {
    if (!ready) return
    const q = new URLSearchParams()
    if (f.project) q.set('project', f.project)
    if (f.layout) q.set('layout', f.layout)
    if (f.floor) q.set('floor', String(f.floor))
    if (f.status) q.set('status', f.status)
    if (f.saved) q.set('saved', '1')
    if (f.sort !== 'floor') q.set('sort', f.sort)
    const s = q.toString()
    history.replaceState(history.state, '', location.pathname + (s ? '?' + s : ''))
  }, [f, ready])

  const projects = useMemo(
    () => [...new Map(cards.map((c) => [c.project, c.projectName])).entries()],
    [cards],
  )
  const layouts = useMemo(
    () => [
      ...new Map(
        cards
          .filter((c) => !f.project || c.project === f.project)
          .map((c) => [c.layout, c.layoutName]),
      ).entries(),
    ],
    [cards, f.project],
  )
  const floors = useMemo(
    () => [...new Set(cards.map((c) => c.floor))].sort((a, b) => a - b),
    [cards],
  )
  const statuses = useMemo(() => [...new Set(cards.map((c) => c.status))], [cards])

  const shown = cards
    .filter(
      (c) =>
        (!f.project || c.project === f.project) &&
        (!f.layout || c.layout === f.layout) &&
        (!f.floor || c.floor === f.floor) &&
        (!f.status || c.status === f.status) &&
        (!f.saved || saved.includes(c.id)),
    )
    .sort((a, b) =>
      f.sort === 'floor-desc'
        ? b.floor - a.floor || a.code.localeCompare(b.code)
        : f.sort === 'code'
          ? a.code.localeCompare(b.code)
          : a.floor - b.floor || a.code.localeCompare(b.code),
    )
  const blank = JSON.stringify({ ...f, sort: 'floor' }) === JSON.stringify(BLANK)

  // story cards sit after the 2nd and 5th home (and stay in place while filtering)
  const items: ({ t: 'c'; c: Card } | { t: 's'; s: Story; i: number })[] = []
  shown.forEach((c, i) => {
    items.push({ t: 'c', c })
    const si = i === 1 ? 0 : i === 4 ? 1 : i === 7 ? 2 : -1
    if (si >= 0 && stories[si]) items.push({ t: 's', s: stories[si], i: si })
  })
  if (shown.length && shown.length < 2 && stories[0]) items.push({ t: 's', s: stories[0], i: 0 })

  return (
    <>
      {[...new Set(base.map((c) => c.project))].map((p) => (
        <span key={p} data-live-project={p} hidden />
      ))}
      <div className="rf g" data-r="c">
        {projects.length > 1 && (
          <Chips
            label={t('Project')}
            value={f.project}
            opts={projects.map(([v, l]) => ({ v, l }))}
            set={(v) => set({ project: v, layout: '' })}
          />
        )}
        <Chips
          label={t('Layout')}
          value={f.layout}
          opts={layouts.map(([v, l]) => ({ v, l: source(l).replace(/^Residence /, '') }))}
          set={(v) => set({ layout: v })}
        />
        <Chips
          label={t('Floor')}
          value={f.floor}
          opts={floors.map((v) => ({ v, l: String(v) }))}
          set={(v) => set({ floor: v })}
        />
        {statuses.length > 1 && (
          <Chips
            label={t('Status')}
            value={f.status}
            opts={statuses.map((v) => ({ v, l: STATUS[v] }))}
            set={(v) => set({ status: v })}
          />
        )}
        <div className="rf-g rf-end">
          <button
            type="button"
            className="rf-saved"
            aria-pressed={f.saved}
            onClick={() => set({ saved: !f.saved })}
          >
            <Heart on={f.saved} />{' '}{t('Saved')}{' '}
            <span className="rf-n">
              {saved.filter((s) => cards.some((c) => c.id === s)).length}
            </span>
          </button>
          <label className="rf-sort">
            <span className="rf-l">{t('Sort')}</span>
            <select value={f.sort} onChange={(e) => set({ sort: e.target.value as Sort })}>
              <option value="floor">{t('Lowest floor first')}</option>
              <option value="floor-desc">{t('Highest floor first')}</option>
              <option value="code">{t('By number')}</option>
            </select>
          </label>
        </div>
      </div>
      <div className="rf-sum g">
        <p className="cap" aria-live="polite">{t(cards.length === 1 ? '{shown} of {n} residence' : '{shown} of {n} residences', { shown: shown.length, n: cards.length })}</p>
        {!blank && (
          <button type="button" className="rf-clear" onClick={() => setF(BLANK)}>{t('Clear filters')}</button>
        )}
      </div>

      {shown.length ? (
        <ul className="rgrid g" key={JSON.stringify(f)}>
          {items.map((it, n) =>
            it.t === 'c' ? (
              <li
                className="rc"
                data-ground={HOME_THINGS[it.c.code]?.ground}
                key={it.c.id}
                style={{ ['--i' as string]: n }}
                data-st={it.c.status}
              >
                <a href={u(`/residences/${it.c.id}/`)} className="rc-a">
                  <span className="rc-top">
                    <span className="rc-no">
                      <small>{t('No.')}</small>
                      {it.c.code}
                    </span>
                    <span className="rc-st">
                      <i />
                      {STATUS[it.c.status]}
                      <SeenMark id={it.c.id} />
                    </span>
                  </span>
                  <span className="rc-plan" aria-hidden="true">
                    <FrontDoor door={it.c.door} className="rc-arch rc-door">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {it.c.plan ? <img className="rc-pl" src={it.c.plan} alt="" loading="lazy" decoding="async" /> : null}
                      {it.c.mood ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="rc-mood" src={it.c.mood} srcSet={srcSet(it.c.mood)} sizes="(max-width: 700px) 92vw, 30vw" alt="" loading="lazy" decoding="async" />
                      ) : null}
                    </FrontDoor>
                    <HomeThing code={it.c.code} cls="rc-th" sizes="(max-width: 700px) 60vw, 20vw" />
                  </span>
                  <span className="rc-meta">
                    <b>{bedsArea(it.c.beds, it.c.area)}</b>
                    <span>
                      <Icon name="floor" />
                      {it.c.floorName}</span>
                  </span>
                  <span className="rc-foot">
                    <span>
                      {it.c.projectName}{RTL ? '،' : ','} {it.c.layoutName}
                      {it.c.balcony ? ` · ${t('{area} m² balconies', { area: it.c.balcony }).replace(' m²', '\u00a0m²')}` : ''}
                    </span>
                    <span>{it.c.price}</span>
                  </span>
                  <span className="rc-go" aria-hidden="true">{t('View')}{' '}<Ar />
                  </span>
                </a>
                <SaveButton id={it.c.id} label={t('residence {code}', { code: it.c.code })} />
              </li>
            ) : (
              <li
                className={`rs rs-${it.s.kind}`}
                key={'s' + it.i}
                style={{ ['--i' as string]: n }}
              >
                <a href={it.s.href}>
                  {it.s.kind === 'pic' ? (
                    <span className="rs-win">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {it.s.image ? <img src={it.s.image} alt="" loading="lazy" /> : null}
                    </span>
                  ) : null}
                  {it.s.big ? <span className="rs-big">{it.s.big}</span> : null}
                  <span className="rs-t">{it.s.title}</span>
                  {it.s.text ? <span className="rs-x">{it.s.text}</span> : null}
                  {it.s.kind === 'sun' ? <Knocker className="rs-kn" large /> : null}
                  {it.s.art ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="rs-art" src={it.s.art.src} width={it.s.art.w} height={it.s.art.h} alt="" loading="lazy" draggable={false} />
                  ) : null}
                  <span className="rs-l">
                    <span className="lt">{it.s.link}</span> <Ar />
                  </span>
                </a>
              </li>
            ),
          )}
        </ul>
      ) : (
        <div className="rempty g">
          <span className="rempty-d">
            <FrontDoor door={{ ...HOUSE_DOOR, stand: 'half' }} leaves />
          </span>
          <p className="rempty-t">
            {f.saved ? t('Nothing saved yet.') : t('No home fits all of these filters.')}
          </p>
          <p className="soft">
            {f.saved
              ? t('Tap the heart on a home you like and it will be here when you come back.')
              : t('Clear a filter, or tell us what you need and we will write when one comes up.')}
          </p>
          <div className="rempty-a">
            <button type="button" className="lnk" onClick={() => setF(BLANK)}>
              <span className="lt">{t('Show all homes')}</span> <Ar />
            </button>
            {contact}
          </div>
        </div>
      )}
    </>
  )
}

/* ---------- plan viewer and full-screen picture viewer ---------- */
export type Shot = { src: string; title: string; alt: string }

export function PlanViewer({
  shots,
  download,
  rooms,
  walk,
}: {
  shots: Shot[]
  download?: string | null
  rooms?: [string, number][]
  walk?: Walk
}) {
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(false)
  const s = shots[i]
  // the first drawing is this home alone: there the rooms are numbered and can be walked through
  const inside = !i && walk && rooms
  return (
    <div className="pv">
      <div className="pv-tabs">
        <div className="pv-tl" role="tablist" aria-label={t('Plan')}>
          {shots.map((x, k) => (
            <button
              type="button"
              role="tab"
              key={x.src}
              aria-selected={k === i}
              onClick={() => setI(k)}
            >
              {x.title}
            </button>
          ))}
        </div>
        {download ? (
          <a className="pv-dl" href={download} download>{t('Download the plan')}</a>
        ) : null}
      </div>
      <div className={`pv-fig${walk ? ' pv-fig--walk' : ''}`}>
        <div className="pv-stage">
          <button
            type="button"
            className="pv-open"
            onClick={() => setOpen(true)}
            aria-label={t('Open {title} full screen', { title: s.title.toLowerCase() })}
            data-cur={t('Zoom')}
          >
            {shots.map((x, k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={x.src}
                src={x.src}
                alt={x.alt}
                className={k === i ? 'on' : ''}
                decoding="async"
              />
            ))}
            <span className="pv-z" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" />
              </svg>
            </span>
          </button>
        </div>
        {inside ? <RoomWalk rooms={rooms} walk={walk} /> : null}
      </div>
      {open ? <Viewer shots={shots} start={i} onClose={() => setOpen(false)} /> : null}
    </div>
  )
}

export function Viewer({
  shots,
  start,
  onClose,
}: {
  shots: Shot[]
  start: number
  onClose: () => void
}) {
  const [i, setI] = useState(start)
  const [z, setZ] = useState(1)
  // the hint under the picture speaks of a click on a desk and a tap on a phone
  const [press] = useState(() => (matchMedia('(pointer:fine)').matches ? 'click' : 'tap'))
  const [o, setO] = useState({ x: 0, y: 0 })
  const box = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLElement | null>(null)
  const drag = useRef<{ x: number; y: number; ox: number; oy: number; moved: boolean } | null>(null)
  const n = shots.length
  const go = useCallback(
    (d: number) => {
      setI((v) => (v + d + n) % n)
      setZ(1)
      setO({ x: 0, y: 0 })
    },
    [n],
  )
  useEffect(() => {
    back.current = document.activeElement as HTMLElement
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } })
      .__lenis
    lenis?.stop()
    document.documentElement.classList.add('lb-open')
    box.current?.querySelector<HTMLElement>('.lb-x')?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(DIR)
      if (e.key === 'ArrowLeft') go(-DIR)
      if (e.key === 'Tab' && box.current) {
        const f = [...box.current.querySelectorAll<HTMLElement>('button')]
        if (!f.length) return
        const a = f[0],
          b = f[f.length - 1]
        if (e.shiftKey && document.activeElement === a) (e.preventDefault(), b.focus())
        else if (!e.shiftKey && document.activeElement === b) (e.preventDefault(), a.focus())
      }
    }
    addEventListener('keydown', key)
    return () => {
      removeEventListener('keydown', key)
      document.documentElement.classList.remove('lb-open')
      lenis?.start()
      back.current?.focus()
    }
  }, [go, onClose])

  const zoomAt = (cx: number, cy: number) => {
    if (z > 1) return (setZ(1), setO({ x: 0, y: 0 }))
    const r = box.current!.querySelector('.lb-stage')!.getBoundingClientRect()
    const Z = 2.5
    setZ(Z)
    setO({ x: (r.left + r.width / 2 - cx) * (Z - 1), y: (r.top + r.height / 2 - cy) * (Z - 1) })
  }
  const s = shots[i]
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
        className={`lb-stage${z > 1 ? ' zoomed' : ''}`}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY, ox: o.x, oy: o.y, moved: false }
          ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const dx = e.clientX - d.x,
            dy = e.clientY - d.y
          if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true
          if (z > 1 && d.moved) setO({ x: d.ox + dx, y: d.oy + dy })
        }}
        onPointerUp={(e) => {
          const d = drag.current
          drag.current = null
          if (!d) return
          if (!d.moved) zoomAt(e.clientX, e.clientY)
          else if (z === 1 && Math.abs(e.clientX - d.x) > 60) go(e.clientX < d.x ? DIR : -DIR)
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={s.src}
          src={s.src}
          alt={s.alt}
          draggable={false}
          style={{ transform: `translate(${o.x}px,${o.y}px) scale(${z})` }}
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
        <span className="cap">
          {z > 1
            ? press === 'tap'
              ? t('Drag to look around, tap to zoom out')
              : t('Drag to look around, click to zoom out')
            : press === 'tap'
              ? t('Tap the picture to zoom in')
              : t('Click the picture to zoom in')}
        </span>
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
