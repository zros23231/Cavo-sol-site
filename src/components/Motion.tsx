'use client'

// Site-wide motion and navigation: smooth scroll, the arch page wipe between
// pages, the first-visit intro, the menu, the cursor and every scroll reveal.
// Pages stay plain server-rendered HTML; this attaches behaviour to it.

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { doorLine } from '@/lib/doorLine'
import { duskNow } from '@/lib/dusk'
import { DIR, LOCALE, bare, localeOf, t as tr } from '@/lib/i18n'
import { onBack } from '@/lib/onBack'
import { returnTo } from '@/lib/opener'

import * as era from './era'

const EO = 'power4.out'
const WIPE = 'power4.inOut'
const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p)

type S = {
  lenis: Lenis | null
  ctx: gsap.Context | null
  busy: boolean
  pending: string | null
  navTo: string | null
  /** when the wipe began drawing the logo (ms), so the next page waits until it has finished */
  drawn: number
  hash: string | null
  reduce: boolean
  fine: boolean
  G: typeof gsap | null
  /** this page was reached with the browser's Back or Forward button */
  pop: boolean
  /** the address the visitor is reading now, for remembering how far down they were */
  here: string
}

// how far down each page was when the visitor left it, so Back returns them to the same spot
const SPOTS = 'cs-spots'
const spots = (): Record<string, number> => {
  try {
    return JSON.parse(sessionStorage.getItem(SPOTS) || '{}') || {}
  } catch {
    return {}
  }
}
const keepSpot = (key: string, y: number) => {
  if (!key) return
  try {
    const m = spots()
    m[key] = Math.round(y)
    sessionStorage.setItem(SPOTS, JSON.stringify(m))
  } catch {}
}

/** The part of the page that the address asks for: /#enquire */
const asked = () => document.getElementById(location.hash.slice(1))

