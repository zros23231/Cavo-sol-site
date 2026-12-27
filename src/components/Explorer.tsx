'use client'

// Residence selector: a 3D stand-in of the building next to a filterable list.
// The list, filters and detail are React; the canvas is driven by twin/scene.ts.
// Filters, sort and the chosen residence live in the address (?r=B-104&beds=2)
// so any view can be shared or bookmarked.

import gsap from 'gsap'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as RKE } from 'react'

import type { SampleUnit as Residence, Status, Twin } from '@/lib/content'

import { D } from './era'
import type { Scene, Unit } from './twin/scene'
import { Ar } from './icons'

type XU = Unit & { baths: number; terr: number; slot: number; plan: string | null; interior: string[]; tour: string | null }
type Sort = 'price' | 'floor' | 'area'
type Filters = { beds: number[]; st: Status[]; fmin: number; fmax: number; bud: number; saved: boolean; sort: Sort }
type Tab = 'bld' | 'eye' | 'int' | 'plan' | 'tour'

type Props = {
  slug: string
  name: string
  twin: Twin
  residences: Residence[]
  payment: { deposit: number; months: number }
}

const TW: Record<string, number> = { A: 6, B: 7.5, C: 9, P: 19.5 }
const ST: Record<Status, string> = { available: 'Available', reserved: 'Reserved', sold: 'Sold' }
const STATUSES: Status[] = ['available', 'reserved', 'sold']
const SORTS: { v: Sort; l: string }[] = [
  { v: 'price', l: 'Price' },
  { v: 'floor', l: 'Floor' },
  { v: 'area', l: 'Size' },
]
const MEDIA: Record<'int' | 'plan' | 'tour', [string, string, string]> = {
  int: ['Interior', 'Interior renders of this residence', 'Cleared renders or photographs of the living room, kitchen, bedrooms and bathrooms go here, as a swipeable gallery.'],
  plan: ['Floor plan', 'Floor plan with dimensions', 'The plan for this residence goes here, with room sizes and a download link, once the drawings are cleared.'],
  tour: ['360° tour', 'Walk through the residence', 'A 360° tour plugs in here, room by room, from rendered panoramas or a show-flat scan.'],
}
const TABS: [Tab, string][] = [
  ['bld', 'On the building'],
  ['eye', 'View from here'],
  ['int', 'Interior'],
  ['plan', 'Floor plan'],
  ['tour', '360° tour'],
]

const eur = (n: number) => '€' + Math.round(n).toLocaleString('en-GB')
const eurK = (n: number) => (n >= 1e6 ? '€' + (n / 1e6).toFixed(2).replace(/0$/, '') + 'm' : '€' + Math.round(n / 1000) + 'k')
const hhmm = (h: number) => {
  const H = Math.floor(h),
    m = Math.round((h - H) * 60)
  return String(H).padStart(2, '0') + ':' + String(m === 60 ? 0 : m).padStart(2, '0')
}
const reduced = () => typeof document !== 'undefined' && document.documentElement.classList.contains('rm')
const narrow = () => innerWidth <= 900

const Star = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.6l6.1-.8z" />
  </svg>
)