export function Motion({ places = {} }: { places?: Record<string, string> }) {
  const router = useRouter()
  const pathname = usePathname()
  const s = useRef<S>({
    lenis: null,
    ctx: null,
    busy: false,
    pending: null,
    navTo: null,
    drawn: 0,
    hash: null,
    reduce: false,
    fine: false,
    G: null,
    pop: false,
    here: '',
  })
  const first = useRef(true)

  /* ---------- once ---------- */
  useEffect(() => {
    const st = s.current
    const $ = (id: string) => document.getElementById(id)
    // where the scripts came so late that the page has already shown itself without them (layout.tsx), it stays as it is, without movement
    const root = document.documentElement
    ;(window as unknown as { __started: boolean }).__started = true
    if (root.classList.contains('late')) root.classList.add('js', 'rm')
    st.reduce = root.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches
    st.fine = matchMedia('(pointer:fine)').matches && innerWidth > 900
    const G = st.reduce ? null : gsap
    st.G = G
    gsap.registerPlugin(ScrollTrigger, SplitText)
    const offs: (() => void)[] = []
    const on = <K extends keyof WindowEventMap>(t: Window | Document, ev: K | string, fn: EventListener, o?: AddEventListenerOptions) => {
      t.addEventListener(ev, fn, o)
      offs.push(() => t.removeEventListener(ev, fn, o))
    }

    // smooth scroll
    if (G) {
      const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true })
      ;(window as unknown as { __lenis: Lenis }).__lenis = lenis
      lenis.on('scroll', ScrollTrigger.update)
      const raf = (t: number) => lenis.raf(t * 1000)
      gsap.ticker.add(raf)
      gsap.ticker.lagSmoothing(0)
      st.lenis = lenis
      offs.push(() => {
        gsap.ticker.remove(raf)
        lenis.destroy()
      })
    }

    // header and the small sun that travels down the page
    const hdr = $('hdr')!
    let last = 0
    const onScroll = () => {
      const y = scrollY
      hdr.classList.toggle('solid', y > 40)
      // the seal and Menu never leave; going down, the links beside Menu step aside, going up they return
      if (Math.abs(y - last) > 4) hdr.classList.toggle('down', y > last && y > 300 && !document.body.classList.contains('menu-on') && !document.documentElement.classList.contains('locked'))
      last = y
      // the booking pill: after the first screen, and out of the way once the form is in view
      const enq = document.getElementById('enquire')
      const byForm = enq ? enq.getBoundingClientRect().top < innerHeight * 0.92 : false
      document.documentElement.classList.toggle('bvp-on', y > innerHeight * 0.75 && !byForm)
      // phones: the booking bar leaves too, the form's own Send button is the next step there
      document.documentElement.classList.toggle('by-form', byForm)
    }
    on(window, 'scroll', onScroll, { passive: true })
    onScroll()

    // Back and Forward return to where the visitor was on that page, not to its top
    // (inside the site only: after a full load or a reload the browser's own memory still does the job)
    st.here = location.pathname + location.search
    on(window, 'popstate', () => {
      // the address has already changed; the page on screen is still the one being left
      if (norm(location.pathname) === norm(st.here.split('?')[0])) return
      // `last` is the page's own last scroll position: some browsers begin their own restoring before this runs
      keepSpot(st.here, last)
      st.pop = true
      // Hand the page back as React made it before React swaps it: pinned and split elements have been
      // re-parented by the motion layer, and removing them in that state stops the next page from loading.
      const main = document.getElementById('main')
      if (main && st.ctx) {
        main.style.visibility = 'hidden'
        setTimeout(() => (main.style.visibility = ''), 1500)
      }
      st.ctx?.revert()
      st.ctx = null
    })

    // menu
    const menu = $('menu')!,
      mopen = $('mopen')!,
      mclose = $('mclose')!
    // in a low window the menu is longer than the screen: then it scrolls by itself, otherwise nothing behind it moves
    const reach = () => menu.toggleAttribute('data-lenis-prevent', menu.scrollHeight > menu.clientHeight + 1)
    on(window, 'resize', reach)
    let offBack = () => {}
    const openM = (o: boolean, refocus = true) => {
      if (menu.classList.contains('on') === o) return
      offBack()
      if (o) offBack = onBack(() => openM(false))
      menu.classList.toggle('on', o)
      menu.scrollTop = 0
      reach()
      document.body.classList.toggle('menu-on', o)
      mopen.setAttribute('aria-expanded', String(o))
      if (st.lenis) {
        if (o) st.lenis.stop()
        else st.lenis.start()
      }
      if (o) {
        // the menu's arch opens on its lining, the pattern; load the pictures once and mark this page's link
        loadPics()
        for (const a of menu.querySelectorAll<HTMLAnchorElement>('nav a')) {
          if (norm(a.getAttribute('href')!) === norm(location.pathname)) a.setAttribute('aria-current', 'page')
          else a.removeAttribute('aria-current')
        }
        showLining(true)
        if (G) {
          G.fromTo('#menu .m-win', { clipPath: 'inset(34% 22% 0% 22% round 50vw 50vw 0 0)' }, { clipPath: 'inset(0% 0% 0% 0% round 50vw 50vw 0 0)', duration: 1.2, ease: 'csInOut', delay: 0.15 })
          G.fromTo('#menu .m-frame', { '--fo': 0 }, { '--fo': 1, duration: 1, ease: 'csOut', delay: 0.7 })
          G.fromTo('#menu nav a', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: 'csOut', stagger: 0.05, delay: 0.2 })
          era.chars(menu.querySelectorAll('nav .ml'), 'reveal', 0.25)
          era.blocks(menu.querySelectorAll('.bot > *'), 'reveal', 0.5)
        }
        setTimeout(() => mclose.focus(), 50)
      } else if (refocus) returnTo(mopen)
    }
    function loadPics(which = '.m-win [data-src]') {
      for (const im of menu.querySelectorAll<HTMLImageElement>(which)) {
        im.src = im.dataset.src!
        im.removeAttribute('data-src')
      }
    }
    // a hand on its way to the button is enough notice to have the lining there when the arch opens
    mopen.addEventListener('pointerenter', () => loadPics('.m-lin[data-src]'), { once: true })
    // menu picture: each link brings its own picture up into the arch, over the last one; away from the links the
    // pictures go down again and the lining is back
    const mwin = menu.querySelector<HTMLElement>('.m-win')
    const mcap = $('mcap')
    let mz = 1,
      mcur = -1
    function showPic(i: number, instant = false) {
      if (!mwin || i === mcur) return
      mcur = i
      const a = menu.querySelectorAll<HTMLElement>('nav a')[i]
      if (mcap && a) mcap.textContent = [a.querySelector('small')?.textContent, a.querySelector('.ml .r1')?.textContent].filter(Boolean).join('  ·  ')
      const im = mwin.querySelector<HTMLImageElement>(`.m-img[data-i="${i}"]`)
      if (!im) return
      im.style.zIndex = String(++mz)
      if (!G || instant) gsap.set(im, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 })
      else G.fromTo(im, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.25 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.8, ease: 'csInOut', overwrite: true })
    }
    function showLining(instant = false) {
      if (!mwin) return
      mcur = -1
      if (mcap) mcap.textContent = mcap.dataset.rest ?? ''
      const up = [...mwin.querySelectorAll<HTMLImageElement>('.m-img')]
      if (!G || instant) gsap.set(up, { clipPath: 'inset(100% 0% 0% 0%)' })
      else G.to(up, { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.7, ease: 'csInOut', overwrite: true })
    }
    const mnav = menu.querySelector('nav')!
    let rest: ReturnType<typeof setTimeout> | undefined
    const leave = () => {
      clearTimeout(rest)
      rest = setTimeout(() => menu.classList.contains('on') && !mnav.matches(':hover, :focus-within') && showLining(), 160)
    }
    mnav.addEventListener('pointerleave', leave)
    mnav.addEventListener('focusout', leave)
    menu.querySelectorAll<HTMLElement>('nav a').forEach((a, i) => {
      a.addEventListener('pointerenter', () => showPic(i))
      a.addEventListener('focus', () => showPic(i))
    })
    ;(window as unknown as { __closeMenu: () => void }).__closeMenu = () => openM(false, false)
    mopen.addEventListener('click', () => openM(true))
    mclose.addEventListener('click', () => openM(false))
    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') openM(false)
      if (e.key === 'Tab') {
        const fs = [...menu.querySelectorAll<HTMLElement>('a,button')],
          a = fs[0],
          z = fs[fs.length - 1]
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault()
          z.focus()
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault()
          a.focus()
        }
      }
    })

    // cursor bubble and magnetic buttons
    const cur = $('cur')!,
      hov = $('hov')!
    if (G && st.fine) {
      const xTo = gsap.quickTo(cur, 'x', { duration: 0.5, ease: 'power3' }),
        yTo = gsap.quickTo(cur, 'y', { duration: 0.5, ease: 'power3' })
      const hx = gsap.quickTo(hov, 'x', { duration: 0.6, ease: 'power3' }),
        hy = gsap.quickTo(hov, 'y', { duration: 0.6, ease: 'power3' })
      on(window, 'pointermove', ((e: PointerEvent) => {
        xTo(e.clientX)
        yTo(e.clientY)
        hx(e.clientX)
        hy(e.clientY)
      }) as EventListener)
      // the picture that follows the pointer over index rows: each row's picture wipes up over the last
      let hovSrc = ''
      const setHov = (src: string) => {
        if (src === hovSrc) return
        hovSrc = src
        const im = document.createElement('img')
        im.className = 'img'
        im.alt = ''
        im.src = src
        hov.append(im)
        gsap.fromTo(im, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.2 }, {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 0.6,
          ease: 'csInOut',
          onComplete: () => {
            while (hov.children.length > 1 && hov.firstElementChild !== im) hov.firstElementChild!.remove()
          },
        })
      }
      const sel = '[data-cur],.feat .ph,.heroimg'
      on(document, 'pointerover', ((e: PointerEvent) => {
        const t = (e.target as Element).closest<HTMLElement>(sel)
        if (t) {
          cur.textContent = t.dataset.cur || (t.closest('.feat') ? tr('View') : tr('Scroll'))
          gsap.to(cur, { scale: 1, opacity: 1, duration: 0.4, ease: EO, overwrite: 'auto' })
        }
        const r = (e.target as Element).closest<HTMLElement>('a[data-hov]')
        if (r?.dataset.hov) {
          setHov(r.dataset.hov)
          gsap.to(hov, { opacity: 1, scale: 1, duration: 0.5, ease: EO, overwrite: 'auto' })
        }
      }) as EventListener)
      on(document, 'pointerout', ((e: PointerEvent) => {
        const t = (e.target as Element).closest(sel)
        // overwrite: a quick pass of the pointer used to let the slower "show" finish after the "hide",
        // which left the label and the picture on screen for good
        if (t && !t.contains(e.relatedTarget as Node)) gsap.to(cur, { scale: 0, opacity: 0, duration: 0.3, overwrite: 'auto' })
        const r = (e.target as Element).closest('a[data-hov]')
        if (r && !r.contains(e.relatedTarget as Node)) gsap.to(hov, { opacity: 0, scale: 0.8, duration: 0.3, overwrite: 'auto' })
      }) as EventListener)
      // a row that vanishes under a still pointer (a page change, a filter) sends no pointerout: look at what is
      // really under the pointer when a page arrives and when scrolling stops, and hide what no longer belongs
      let px = -1,
        py = -1,
        settleT: ReturnType<typeof setTimeout> | undefined
      on(window, 'pointermove', ((e: PointerEvent) => {
        px = e.clientX
        py = e.clientY
      }) as EventListener)
      const settle = () => {
        const el = px < 0 ? null : document.elementFromPoint(px, py)
        if (!el?.closest(sel)) gsap.to(cur, { scale: 0, opacity: 0, duration: 0.3, overwrite: 'auto' })
        if (!el?.closest('a[data-hov]')) gsap.to(hov, { opacity: 0, scale: 0.8, duration: 0.3, overwrite: 'auto' })
      }
      on(document, 'cs:page', settle)
      on(window, 'scroll', () => {
        clearTimeout(settleT)
        settleT = setTimeout(settle, 160)
      }, { passive: true })
    }
    if (G) offs.push(era.once(st.lenis))
    // sheet close for picture pins on phones
    on(document, 'click', ((e: MouseEvent) => {
      if ((e.target as Element).closest('[data-close-sheet]')) era.closeSheet()
    }) as EventListener)

    // links: same-page anchors scroll, other pages get the arch wipe
    on(document, 'click', ((e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]')
      if (!a) return
      if (a.hasAttribute('data-wa')) dispatchEvent(new CustomEvent('cs:prefill', { detail: { via: 'WhatsApp' } }))
      else if (a.dataset.ask !== undefined || a.dataset.via) dispatchEvent(new CustomEvent('cs:prefill', { detail: { msg: a.dataset.ask, via: a.dataset.via } }))
      if (a.target || a.hasAttribute('download') || a.hasAttribute('data-no-wipe')) return
      const raw = a.getAttribute('href') ?? ''
      if (raw === '#enquire' && !a.closest('#emod')) {
        e.preventDefault()
        openM(false, false)
        dispatchEvent(new CustomEvent('cs:open-enquire'))
        return
      }
      if (raw === '#top') {
        e.preventDefault()
        scrollTop(false)
        return
      }
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin) return
      if (/^\/(api|admin)\b/.test(url.pathname)) return
      // each language is its own build: changing language is a full page load
      if (localeOf(url.pathname) !== LOCALE) return
      const samePage = norm(url.pathname) === norm(location.pathname)
      if (samePage) {
        if (url.hash) {
          const el = document.getElementById(decodeURIComponent(url.hash.slice(1)))
          if (el) {
            e.preventDefault()
            openM(false, false)
            scrollToEl(el)
          }
        } else if (url.search === location.search) {
          e.preventDefault()
          openM(false, false)
          scrollTop(false)
        }
        return
      }
      e.preventDefault()
      go(url.pathname + url.search, url.hash ? url.hash.slice(1) : null)
    }) as EventListener)
    // warm the next page while the pointer approaches
    on(document, 'pointerover', ((e: PointerEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="/"]')
      if (a && !a.dataset.pf) {
        a.dataset.pf = '1'
        const path = a.getAttribute('href')!
        // the router adds the language itself
        if (localeOf(path) === LOCALE) router.prefetch(bare(path))
      }
    }) as EventListener)

    // intro: the sun-on-sea seal draws itself (its circle, the waves, the sun rising out of the sea, the rays fanning
    // out, the lettering) while CAVO rises and Sol writes itself; the island's light then plays inside the emblem's circle with
    // the emblem's lines turned to light; the circle flies down and opens into the hero's arch, CAVO Sol lands as the
    // hero's wordmark and the emblem settles into the header seal (inner pages: the stage lifts away like a curtain).
    // The first visit in a session gets the whole sequence (about 7.5 s; a tap, a click or a key plays the rest five
    // times faster); later full loads get a short version.
    const L = $('loader')
    if (L) {
      if (!G) L.remove()
      else intro(L, document.documentElement.classList.contains('seen'))
    }
    function intro(L: HTMLElement, short: boolean) {
      st.lenis?.stop()
      const hold = (e: Event) => e.preventDefault()
      addEventListener('touchmove', hold, { passive: false })
      addEventListener('wheel', hold, { passive: false })
      const lem = $('lem') as unknown as SVGSVGElement
      const word = $('lword') as unknown as SVGSVGElement
      const win = $('lwin')!
      const skip = $('lskip')
      const sub = $('lsub')!,
        rule = $('lrule')!,
        num = $('lnum')!
      const side = [$('lk1')!, $('lk2')!]
      const phs = [...win.querySelectorAll<HTMLImageElement>('.l-ph')]
      // a link that leads to a part of the page (the form, say) does not end in the arch at its top: the stage lifts as on the inner pages
      const hero = asked() ? null : document.querySelector<HTMLElement>('#main #heroimg')
      const frame = hero?.closest<HTMLElement>('.heroframe') ?? null
      const giant = document.querySelector<HTMLElement>('#main .giant')
      // the emblem's sun, rays and waves (its clipped group) and the seal's turning lettering
      const inner = lem.querySelector<SVGGElement>('.e-g > g')
      const turn = lem.querySelector<SVGGElement>('.sl-turn')
      const waves = lem.querySelectorAll('.e-wave')
      const sunC = getComputedStyle(document.documentElement).getPropertyValue('--sun').trim() || '#ef7f3e'
      // the last picture in the circle is the hero's own, so the window lands on exactly what the page shows
      const heroPic = () => hero?.querySelector<HTMLImageElement>(hero.classList.contains('dusk') || duskNow() ? '.hi-dusk' : '.hi-day') ?? null
      const last = document.createElement('img')
      last.className = 'l-ph'
      last.alt = ''
      const tl = gsap.timeline({ paused: short }) // the short one starts at the foot of this function, once the page behind is built
      let t = 0.35 // when the stage leaves
      let land: () => void = () => void document.dispatchEvent(new CustomEvent('cs:page')) // the page's own first words come in (see behind())
      // the door around the name: its line is written in pixels, so it stays a true arch at any size
      const door = $('ldoor') as unknown as SVGSVGElement | null
      const dline = door?.querySelector('path') ?? null
      const dfeet = door ? [...door.querySelectorAll('circle')] : []
      const doorShape = (w: number, h: number) => {
        dline?.setAttribute('d', doorLine(w, h))
        dfeet[0]?.setAttribute('cx', '0.5')
        dfeet[1]?.setAttribute('cx', String(w - 0.5))
        for (const c of dfeet) c.setAttribute('cy', String(h))
      }
      if (door) {
        const b = door.getBoundingClientRect()
        doorShape(b.width, b.height)
      }
      // the sea's drift and the lettering's turn run on their own (killing a tween inside the playing timeline from
      // one of its own callbacks makes the timeline fire that callback twice)
      let drift: gsap.core.Tween | null = null,
        spin: gsap.core.Tween | null = null

      // a tap, a click or a key plays the rest five times faster (every tween, so the whole sequence keeps its shape)
      let fast = false
      const hurry = () => {
        if (fast) return
        fast = true
        gsap.globalTimeline.timeScale(5)
        // the door draws itself without gsap
        for (const a of L.getAnimations?.({ subtree: true }) ?? []) a.playbackRate = 5
      }
      L.addEventListener('pointerdown', hurry)
      addEventListener('keydown', hurry)
      const slowAgain = setTimeout(() => gsap.globalTimeline.timeScale(1), 15000)

      if (!short) {
        for (const im of phs) im.src = im.dataset.src!
        // everything starts hidden, then the stage shows
        const draw = era.drawEmblem(lem)
        const write = era.writeWord(word)
        era.chars(side, 'initial')
        era.blocks([sub, num], 'initial')
        gsap.set(rule, { scaleX: 0 })
        if (skip) gsap.set(skip, { opacity: 0 })
        L.classList.add('on')
        const P0 = 3.0,
          GAP = 0.38,
          SHOT = 0.85
        const shots = hero ? [...phs, last] : phs
        t = P0 + (shots.length - 1) * GAP + SHOT + 0.15
        tl.add(draw, 0.15)
          .add(write, 1.85)
          .add(() => {
            era.chars(side, 'reveal', 0)
            era.blocks([sub, num], 'reveal', 0.2)
          }, 2.35)
          .fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'csOut' }, 2.5)
        if (skip) tl.fromTo(skip, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'csOut' }, 1.2)
        // the sea keeps moving and the lettering turns slowly while the stage is up
        tl.add(() => {
          drift = gsap.to(waves, { x: (i: number) => (i % 2 ? 1.4 : -1.4), duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.22 })
        }, 2.0)
        if (turn) tl.add(() => void (spin = gsap.fromTo(turn, { rotation: 0, svgOrigin: '0 0' }, { rotation: -28, duration: t, ease: 'none' })), 1.5)
        // the counter
        const o = { v: 0 }
        tl.to(o, { v: 100, duration: t - 0.5, ease: 'csLoad', onUpdate: () => void (num.textContent = String(Math.round(o.v))) }, 0.2)
        // the pictures play inside the emblem's circle, each rising like water filling a window; the emblem's
        // lines turn to light over them
        if (hero)
          tl.add(() => {
            const pic = heroPic()
            if (pic) {
              last.src = pic.currentSrc || pic.src
              win.append(last)
            }
          }, P0 + (shots.length - 2) * GAP)
        shots.forEach((im, i) =>
          tl.fromTo(im, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.3 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: SHOT, ease: 'csInOut', immediateRender: false }, P0 + i * GAP),
        )
        tl.add(() => L.classList.add('lit'), P0 + 0.25)
        // it has counted to 100 and shows the page's own picture: a moment's rest, in which the page behind is built
        tl.add(() => {
          const all = [tl, drift, spin]
          for (const a of all) a?.pause()
          rest(() => {
            for (const a of all) a?.play()
          })
        }, t - 0.36)
        tl.add(() => {
          era.chars(side, 'hide', 0)
          era.blocks([sub, num, rule], 'hide', 0)
          if (skip) gsap.to(skip, { opacity: 0, duration: 0.3 })
        }, t - 0.35)
      } else {
        // a later full load in the same visit: the seal and the name are already there, the page's own picture
        // opens in the circle and it lands
        L.classList.add('on')
        const pic = heroPic()
        if (pic) {
          last.src = pic.currentSrc || pic.src
          win.append(last)
          L.classList.add('lit')
          tl.fromTo(last, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.3 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.75, ease: 'csInOut' }, 0.1)
          t = 0.8
        }
        tl.add(() => era.blocks([sub, rule], 'hide', 0), t - 0.25)
      }

      const done = () => {
        removeEventListener('touchmove', hold)
        removeEventListener('wheel', hold)
        removeEventListener('keydown', hurry)
        clearTimeout(slowAgain)
        gsap.globalTimeline.timeScale(1)
        L.remove()
        st.lenis?.start()
        settle()
      }
      // the header waits for the seal
      const seal = document.querySelector<SVGElement>('#hdr .hs-mark')
      const ring = document.querySelector('#hdr .hseal .badge-ring')
      const hdrItems = document.querySelectorAll('#hdr .hr > *, #hdr .snd-btn')
      if (seal) gsap.set(seal, { opacity: 0 })
      if (ring) gsap.set(ring, { opacity: 0, scale: 0.7 })
      gsap.set(hdrItems, { opacity: 0 })

      // the emblem leaves the stage and settles into the turning seal at the top-left: the lettering hands over to
      // the header's own ring, the lines go back to sun orange, and the header writes itself in
      const toSeal = (dur: number) => {
        const a = lem.getBoundingClientRect()
        const c0 = inner ? getComputedStyle(inner).color : ''
        document.body.append(lem)
        gsap.set(lem, { position: 'fixed', left: a.left, top: a.top, width: a.width, height: a.height, zIndex: 52, margin: 0, pointerEvents: 'none', '--lw': '1.25px', '--sl-ink': '#1b140f' })
        if (inner) gsap.fromTo(inner, { color: c0 }, { color: sunC, duration: 0.45, ease: 'csOut' })
        drift?.kill()
        spin?.kill()
        gsap.to(waves, { x: 0, duration: dur, ease: 'csInOut' })
        if (turn) gsap.to(turn, { opacity: 0, scale: 1.12, svgOrigin: '0 0', duration: dur * 0.45, ease: 'csOut' })
        if (ring) gsap.to(ring, { opacity: 1, scale: 1, duration: 1.1, ease: 'csOut', delay: dur * 0.6 })
        gsap.fromTo(hdrItems, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.8, ease: 'csOut', stagger: 0.08, delay: dur * 0.55 })
        if (!seal) return void gsap.to(lem, { opacity: 0, duration: 0.6, onComplete: () => lem.remove() })
        const b = seal.getBoundingClientRect()
        gsap.to(lem, {
          x: b.left + b.width / 2 - (a.left + a.width / 2),
          y: b.top + b.height / 2 - (a.top + a.height / 2),
          // the seal's circle is 100 of its 160 units, the header emblem's 100 of 104
          scale: (b.width * 160) / (104 * a.width),
          '--lw': '1px',
          transformOrigin: '50% 50%',
          duration: dur,
          ease: 'csInOut',
          onComplete: () => {
            gsap.set(seal, { opacity: 1 })
            lem.remove()
          },
        })
      }
      // the intro's CAVO Sol becomes the hero's: it flies to its place and grows to its size
      const flyWord = (dur: number) => {
        const to = giant?.querySelector<SVGSVGElement>('.wmk')
        if (!giant || !to) return void gsap.to(word, { opacity: 0, y: -24, duration: 0.6, ease: 'csIn' })
        const a = word.getBoundingClientRect(),
          b = to.getBoundingClientRect()
        // its place on the stage stays empty: the door is as wide as the name, and the small line under it would move up
        const gap = document.createElement('i')
        gap.style.cssText = `display:block;width:${a.width}px;height:${a.height}px;margin-top:${getComputedStyle(word).marginTop}`
        word.before(gap)
        document.body.append(word)
        word.classList.add('l-wfly')
        gsap.set(word, { left: a.left, top: a.top, width: a.width, height: a.height, '--wc': '#1b140f' })
        gsap.set(to, { visibility: 'hidden' })
        gsap.to(word, {
          x: b.left - a.left,
          y: b.top - a.top,
          scale: b.width / a.width,
          '--wc': '#111111',
          duration: dur,
          ease: 'csInOut',
          onComplete: () => {
            gsap.set(to, { clearProps: 'visibility' })
            word.remove()
          },
        })
      }

      // the door opens: its line grows into the hairline around the hero's arch, where the page's own line takes over
      const flyDoor = (dur: number) => {
        if (!door || !dline) return
        if (!frame) return void gsap.to(door, { opacity: 0, duration: 0.6, ease: 'csIn' })
        const a = door.getBoundingClientRect(),
          f = frame.getBoundingClientRect()
        const g = Math.abs(parseFloat(getComputedStyle(frame, '::before').left)) || 8
        const o = { x: a.left, y: a.top, w: a.width, h: a.height }
        const put = () => {
          gsap.set(door, { left: o.x, top: o.y, width: o.w, height: o.h })
          doorShape(o.w, o.h)
        }
        document.body.append(door)
        door.classList.add('l-dfly')
        put()
        gsap.to(o, {
          x: f.left - g,
          y: f.top - g,
          w: f.width + 2 * g,
          h: f.height + g,
          duration: dur,
          ease: 'csInOut',
          onUpdate: put,
          onComplete: () => void gsap.to(door, { opacity: 0, duration: 0.9, delay: 0.5, ease: 'csOut', onComplete: () => door.remove() }),
        })
      }

      if (hero) {
        // the circle flies down and opens into the hero's arch (every corner written out in pixels at both ends)
        tl.add(() => {
          const a = win.getBoundingClientRect(),
            b = hero.getBoundingClientRect()
          const rx = innerWidth / 2,
            r0 = a.width / 2,
            r1 = rx * Math.min(1, b.width / (2 * rx), b.height / rx)
          toSeal(1.4)
          flyWord(1.45)
          flyDoor(1.5)
          win.classList.add('l-fly')
          document.body.append(win)
          gsap.set(hero, { visibility: 'hidden' })
          const dn = hero.querySelector('.dn')
          gsap.to(L, { backgroundColor: 'rgba(255,255,255,0)', duration: 0.9, delay: 0.35, ease: 'csOut' })
          gsap.fromTo(
            win,
            { left: a.left, top: a.top, width: a.width, height: a.height, borderTopLeftRadius: r0, borderTopRightRadius: r0, borderBottomRightRadius: r0, borderBottomLeftRadius: r0 },
            {
              left: b.left,
              top: b.top,
              width: b.width,
              height: b.height,
              borderTopLeftRadius: r1,
              borderTopRightRadius: r1,
              borderBottomRightRadius: 0,
              borderBottomLeftRadius: 0,
              duration: 1.5,
              ease: 'csInOut',
              onComplete: () => {
                gsap.set(hero, { clearProps: 'visibility' })
                win.remove()
                frame?.classList.add('lit')
                if (dn) gsap.from(dn, { opacity: 0, y: 12, duration: 0.8, ease: 'csOut' })
                done()
              },
            },
          )
          gsap.delayedCall(0.5, () => land())
        }, t)
      } else {
        // inner pages: the emblem goes to the header, the name and the circle fade and the stage lifts like a curtain
        tl.add(() => toSeal(1.2), t)
          .to(win, { opacity: 0, scale: 0.92, duration: 0.6, ease: 'csIn' }, t)
          .to(word, { opacity: 0, y: -30, duration: 0.6, ease: 'csIn' }, t)
          .to(door ? [door] : [], { opacity: 0, duration: 0.5, ease: 'csIn' }, t)
          .fromTo(L, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'csInOut', immediateRender: false }, t + 0.2)
          .add(() => land(), t + 0.45)
          .add(done)
      }
      try {
        sessionStorage.setItem('cs-intro', '1')
      } catch {}

      if (hero) giant?.setAttribute('data-landed', '') // its wordmark is the one that flies in
      if (short) {
        // whoever has waited longer than most sees the picture rise from further on, so that nobody waits longer for the page
        const began = performance.now()
        const faces = Promise.race([document.fonts?.ready, new Promise((go) => setTimeout(go, 1200))])
        void faces.then(() => rest(() => void tl.play(Math.max(0, (performance.now() - began) / 1000 - 0.4), false)))
      }
      // Building the page takes a fast computer a quarter of a second and a slow phone two, and everything stands still meanwhile. It used
      // to happen in the middle of the flight. Now it happens while the stage rests: before the short opening, at the end of the long one.
      function rest(then: () => void) {
        const painted = (go: () => void) => void requestAnimationFrame(() => requestAnimationFrame(go))
        painted(() => {
          try {
            land = behind()
          } finally {
            requestAnimationFrame(then)
          }
        })
      }
    }
    /** Builds the page and keeps back whatever would start at once (the words of the first screen, coming in): that starts when the
     *  function it returns is called. */
    function behind() {
      const before = new Set(gsap.globalTimeline.getChildren(false))
      build(true)
      const goal = asked()
      if (goal) {
        st.lenis?.resize()
        scrollToEl(goal, true)
        ScrollTrigger.update()
      }
      const kept = gsap.globalTimeline.getChildren(false).filter((a) => !before.has(a) && !a.paused())
      for (const a of kept) a.pause()
      return () => {
        for (const a of kept) a.play()
        document.dispatchEvent(new CustomEvent('cs:page'))
      }
    }

    // Every page is measured once it is built. When its last picture and typeface are in, it is measured again, but only if they have
    // moved something: measuring holds everything still for a moment, and by itself ScrollTrigger would do it in the middle of the opening
    ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,resize' })
    const size = () => [root, ...document.querySelectorAll('#main .hs-track, #pin .strip, #main .wl-row')].map((e) => `${e.scrollWidth} ${e.scrollHeight}`).join()
    let sized = ''
    const note = () => void (sized = size())
    ScrollTrigger.addEventListener('refresh', note)
    offs.push(() => ScrollTrigger.removeEventListener('refresh', note))
    function settle() {
      if (document.readyState === 'complete' && !document.getElementById('loader') && sized && sized !== size()) ScrollTrigger.refresh()
    }
    on(window, 'load', settle)
    return () => offs.forEach((f) => f())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ---------- every page ---------- */
  useEffect(() => {
    const st = s.current
    if (first.current) {
      first.current = false
      // the opening builds the page itself, and goes to the part of it that a link asked for: before the held scenes are measured,
      // everything under them lies far too high
      if (document.getElementById('loader') && st.G) return
      build()
      const goal = asked()
      if (goal) setTimeout(() => scrollToEl(goal, true), 400)
      return
    }
    // arrived through the wipe, or the browser's back and forward buttons
    const back = st.pop && !st.navTo
    st.pop = false
    st.here = location.pathname + location.search
    if (!back) scrollTop(true)
    requestAnimationFrame(() => {
      // the logo in the wipe finishes drawing (about 0.9 s) before the wipe lifts and the page starts its entrance
      const wait = st.navTo && st.G && st.drawn ? Math.max(0, 0.9 - (performance.now() - st.drawn) / 1000) : 0
      st.drawn = 0
      if (wait > 0.02) gsap.delayedCall(wait, arrive)
      else arrive()
    })
    function arrive() {
      if (back) document.getElementById('main')!.style.visibility = ''
      build()
      if (back) {
        // the page is laid out again (pinned sections change its height), then put back where it was left
        const y = spots()[st.here] ?? 0
        ScrollTrigger.refresh()
        // Lenis measures the page a moment later on its own; without this a long page came back cut short
        st.lenis?.resize()
        if (st.lenis) st.lenis.scrollTo(y, { immediate: true, force: true })
        else window.scrollTo(0, y)
        ScrollTrigger.update()
      }
      const hash = st.hash
      st.hash = null
      const w = document.getElementById('wipe')!
      if (st.navTo && st.G) {
        st.navTo = null
        st.G.timeline({
          onComplete: () => {
            st.busy = false
            if (st.pending) {
              const q = st.pending
              st.pending = null
              go(q, null)
            }
          },
        })
          .to(w.querySelector('.wm'), { opacity: 0, duration: 0.25 })
          // every clip shape is written out in full (4 insets, 4 radii, same units) at both ends: GSAP pairs the numbers in order,
          // and a shape read back from the browser comes shortened, which bent the arch wipe into a rectangle
          .fromTo(w, { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)' }, { clipPath: 'inset(0% 0% 100% 0% round 0vw 0vw 50vw 50vw)', duration: 0.8, ease: WIPE, immediateRender: false })
          .set(w, { clipPath: 'inset(100% 0% 0% 0% round 50vw 50vw 0vw 0vw)' })
      } else {
        st.navTo = null
        st.busy = false
      }
      if (hash) setTimeout(() => { const el = document.getElementById(hash); if (el) scrollToEl(el, true) }, 120)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  /* ---------- helpers (closures over refs) ---------- */
  function scrollTop(instant: boolean) {
    const st = s.current
    if (st.lenis) st.lenis.scrollTo(0, { immediate: instant, duration: 1.2 })
    if (instant || !st.lenis) window.scrollTo({ top: 0, behavior: instant || st.reduce ? 'auto' : 'smooth' })
  }
  function scrollToEl(el: HTMLElement, instant = false) {
    const st = s.current
    // the room for the header comes from scroll-padding-top (site.css), which Lenis reads as the browsers do
    if (st.lenis) st.lenis.scrollTo(el, { immediate: instant, force: instant, duration: 1.4 })
    else el.scrollIntoView({ behavior: instant || st.reduce ? 'auto' : 'smooth' })
  }

  function go(href: string, hash: string | null) {
    const st = s.current
    ;(window as unknown as { __closeMenu?: () => void }).__closeMenu?.()
    if (st.busy) {
      st.pending = href
      return
    }
    st.busy = true
    st.hash = hash
    // where the visitor is now, read before the motion layer hands the page back (that changes its height)
    const left = scrollY
    const nav = () => {
      st.ctx?.revert()
      st.ctx = null
      st.navTo = href
      st.pop = false
      keepSpot(location.pathname + location.search, left)
      router.push(bare(href), { scroll: false })
      // if the page never arrives, fall back to a normal load
      const target = norm(href.split('?')[0])
      setTimeout(() => {
        if (st.navTo === href && norm(location.pathname) !== target) location.href = href + (hash ? '#' + hash : '')
      }, 6000)
    }
    if (!st.G) {
      nav()
      return
    }
    const w = document.getElementById('wipe')!
    // the wipe names where you are going
    const to = document.getElementById('wto')
    if (to) to.textContent = places[norm(bare(href.split('?')[0]))] ?? ''
    // the pointer's picture and bubble don't follow you onto the next page
    st.G.to(['#hov', '#cur'], { opacity: 0, scale: 0.8, duration: 0.25, overwrite: true })
    era.hideVisible(document.getElementById('main')!)
    const wt = st.G.timeline({ delay: 0.15 })
      .fromTo(w, { clipPath: 'inset(100% 0% 0% 0% round 50vw 50vw 0vw 0vw)' }, { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)', duration: 0.8, ease: WIPE })
      .fromTo(w.querySelector('.wm'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4 }, '-=.4')
    if (to?.textContent) wt.fromTo(to, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: 'csOut' }, '-=.25')
    wt
      .add(() => {
        const wm = w.querySelector('.w-mark'),
          ww = w.querySelector('.w-word')
        if (wm) era.drawEmblem(wm).timeScale(2.8)
        if (ww) era.writeWord(ww).timeScale(2.6)
        st.drawn = performance.now()
      }, '<')
      .add(nav)
  }

  /** `quiet`: behind the opening, which says itself when the page is there (cs:page) */
  function build(quiet = false) {
    const st = s.current
    const G = st.G
    const root = document.getElementById('main')!
    const cur = document.getElementById('cur')
    if (G && cur) G.set(cur, { scale: 0, opacity: 0 })
    st.ctx?.revert()
    st.ctx = null
    if (!quiet) document.dispatchEvent(new CustomEvent('cs:page'))
    if (!G) return
    st.ctx = gsap.context(() => {
      const split = (el: Element) => SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'line', aria: era.ariaFor(el) })
      // the giant wordmark: CAVO rises, Sol writes itself
      // (not when the intro has just flown its own wordmark into it)
      for (const w of root.querySelectorAll('.giant')) {
        if (w.hasAttribute('data-landed')) {
          w.removeAttribute('data-landed')
          continue
        }
        const svg = w.querySelector('.wmk')
        if (svg) era.writeWord(svg, { delay: 0.2 })
      }
      // project lockups: arch draws open, name rises
      for (const l of root.querySelectorAll('.lockup')) {
        const t = { trigger: l, start: 'top 88%' }
        G.from(l.querySelector('svg'), { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: EO, scrollTrigger: t })
        G.from(l.querySelectorAll('.t5,.t5s'), { y: 30, opacity: 0, duration: 1, ease: EO, stagger: 0.12, scrollTrigger: t })
      }
      // Era layer: letter, line, block and picture reveals, parallax, colour switching, pinned sections
      era.page(root, st.lenis)
      // statements set as a reveal: masked lines
      for (const h of root.querySelectorAll('.rv')) {
        const sp = split(h)
        G.from(sp.lines, { yPercent: 105, duration: 1, ease: EO, stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 88%' } })
      }
      // statements: words light up as you read down
      for (const stmt of root.querySelectorAll('.statement:not(.rv)')) {
        const sp = SplitText.create(stmt, { ...era.WORDS, type: 'words', wordsClass: 'word', aria: era.ariaFor(stmt) })
        G.to(sp.words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: stmt, start: 'top 88%', end: 'top 42%', scrub: true } })
        // our emblem stands in for the sun: it draws itself as the line reaches it, then its sea keeps moving gently
        for (const m of stmt.querySelectorAll('.disc-m')) {
          era.drawEmblem(m, { scrollTrigger: { trigger: m, start: 'top 80%' } })
          G.to(m.querySelectorAll('.e-wave'), {
            x: (i: number) => (i % 2 ? 1.4 : -1.4),
            duration: 2.4,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            stagger: 0.22,
            scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' },
          })
        }
      }
      // arch windows open from a narrow arch as they scroll in, picture drifts inside (the hero is already open: the intro lands on it)
      for (const a of root.querySelectorAll('.ph.arch:not(.heroimg),.ph.archs')) {
        // a render keeps its whole building in view: a shallower dome (same shape as .cgi-hero in more.css)
        const dome = a.classList.contains('cgi-hero') ? '50% 50% 0% 0% / 26% 26% 0% 0%' : '50vw 50vw 0 0'
        G.fromTo(a, { clipPath: `inset(26% 24% 0% 24% round ${dome})` }, {
          clipPath: `inset(0% 0% 0% 0% round ${dome})`,
          ease: 'none',
          scrollTrigger: { trigger: a, start: 'top 95%', end: 'top 35%', scrub: 0.6 },
        })
        // its caption stays inside the opening: on an upright tablet the page starts with the arch half open
        const cap = a.querySelector('.cgi-hero>.mood-cap')
        if (cap) G.fromTo(cap, { x: () => (a.clientWidth > 600 ? DIR * a.clientWidth * 0.24 : 0) }, { x: 0, ease: 'none', scrollTrigger: { trigger: a, start: 'top 95%', end: 'top 35%', scrub: 0.6, invalidateOnRefresh: true } })
        const img = a.querySelector('.img')
        if (img) G.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: a, start: 'top bottom', end: 'bottom top', scrub: true } })
      }

      // the hero sun sets as you scroll away
      const sh = root.querySelector('.sunh')
      if (sh) {
        G.from(sh, { yPercent: 80, opacity: 0, duration: 2, ease: EO, delay: 0.4 })
        G.to(sh, { yPercent: 160, ease: 'none', scrollTrigger: { trigger: '.heroimg', start: 'top top', end: 'bottom top', scrub: true } })
      }
      // rows, facts, lists
      for (const g of root.querySelectorAll('.rows,.facts,.nums,.idx,.am,.dist')) G.fromTo(g.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: EO, stagger: 0.06, clearProps: 'opacity,transform', scrollTrigger: { trigger: g, start: 'top 88%' } })
      for (const g of document.querySelectorAll('footer .fcols')) G.fromTo(g.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: EO, stagger: 0.06, clearProps: 'opacity,transform', scrollTrigger: { trigger: g, start: 'top 92%' } })
      // payment ticks and the reservation percentage
      for (const t of root.querySelectorAll('.ticks')) G.from(t.children, { scaleY: 0, duration: 0.8, ease: EO, stagger: 0.035, scrollTrigger: { trigger: t, start: 'top 90%' } })
      for (const b of root.querySelectorAll<HTMLElement>('.pay b[data-pct]')) {
        const o = { v: 0 },
          end = Number(b.dataset.pct)
        G.to(o, { v: end, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: b, start: 'top 90%' }, onUpdate: () => { b.textContent = Math.round(o.v) + '%' } })
      }
      // counters
      for (const n of root.querySelectorAll<HTMLElement>('[data-n]')) {
        const o = { v: 0 },
          end = Number(n.dataset.n)
        G.to(o, { v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: n, start: 'top 90%' }, onUpdate: () => { n.textContent = String(Math.round(o.v)) } })
      }
      // pinned horizontal gallery (on a phone too: the page's scroll moves it sideways)
      const pin = root.querySelector<HTMLElement>('#pin')
      if (pin) {
        pin.classList.add('pin--on')
        const strip = pin.querySelector<HTMLElement>('.strip')!
        const count = pin.querySelector<HTMLElement>('.count')
        const n = strip.children.length
        const dist = () => Math.max(0, strip.scrollWidth - pin.clientWidth + 40) // nothing to move where all the pictures fit in
        G.to(strip, {
          x: () => -DIR * dist(),
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            start: 'top top',
            end: () => '+=' + dist(),
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (s) => {
              if (count) count.textContent = String(Math.min(n, 1 + Math.floor(s.progress * n))).padStart(2, '0') + ' / ' + String(n).padStart(2, '0')
            },
          },
        })
        for (const f of strip.querySelectorAll('figure')) G.from(f, { opacity: 0, y: 60, duration: 1, ease: EO, scrollTrigger: { trigger: pin, start: 'top 80%' } })
        // the strip no longer scrolls on its own: Previous and Next move the page to the neighbouring picture
        strip.dataset.cur = tr('Scroll')
        const slide = (d: number) => {
          const at = ScrollTrigger.getAll().find((x) => x.trigger === pin && x.pin)
          if (!at || n < 2) return
          const k = Math.max(0, Math.min(n - 1, Math.round(at.progress * (n - 1)) + d))
          const y = at.start + (k / (n - 1)) * (at.end - at.start)
          if (st.lenis) st.lenis.scrollTo(y, { duration: 1.2 })
          else scrollTo({ top: y, behavior: 'smooth' })
        }
        const bs = pin.querySelectorAll<HTMLButtonElement>('.snav button')
        bs.forEach((b, j) => b.addEventListener('click', () => slide(j ? 1 : -1)))
      }
      for (const f of root.querySelectorAll('.strip:not(#pin .strip) figure')) G.from(f, { y: 40, opacity: 0, duration: 1, ease: EO, scrollTrigger: { trigger: f, start: 'top 92%' } })
      for (const g of root.querySelectorAll('.pics')) G.from(g.children, { y: 40, opacity: 0, duration: 1, ease: EO, stagger: 0.08, scrollTrigger: { trigger: g, start: 'top 88%' } })
      for (const g of root.querySelectorAll('.chap>div')) G.from(g.children, { y: 50, opacity: 0, duration: 1, ease: EO, stagger: 0.12, scrollTrigger: { trigger: g, start: 'top 85%' } })
      // fromTo + clearProps: these rows also dim on hover (CSS opacity), so the tween must end at 1 and hand back to CSS
      for (const g of root.querySelectorAll('.team,.fam,.princ,.plist,.faq,.cgrid,.jgrid')) G.fromTo(g.children, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: EO, stagger: 0.07, clearProps: 'opacity,transform', scrollTrigger: { trigger: g, start: 'top 88%' } })
      // footer signature: the seal draws itself (the sun rises, the lettering arrives) and CAVO Sol writes itself
      const fm = document.querySelector('.fb-mark')
      if (fm) era.drawEmblem(fm, { scrollTrigger: { trigger: fm, start: 'top 95%' } })
      const fw = document.querySelector('.fwm .wmk')
      if (fw) era.writeWord(fw, { delay: 0.3, scrollTrigger: { trigger: fw, start: 'top 95%' } })
      const eh = document.querySelectorAll('#enquire h2')
      era.chars(eh, 'initial')
      if (eh.length) ScrollTrigger.create({ trigger: eh[0], start: 'top bottom', once: true, onEnter: () => era.chars(eh, 'reveal') })
    })
    ScrollTrigger.refresh()
  }

  return null
}