/** A dropdown in the site's own style: underline button, list that unrolls. Keyboard: arrows, Home/End, Enter, Escape. */
function XSel<V extends string | number>({ id, label, value, options, onChange }: { id: string; label: string; value: V; options: { v: V; l: string }[]; onChange: (v: V) => void }) {
  const [open, setOpen] = useState(false)
  const [act, setAct] = useState(0)
  const wrap = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const ci = Math.max(
    0,
    options.findIndex((o) => o.v === value),
  )
  useEffect(() => {
    if (!open) return
    const f = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', f)
    return () => document.removeEventListener('pointerdown', f)
  }, [open])
  useLayoutEffect(() => {
    const l = list.current
    if (!open || !l) return
    l.focus({ preventScroll: true })
    if (!reduced()) gsap.fromTo(l, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: D.s, ease: 'csOut' })
  }, [open])
  const show = () => {
    setAct(ci)
    setOpen(true)
  }
  const pick = (i: number) => {
    onChange(options[i].v)
    setOpen(false)
    btn.current?.focus()
  }
  const onBtnKey = (e: RKE) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault()
      show()
    }
  }
  const onListKey = (e: RKE) => {
    const n = options.length
    const k: Record<string, () => void> = {
      ArrowDown: () => setAct((a) => Math.min(n - 1, a + 1)),
      ArrowUp: () => setAct((a) => Math.max(0, a - 1)),
      Home: () => setAct(0),
      End: () => setAct(n - 1),
      Enter: () => pick(act),
      ' ': () => pick(act),
      Escape: () => {
        setOpen(false)
        btn.current?.focus()
      },
    }
    if (k[e.key]) {
      e.preventDefault()
      k[e.key]()
    } else if (e.key === 'Tab') setOpen(false)
  }
  return (
    <div className={'xsel' + (open ? ' open' : '')} ref={wrap}>
      <button type="button" ref={btn} id={id} aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${options[ci]?.l}`} onClick={() => (open ? setOpen(false) : show())} onKeyDown={onBtnKey}>
        <span>{options[ci]?.l}</span>
        <i aria-hidden="true" />
      </button>
      {open && (
        <ul role="listbox" tabIndex={-1} ref={list} aria-label={label} aria-activedescendant={`${id}-o${act}`} onKeyDown={onListKey} data-lenis-prevent="">
          {options.map((o, i) => (
            <li key={String(o.v)} id={`${id}-o${i}`} role="option" aria-selected={o.v === value} className={i === act ? 'act' : undefined} onPointerEnter={() => setAct(i)} onClick={() => pick(i)}>
              {o.l}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function Explorer({ slug, name, twin, residences, payment }: Props) {
  /* ---------- data ---------- */
  const U = useMemo<XU[]>(() => {
    let sd = 23
    const rnd = () => {
      sd = (sd * 16807) % 2147483647
      return (sd - 1) / 2147483646
    }
    const list: XU[] = residences.map((r) => ({
      id: r.code,
      t: r.type,
      floor: r.floor,
      slot: r.slot,
      beds: r.beds,
      baths: r.baths,
      area: r.area,
      terr: r.terrace,
      face: r.facing,
      st: r.status,
      price: r.price,
      showPrice: r.showPrice,
      plan: r.floorPlan,
      interior: r.interior,
      tour: r.tour,
      lit: rnd() < 0.62,
      x0: 0,
      x1: 0,
    }))
    for (const f of new Set(list.map((u) => u.floor))) {
      let x = -19.5
      list
        .filter((u) => u.floor === f)
        .sort((p, q) => p.slot - q.slot)
        .forEach((u) => {
          u.x0 = x
          u.x1 = x + (TW[u.t] ?? 7.5)
          x = u.x1
        })
    }
    return list
  }, [residences])
  const byId = useMemo(() => new Map(U.map((u) => [u.id, u])), [U])
  const FLOORS = useMemo(() => Math.max(1, ...U.filter((u) => u.t !== 'P').map((u) => u.floor)), [U])
  const TOP = useMemo(() => Math.max(FLOORS, ...U.map((u) => u.floor)), [U, FLOORS])
  const bedOpts = useMemo(() => [...new Set(U.map((u) => u.beds))].sort((a, b) => a - b), [U])
  const bmin = useMemo(() => Math.floor(Math.min(...U.map((u) => u.price)) / 25000) * 25000, [U])
  const bmax = useMemo(() => Math.ceil(Math.max(...U.map((u) => u.price)) / 25000) * 25000, [U])
  const floorName = (f: number) => (f > FLOORS ? 'Penthouse floor' : 'Floor ' + f)
  const floorOpts = useMemo(() => Array.from({ length: TOP }, (_, i) => ({ v: i + 1, l: i + 1 > FLOORS ? 'PH' : String(i + 1) })), [TOP, FLOORS])
  const pois = twin.pois

  /* ---------- state ---------- */
  // while no home shows a price there is no budget filter and no price sort
  const priced = useMemo(() => U.some((u) => u.showPrice), [U])
  const blank: Filters = { beds: [], st: [], fmin: 1, fmax: TOP, bud: bmax, saved: false, sort: priced ? 'price' : 'floor' }
  const [F, setF] = useState<Filters>(blank)
  const [saved, setSaved] = useState<string[]>([])
  const [sel, setSel] = useState<string | null>(null)
  const [hov, setHov] = useState<string | null>(null)
  const [mode, setMode] = useState<'site' | 'bld'>('bld')
  const [tab, setTab] = useState<Tab>('bld')
  const [view, setView] = useState<'list' | 'det'>('list')
  const [pinOn, setPinOn] = useState<number | null>(null)
  const [full, setFull] = useState(false)
  const [fs, setFs] = useState(false)
  const [summer, setSummer] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [load, setLoad] = useState<{ s: 'loading' | 'ready' | 'error'; msg?: string }>({ s: 'loading' })
  const [msg, setMsg] = useState('')
  const [booted, setBooted] = useState(false)

  const xp = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const pinsW = useRef<HTMLDivElement>(null)
  const listV = useRef<HTMLDivElement>(null)
  const det = useRef<HTMLElement>(null)
  const listEl = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const media = useRef<HTMLDivElement>(null)
  const pcard = useRef<HTMLDivElement>(null)
  const hourIn = useRef<HTMLInputElement>(null)
  const hourOut = useRef<HTMLOutputElement>(null)
  const S = useRef<Scene | null>(null)
  const playingRef = useRef(false)
  const viewRef = useRef(view)
  viewRef.current = view

  const selU = sel ? byId.get(sel) ?? null : null
  const isBlank = !F.beds.length && !F.st.length && F.fmin === 1 && F.fmax === TOP && F.bud >= bmax
  const match = (u: XU) =>
    (!F.beds.length || F.beds.includes(u.beds)) && (!F.st.length || F.st.includes(u.st)) && u.floor >= F.fmin && u.floor <= F.fmax && u.price <= F.bud && (!F.saved || saved.includes(u.id))
  const shown = U.filter(match).sort((a, b) => (F.sort === 'price' ? a.price - b.price : F.sort === 'floor' ? a.floor - b.floor || a.x0 - b.x0 : a.area - b.area))
  const listKey = shown.map((u) => u.id).join()
  const price = (u: XU) => (u.st === 'sold' ? 'Sold' : u.showPrice ? eur(u.price) : 'Contact us')

  /* ---------- address and saved list ---------- */
  useEffect(() => {
    const q = new URLSearchParams(location.search)
    const nums = (k: string) => (q.get(k) ?? '').split(',').filter(Boolean).map(Number)
    const f = { ...blank }
    f.beds = nums('beds').filter((n) => bedOpts.includes(n))
    f.st = (q.get('status') ?? '').split(',').filter((s): s is Status => (STATUSES as string[]).includes(s))
    const fl = (q.get('floors') ?? '').split('-').map(Number)
    if (fl.length === 2 && fl.every((n) => n >= 1 && n <= TOP) && fl[0] <= fl[1]) [f.fmin, f.fmax] = fl
    const b = Number(q.get('max'))
    if (priced && b >= bmin && b < bmax) f.bud = Math.round(b / 25000) * 25000
    const s = q.get('sort')
    if (s === 'floor' || s === 'area') f.sort = s
    f.saved = q.get('saved') === '1'
    setF(f)
    try {
      setSaved(JSON.parse(localStorage.getItem('cs-saved') || '[]'))
    } catch {}
    const r = q.get('r')
    if (r && byId.has(r)) {
      setSel(r)
      setView('det')
    }
    setBooted(true)
    // first read only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!booted) return
    const q = new URLSearchParams()
    if (sel) q.set('r', sel)
    if (F.beds.length) q.set('beds', F.beds.join(','))
    if (F.st.length) q.set('status', F.st.join(','))
    if (F.fmin !== 1 || F.fmax !== TOP) q.set('floors', `${F.fmin}-${F.fmax}`)
    if (F.bud < bmax) q.set('max', String(F.bud))
    if (F.sort !== blank.sort) q.set('sort', F.sort)
    if (F.saved) q.set('saved', '1')
    const qs = q.toString().replace(/%2C/g, ',')
    const url = location.pathname + (qs ? '?' + qs : '')
    if (url !== location.pathname + location.search) history.replaceState(history.state, '', url)
  }, [F, sel, booted, TOP, bmax])

  const toggleSave = (id: string) =>
    setSaved((s) => {
      const n = s.includes(id) ? s.filter((x) => x !== id) : [...s, id]
      try {
        localStorage.setItem('cs-saved', JSON.stringify(n))
      } catch {}
      return n
    })

  /* ---------- count rolls to its new value; list re-forms and rises ---------- */
  const shownN = useRef(-1)
  useEffect(() => {
    const el = count.current
    if (!el) return
    const from = shownN.current < 0 ? shown.length : shownN.current
    shownN.current = shown.length
    if (reduced() || from === shown.length) {
      el.textContent = String(shown.length)
      return
    }
    const o = { v: from }
    const tw = gsap.to(o, { v: shown.length, duration: D.m, ease: 'csOut', onUpdate: () => (el.textContent = String(Math.round(o.v))) })
    return () => {
      tw.kill()
    }
  }, [shown.length])
  useLayoutEffect(() => {
    if (!booted || reduced() || !listEl.current) return
    const rows = listEl.current.querySelectorAll('.xrow, .xempty')
    gsap.fromTo(rows, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: D.s, ease: 'csOut', stagger: 0.015, overwrite: true, clearProps: 'opacity,transform' })
  }, [listKey, booted])

  /* ---------- list and detail swap ---------- */
  const swap = (to: 'list' | 'det') => {
    if (viewRef.current === to) {
      if (to === 'det' && det.current && !reduced()) gsap.fromTo(det.current.children, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: 'csOut', stagger: 0.03, clearProps: 'opacity,transform' })
      return
    }
    const out = to === 'det' ? listV.current : det.current
    if (reduced() || !out || narrow()) return setView(to)
    gsap.killTweensOf(out)
    gsap.to(out, {
      opacity: 0,
      x: to === 'det' ? -24 : 24,
      duration: D.s,
      ease: 'csOut',
      onComplete: () => {
        gsap.set(out, { clearProps: 'opacity,transform' })
        setView(to)
      },
    })
  }
  const firstView = useRef(true)
  useLayoutEffect(() => {
    if (firstView.current) {
      firstView.current = false
      return
    }
    const inn = view === 'det' ? det.current : listV.current
    if (view === 'det' && det.current) det.current.scrollTop = 0
    if (!inn || reduced()) return
    gsap.fromTo(inn, { opacity: 0, x: view === 'det' ? 24 : -24 }, { opacity: 1, x: 0, duration: D.m, ease: 'csOut', clearProps: 'opacity,transform' })
  }, [view])

  const select = (id: string) => {
    if (!byId.has(id)) return
    setSel(id)
    setTab('bld')
    setMode('bld')
    setPinOn(null)
    setMsg('')
    swap('det')
    if (narrow() && stage.current) {
      const l = (window as unknown as { __lenis?: { scrollTo: (t: Element, o: object) => void } }).__lenis
      if (l) l.scrollTo(stage.current, { offset: -72, duration: 1.2 })
      else stage.current.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' })
    }
  }
  const deselect = () => {
    setSel(null)
    setTab('bld')
    swap('list')
  }
  const step = (d: number) => {
    if (!selU) return
    const L = shown.includes(selU) ? shown : U
    const i = L.indexOf(selU)
    select(L[(i + d + L.length) % L.length].id)
  }
  const api = useRef({ select, setHov })
  api.current = { select, setHov }

  /* ---------- the 3D view: loaded on demand, disposed on leave ---------- */
  useEffect(() => {
    let dead = false
    let s: Scene | null = null
    ;(async () => {
      let T: typeof import('three'), mk: typeof import('./twin/scene')
      try {
        ;[T, mk] = await Promise.all([import('three'), import('./twin/scene')])
      } catch {
        if (!dead) setLoad({ s: 'error', msg: 'The 3D view could not load. Check the connection and try again. The list still works.' })
        return
      }
      if (dead || !cv.current || !stage.current) return
      try {
        s = mk.createScene(T, {
          canvas: cv.current,
          stage: stage.current,
          units: U,
          floors: FLOORS,
          latitude: twin.latitude,
          start: twin.start,
          pois,
          reduce: reduced(),
          onPick: (id) => api.current.select(id),
          onHover: (id) => api.current.setHov(id),
          onTip: (u, x, y) => {
            const t = tip.current
            if (!t) return
            if (!u) return t.classList.remove('on')
            t.firstChild!.textContent = u.id
            t.lastChild!.textContent = `${u.beds} bed · ${u.area} m² · ${u.st === 'sold' ? 'Sold' : u.showPrice ? eur(u.price) : 'Price: contact us'}`
            t.style.left = x + 'px'
            t.style.top = y + 'px'
            t.classList.add('on')
          },
          onHour: (h, p) => {
            if (hourIn.current) hourIn.current.value = String(h)
            if (hourOut.current) hourOut.current.textContent = hhmm(h)
            if (p !== playingRef.current) {
              playingRef.current = p
              setPlaying(p)
            }
          },
          onTouch: () => {},
          pinEls: () => [...(pinsW.current?.querySelectorAll<HTMLElement>('.xpin') ?? [])],
        })
      } catch (e) {
        console.warn(e)
        if (!dead) setLoad({ s: 'error', msg: 'Your browser could not start the 3D view. The list still works.' })
        return
      }
      S.current = s
      setLoad({ s: 'ready' })
    })()
    return () => {
      dead = true
      s?.dispose()
      S.current = null
    }
    // the scene is built once per page visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // colours follow filters, hover and selection
  useEffect(() => {
    S.current?.paint({ sel, hov, mode, match: (u) => match(u as XU) })
  })
  // the camera follows the chosen residence, tab and mode
  const ready = load.s === 'ready'
  useEffect(() => {
    const s = S.current
    if (!s) return
    if (selU) {
      if (tab === 'eye') s.eyeView(selU)
      else if (tab === 'bld') s.frameUnit(selU)
    } else if (mode === 'site') s.frameSite()
    else s.frameBuilding()
  }, [sel, tab, mode, ready, selU])
  useEffect(() => {
    S.current?.setSummer(summer)
  }, [summer, ready])
  // the media panels open with a wipe
  useLayoutEffect(() => {
    if (media.current && (tab === 'int' || tab === 'plan' || tab === 'tour') && !reduced())
      gsap.fromTo(media.current, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: D.m, ease: 'csInOut' })
  }, [tab, sel])
  useLayoutEffect(() => {
    if (pcard.current && !reduced()) gsap.fromTo(pcard.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: 'csOut' })
  }, [pinOn])
  useEffect(() => {
    const el = xp.current
    const f = () => setFs(document.fullscreenElement === el)
    document.addEventListener('fullscreenchange', f)
    return () => {
      document.removeEventListener('fullscreenchange', f)
      if (el && document.fullscreenElement === el) document.exitFullscreen().catch(() => {})
    }
  }, [])

  /* ---------- actions ---------- */
  const setFilter = (p: Partial<Filters>) => setF((f) => ({ ...f, ...p }))
  const flip = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])
  const clear = () => setF((f) => ({ ...blank, sort: f.sort, saved: f.saved }))
  const ask = (m: string) => dispatchEvent(new CustomEvent('cs:prefill', { detail: { project: name, residence: selU?.id ?? '', msg: m } }))
  const share = async () => {
    if (!selU) return
    const url = location.origin + location.pathname + '?r=' + selU.id
    try {
      await navigator.clipboard.writeText(url)
      setMsg('Link copied. Paste it into WhatsApp or an email.')
    } catch {
      setMsg(url)
    }
  }
  const nudge = (dth: number, dr?: number) => S.current?.nudge(dth, dr)
  const onStageKey = (e: RKE) => {
    if (e.target !== stage.current) return
    const k = ({ ArrowLeft: [0.25], ArrowRight: [-0.25], '+': [0, 0.85], '=': [0, 0.85], '-': [0, 1.18] } as Record<string, number[]>)[e.key]
    if (k) {
      e.preventDefault()
      nudge(k[0], k[1])
    }
  }
  const goMode = (m: 'site' | 'bld') => {
    if (m === 'site' && sel) deselect()
    setPinOn(null)
    setMode(m)
  }
  const onPin = (i: number) => {
    const p = pois[i]
    if (p.opens === 'building') return goMode('bld')
    setPinOn(i)
    S.current?.focus(p.pos)
  }
  const play = () => {
    const v = !playingRef.current
    playingRef.current = v
    setPlaying(v)
    S.current?.play(v)
  }
  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    else xp.current?.requestFullscreen?.().catch(() => {})
  }
  const mediaTab = tab === 'int' || tab === 'plan' || tab === 'tour' ? tab : null
  const pay = payment

  return (
    <section ref={xp} className={'xp' + (mode === 'site' ? ' site' : '') + (selU ? ' unit' : '') + (full ? ' full' : '')} aria-label={`${name} in 3D`} data-bg="light">
      <div
        ref={stage}
        className="xstage"
        tabIndex={0}
        onKeyDown={onStageKey}
        aria-label={`3D view of ${name}. Use the left and right arrow keys to turn the building, plus and minus to zoom.`}
      >
        <canvas ref={cv} aria-hidden="true" />
        <div className="xpins" ref={pinsW}>
          {pois.map((p, i) => (
            <button key={p.title} type="button" className={'xpin' + (mode !== 'site' ? ' off' : '') + (p.opens === 'building' ? ' lbl' : '') + (pinOn === i ? ' on' : '')} onClick={() => onPin(i)} tabIndex={mode === 'site' ? 0 : -1}>
              <i>{i + 1}</i>
              <span>{p.title}</span>
            </button>
          ))}
        </div>
        <div className="xtip" ref={tip} aria-hidden="true">
          <b />
          <span />
        </div>
        {selU && mediaTab && (
          <div className="xmedia" ref={media}>
            {mediaTab === 'plan' && selU.plan ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="xm-img" src={selU.plan} alt={`Floor plan of residence ${selU.id}`} />
            ) : mediaTab === 'int' && selU.interior[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="xm-img" src={selU.interior[0]} alt={`Interior of residence ${selU.id}`} />
            ) : (
              <div className="xm-in">
                <svg viewBox="0 0 100 150" aria-hidden="true">
                  <path d="M2 148V50a48 48 0 0 1 96 0v98" fill="none" stroke="currentColor" strokeWidth="1" />
                </svg>
                <div>
                  <p className="cap">
                    {MEDIA[mediaTab][0]} · {selU.id}
                  </p>
                  <p className="xm-t">{MEDIA[mediaTab][1]}</p>
                  <p className="soft">{MEDIA[mediaTab][2]}</p>
                  {mediaTab === 'tour' && selU.tour && (
                    <a className="lnk" href={selU.tour} target="_blank" rel="noopener">
                      <span className="lt">Open the tour</span> <Ar />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
        {mode === 'site' && pinOn !== null && pois[pinOn] && (
          <div className="xpcard" ref={pcard}>
            <p className="cap">
              {pinOn + 1} of {pois.length}
            </p>
            <h3>{pois[pinOn].title}</h3>
            <p className="soft">{pois[pinOn].text}</p>
          </div>
        )}
        <div className="xcrumb">
          <a href={`/projects/${slug}/`}>{name}</a>
          <span>/</span>
          <span>{mode === 'site' ? 'Site' : 'Building'}</span>
          {selU && <span className="xc-unit">{selU.id}</span>}
        </div>
        {twin.standIn && twin.sampleNote && <p className="xnote">{twin.sampleNote}</p>}
        <div className="xctl">
          <button type="button" onClick={() => nudge(Math.PI / 4)} aria-label="Turn left">
            &larr;
          </button>
          <button type="button" onClick={() => nudge(-Math.PI / 4)} aria-label="Turn right">
            &rarr;
          </button>
          <button type="button" className="zi" onClick={() => nudge(0, 0.8)} aria-label="Zoom in">
            +
          </button>
          <button type="button" className="zo" onClick={() => nudge(0, 1.25)} aria-label="Zoom out">
            &minus;
          </button>
          <button type="button" className="w fs" onClick={fullscreen} aria-label={fs ? 'Exit full screen' : 'Full screen'} />
          <button type="button" className="w hide" onClick={() => setFull((v) => !v)} aria-pressed={full} aria-label={full ? 'Show list' : 'Hide list'} />
        </div>
        <div className="xmodes" role="group" aria-label="View">
          <button type="button" aria-pressed={mode === 'site'} onClick={() => goMode('site')}>
            Site
          </button>
          <button type="button" aria-pressed={mode === 'bld'} onClick={() => goMode('bld')}>
            Building
          </button>
        </div>
        <ul className="xleg" aria-label="Colour key">
          <li>
            <i className="av" />
            Available
          </li>
          <li>
            <i className="re" />
            Reserved
          </li>
          <li>
            <i className="so" />
            Sold
          </li>
        </ul>
        <div className="xsun">
          <button type="button" className="xplay" aria-pressed={playing} aria-label={playing ? 'Pause the day' : 'Play the day'} onClick={play}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <label htmlFor="x-hour">Light at</label>
          <input
            type="range"
            id="x-hour"
            ref={hourIn}
            min={6}
            max={21}
            step={0.25}
            defaultValue={16}
            onInput={(e) => {
              const h = +e.currentTarget.value
              if (hourOut.current) hourOut.current.textContent = hhmm(h)
              S.current?.setHour(h)
            }}
          />
          <output ref={hourOut} htmlFor="x-hour">
            16:00
          </output>
          <div className="xseason" role="group" aria-label="Season">
            <button type="button" aria-pressed={summer} onClick={() => setSummer(true)}>
              June
            </button>
            <button type="button" aria-pressed={!summer} onClick={() => setSummer(false)}>
              December
            </button>
          </div>
        </div>
        {selU && (
          <div className="xtabs" role="tablist" aria-label="Residence views">
            {TABS.map(([k, l]) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
                {l}
              </button>
            ))}
          </div>
        )}
        <div className={'xload' + (load.s === 'ready' ? ' done' : '')} aria-hidden={load.s === 'ready'}>
          <span>{load.s === 'error' ? load.msg : 'Building the model'}</span>
          {load.s === 'loading' && <i />}
        </div>
      </div>

      <aside className="xpanel" aria-label="Residences">
        <div className="xlistv" ref={listV} hidden={view !== 'list'}>
          <div className="xph">
            <h1>Residences</h1>
            <div className="xsw" role="group" aria-label="Show">
              <button type="button" aria-pressed={!F.saved} onClick={() => setFilter({ saved: false })}>
                All
              </button>
              <button type="button" aria-pressed={F.saved} onClick={() => setFilter({ saved: true })}>
                Saved <span>{saved.length}</span>
              </button>
            </div>
          </div>
          <div className="xf">
            <div className="xfr">
              <span>Bedrooms</span>
              <div className="xchips">
                {bedOpts.map((b) => (
                  <button key={b} type="button" aria-pressed={F.beds.includes(b)} onClick={() => setFilter({ beds: flip(F.beds, b) })}>
                    {b}
                  </button>
                ))}
              </div>
            </div>
            <div className="xfr">
              <span>Status</span>
              <div className="xchips">
                {STATUSES.map((s) => (
                  <button key={s} type="button" aria-pressed={F.st.includes(s)} onClick={() => setFilter({ st: flip(F.st, s) })}>
                    {ST[s]}
                  </button>
                ))}
              </div>
            </div>
            <div className="xfr">
              <label htmlFor="xf-fmin">Floors</label>
              <div className="xpair">
                <XSel id="xf-fmin" label="Lowest floor" value={F.fmin} options={floorOpts} onChange={(v) => setFilter({ fmin: v, fmax: Math.max(v, F.fmax) })} />
                <span>to</span>
                <XSel id="xf-fmax" label="Highest floor" value={F.fmax} options={floorOpts} onChange={(v) => setFilter({ fmax: v, fmin: Math.min(v, F.fmin) })} />
              </div>
            </div>
            {priced && (
            <div className="xfr">
              <label htmlFor="xf-bud">Budget up to</label>
              <div className="xbud">
                <input type="range" id="xf-bud" min={bmin} max={bmax} step={25000} value={F.bud} onChange={(e) => setFilter({ bud: +e.target.value })} />
                <output htmlFor="xf-bud">{F.bud >= bmax ? 'Any' : eurK(F.bud)}</output>
              </div>
            </div>
            )}
            <div className="xfr xfoot">
              <span className="cap" aria-live="polite">
                <span ref={count}>{shown.length}</span> of {U.length} residences
              </span>
              <div>
                <span className="xsort">
                  Sort
                  <XSel id="xf-sort" label="Sort by" value={F.sort} options={priced ? SORTS : SORTS.filter((o) => o.v !== 'price')} onChange={(v) => setFilter({ sort: v })} />
                </span>
                <button type="button" className="xclear" onClick={clear} disabled={isBlank}>
                  Clear
                </button>
              </div>
            </div>
          </div>
          <div className="xlh" aria-hidden="true">
            <span>Residence</span>
            <span>Beds</span>
            <span>Size</span>
            <span>Floor</span>
            <span>Price</span>
          </div>
          <div className="xlist" ref={listEl} data-lenis-prevent="" onPointerLeave={() => setHov(null)}>
            {shown.length ? (
              shown.map((u) => (
                <div key={u.id} className={'xrow' + (u.st === 'sold' ? ' so' : '') + (hov === u.id ? ' hl' : '') + (sel === u.id ? ' on' : '')} onPointerEnter={() => setHov(u.id)} onFocus={() => setHov(u.id)}>
                  <button type="button" className="xgo" onClick={() => select(u.id)}>
                    <span className="c">{u.id}</span>
                    <span>{u.beds}</span>
                    <span>{u.area} m²</span>
                    <span className="f">{u.floor > FLOORS ? 'PH' : u.floor}</span>
                    <span className="p">
                      {u.st === 'sold' ? '—' : u.showPrice ? eur(u.price) : 'Contact us'}
                      <small className={u.st === 'available' ? 'av' : undefined}>{ST[u.st]}</small>
                    </span>
                  </button>
                  <button type="button" className="xsave" aria-pressed={saved.includes(u.id)} aria-label={`Save ${u.id}`} onClick={() => toggleSave(u.id)}>
                    <Star />
                  </button>
                </div>
              ))
            ) : (
              <div className="xempty">
                <p>{F.saved ? 'No saved residences yet. Tap the star on any residence to keep it here.' : 'No residences match these filters.'}</p>
                <button type="button" className="xclear" onClick={() => (F.saved ? setFilter({ saved: false }) : clear())}>
                  {F.saved ? 'Show all residences' : 'Clear filters'}
                </button>
              </div>
            )}
          </div>
          {twin.standIn && <p className="cap xsample">{priced ? 'Prices, sizes' : 'Sizes'} and availability are sample figures to show how the selector works.</p>}
        </div>

        <article className="xdet" ref={det} hidden={view !== 'det' || !selU} data-lenis-prevent="">
          {selU && (
            <>
              <button type="button" className="xback" onClick={deselect}>
                &larr; All residences
              </button>
              <p className="cap">{selU.t === 'P' ? 'Penthouse' : 'Residence'}</p>
              <h2>{selU.id}</h2>
              <p className="soft">
                {selU.beds} bedroom{selU.beds > 1 ? 's' : ''}, {floorName(selU.floor).toLowerCase()}, facing {selU.face.toLowerCase()}
              </p>
              <div className="xd-pr">
                <b>{price(selU)}</b>
                <span className={'xst ' + selU.st}>{ST[selU.st]}</span>
              </div>
              <dl className="xd-f">
                {(
                  [
                    ['Inside', selU.area + ' m²'],
                    ['Terrace', selU.terr + ' m²'],
                    ['Bedrooms', selU.beds],
                    ['Bathrooms', selU.baths],
                    ['Floor', selU.floor > FLOORS ? 'Penthouse' : selU.floor],
                    ['Facing', selU.face],
                  ] as [string, string | number][]
                ).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              {selU.st !== 'sold' && selU.showPrice && (
                <div className="xd-pay">
                  <p className="cap">Payment plan, illustrative</p>
                  <div>
                    <b>{eur((selU.price * pay.deposit) / 100)}</b>
                    <span>to reserve ({pay.deposit}%)</span>
                  </div>
                  <div>
                    <b>{eur((selU.price * (100 - pay.deposit)) / 100 / pay.months)}</b>
                    <span>a month for {pay.months} months, if paid in equal instalments</span>
                  </div>
                </div>
              )}
              <div className="xd-act">
                <a
                  className="xbtn"
                  href="#enquire"
                  onClick={() => ask(selU.st === 'sold' ? `I'm interested in homes like ${selU.id}.` : `I'd like to book a viewing for residence ${selU.id}.`)}
                >
                  {selU.st === 'sold' ? 'Ask about similar homes' : 'Book a viewing'}
                </a>
                <button type="button" className="xbtn o" aria-pressed={saved.includes(selU.id)} onClick={() => toggleSave(selU.id)}>
                  {saved.includes(selU.id) ? 'Saved' : 'Save'}
                </button>
              </div>
              <div className="xd-l">
                <a className="lnk" href="#enquire" onClick={() => ask(`Please send me the floor plan for residence ${selU.id}.`)}>
                  <span className="lt">Get the floor plan</span> <i>&rarr;</i>
                </a>
                <button type="button" className="lnk" onClick={share}>
                  <span className="lt">Copy link to this residence</span> <i>&rarr;</i>
                </button>
              </div>
              <p className="cap xmsg" aria-live="polite">
                {msg}
              </p>
              <div className="xd-nav">
                <button type="button" onClick={() => step(-1)}>
                  &larr; Previous
                </button>
                <button type="button" onClick={() => step(1)}>
                  Next &rarr;
                </button>
              </div>
            </>
          )}
        </article>
      </aside>
    </section>
  )
}
