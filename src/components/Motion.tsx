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
  hash: string | null
  reduce: boolean
  fine: boolean
  G: typeof gsap | null
}

export function Motion() {
  const router = useRouter()
  const pathname = usePathname()
  const s = useRef<S>({
    lenis: null,
    ctx: null,
    busy: false,
    pending: null,
    navTo: null,
    hash: null,
    reduce: false,
    fine: false,
    G: null,
  })
  const first = useRef(true)

  /* ---------- once ---------- */
  useEffect(() => {
    const st = s.current
    const $ = (id: string) => document.getElementById(id)
    st.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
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
      hdr.classList.toggle('hide', y > last && y > 300 && !document.body.classList.contains('menu-on') && !document.documentElement.classList.contains('locked'))
      last = y
    }
    on(window, 'scroll', onScroll, { passive: true })
    onScroll()

    // menu
    const menu = $('menu')!,
      mopen = $('mopen')!,
      mclose = $('mclose')!
    const openM = (o: boolean, refocus = true) => {
      if (menu.classList.contains('on') === o) return
      menu.classList.toggle('on', o)
      document.body.classList.toggle('menu-on', o)
      mopen.setAttribute('aria-expanded', String(o))
      if (st.lenis) {
        if (o) st.lenis.stop()
        else st.lenis.start()
      }
      if (o) {
        if (G) {
          G.fromTo('#menu nav a', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: 'csOut', stagger: 0.05, delay: 0.2 })
          era.chars(menu.querySelectorAll('nav .ml'), 'reveal', 0.25)
          era.blocks(menu.querySelectorAll('.bot > *'), 'reveal', 0.5)
        }
        setTimeout(() => mclose.focus(), 50)
      } else if (refocus) mopen.focus()
    }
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
      const sel = '[data-cur],.feat .ph,.heroimg'
      on(document, 'pointerover', ((e: PointerEvent) => {
        const t = (e.target as Element).closest<HTMLElement>(sel)
        if (t) {
          cur.textContent = t.dataset.cur || (t.closest('.feat') ? 'View' : 'Scroll')
          gsap.to(cur, { scale: 1, opacity: 1, duration: 0.4, ease: EO })
        }
        const r = (e.target as Element).closest('a.prow')
        if (r) gsap.to(hov, { opacity: 1, scale: 1, duration: 0.5, ease: EO })
      }) as EventListener)
      on(document, 'pointerout', ((e: PointerEvent) => {
        const t = (e.target as Element).closest(sel)
        if (t && !t.contains(e.relatedTarget as Node)) gsap.to(cur, { scale: 0, opacity: 0, duration: 0.3 })
        const r = (e.target as Element).closest('a.prow')
        if (r && !r.contains(e.relatedTarget as Node)) gsap.to(hov, { opacity: 0, scale: 0.8, duration: 0.3 })
      }) as EventListener)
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
        router.prefetch(a.getAttribute('href')!)
      }
    }) as EventListener)

    // intro: the name and a count on ink, then an arch opens from below and dives through to the page.
    // First visit in a session gets the whole sequence; later full loads get the arch only.
    const L = $('loader')
    const html = document.documentElement
    if (L) {
      if (!G) {
        L.remove()
      } else {
        const short = html.classList.contains('seen')
        st.lenis?.stop()
        const big = innerWidth >= 992
        const w0 = big ? '24vw' : '44vw',
          w1 = big ? '36vw' : '62vw'
        const hero = document.querySelector('#main .heroimg, #main .phero .ph')
        if (hero) gsap.set(hero, { scale: big ? 0.8 : 1.1, transformOrigin: 'center top' })
        const tl = gsap.timeline({
          onComplete: () => {
            L.remove()
            st.lenis?.start()
          },
        })
        tl.set(L, { '--aw': w0, '--ay': '104vh' })
        if (!short) {
          const lem = $('lem')!
          const o = { v: 0 }
          tl.add(() => {
            for (const p of lem.querySelectorAll<SVGPathElement>('path[fill="none"]')) {
              const len = p.getTotalLength()
              gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' })
            }
            gsap.from(lem.querySelectorAll('line'), { scaleX: 0, transformOrigin: '0 50%', duration: 0.7, ease: EO, stagger: 0.025, delay: 0.2 })
            gsap.from(lem.querySelector('circle'), { y: 30, opacity: 0, duration: 1, ease: EO, delay: 0.45 })
            era.chars([$('lt')!], 'reveal', 0.3)
            era.chars([$('lk1')!, $('lk2')!], 'reveal', 0.5)
            era.blocks([$('lsub')!], 'reveal', 0.7)
            gsap.fromTo(L.querySelector('.l-decor'), { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 2.4, ease: 'csOut' })
          })
            .to(o, {
              v: 100,
              duration: 2.4,
              ease: 'csLoad',
              onUpdate: () => {
                $('lnum')!.textContent = String(Math.round(o.v))
                $('prog')!.style.width = o.v + '%'
              },
            }, 0.2)
            .add(() => {
              era.chars([$('lt')!, $('lk1')!, $('lk2')!], 'hide', 0)
              era.blocks([$('lsub')!, L.querySelector('.ln')!, $('lnum')!], 'hide', 0)
              gsap.to(lem, { opacity: 0, y: -20, duration: 0.4, ease: 'csIn' })
            })
            .to({}, { duration: 0.35 })
        } else {
          tl.set(L.querySelectorAll('.lk,.ln,.num'), { display: 'none' })
        }
        tl.to(L, { '--aw': w1, '--ay': '15vh', duration: 1.5, ease: 'csInOut' })
          .to(L, { '--aw': '320vw', '--ay': '-120vh', duration: 2.2, ease: 'csDive' }, '>-0.15')
          .add(() => {
            if (hero) gsap.to(hero, { scale: 1, duration: 1.5, ease: 'csInOut', clearProps: 'transform' })
          }, '<')
          .add(() => build(), '<0.25')
          .add(() => L.classList.add('gone'), '-=1.2')
        try {
          sessionStorage.setItem('cs-intro', '1')
        } catch {}
      }
    }

    on(window, 'load', () => ScrollTrigger.refresh())
    return () => offs.forEach((f) => f())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ---------- every page ---------- */
  useEffect(() => {
    const st = s.current
    if (first.current) {
      first.current = false
      // the intro calls build() itself when it plays
      if (!document.getElementById('loader') || !st.G) build()
      const h = location.hash.slice(1)
      if (h) setTimeout(() => { const el = document.getElementById(h); if (el) scrollToEl(el, true) }, 400)
      return
    }
    // arrived through the wipe, or the browser's back and forward buttons
    scrollTop(true)
    requestAnimationFrame(() => {
      build()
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
          .to(w, { clipPath: 'inset(0 0 100% 0 round 0vw 0vw 50vw 50vw)', duration: 0.8, ease: WIPE })
          .set(w, { clipPath: 'inset(100% 0 0 0 round 50vw 50vw 0 0)' })
      } else {
        st.navTo = null
        st.busy = false
      }
      if (hash) setTimeout(() => { const el = document.getElementById(hash); if (el) scrollToEl(el, true) }, 120)
    })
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
    if (st.lenis) st.lenis.scrollTo(el, { offset: -70, immediate: instant, duration: 1.4 })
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
    const nav = () => {
      st.ctx?.revert()
      st.ctx = null
      st.navTo = href
      router.push(href, { scroll: false })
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
    era.hideVisible(document.getElementById('main')!)
    st.G.timeline({ delay: 0.15 })
      .to(w, { clipPath: 'inset(0% 0 0 0 round 0vw 0vw 0 0)', duration: 0.8, ease: WIPE })
      .fromTo(w.querySelector('.wm'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4 }, '-=.3')
      .add(nav)
  }

  function build() {
    const st = s.current
    const G = st.G
    const root = document.getElementById('main')!
    const cur = document.getElementById('cur')
    if (G && cur) G.set(cur, { scale: 0, opacity: 0 })
    st.ctx?.revert()
    st.ctx = null
    document.dispatchEvent(new CustomEvent('cs:page'))
    if (!G) return
    const fine = st.fine
    st.ctx = gsap.context(() => {
      const split = (el: Element) => SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'line' })
      // giant wordmark letters rise
      for (const w of root.querySelectorAll('.giant')) G.from(w.querySelectorAll('.ch'), { yPercent: 105, duration: 1.2, ease: EO, stagger: 0.06, delay: 0.15 })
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
        const sp = SplitText.create(stmt, { type: 'words', wordsClass: 'word' })
        G.to(sp.words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: stmt, start: 'top 80%', end: 'bottom 45%', scrub: true } })
      }
      // arch windows open from a narrow arch as they scroll in, picture drifts inside
      for (const a of root.querySelectorAll('.ph.arch,.ph.archs')) {
        G.fromTo(a, { clipPath: 'inset(26% 24% 0% 24% round 50vw 50vw 0 0)' }, {
          clipPath: 'inset(0% 0% 0% 0% round 50vw 50vw 0 0)',
          ease: 'none',
          scrollTrigger: { trigger: a, start: 'top 95%', end: 'top 35%', scrub: 0.6 },
        })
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
      for (const g of root.querySelectorAll('.rows,.facts,.nums,.idx,.am,.dist')) G.from(g.children, { y: 24, opacity: 0, duration: 0.8, ease: EO, stagger: 0.06, scrollTrigger: { trigger: g, start: 'top 88%' } })
      for (const g of document.querySelectorAll('footer .fcols')) G.from(g.children, { y: 24, opacity: 0, duration: 0.8, ease: EO, stagger: 0.06, scrollTrigger: { trigger: g, start: 'top 92%' } })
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
      // pinned horizontal gallery on desktop
      const pin = root.querySelector<HTMLElement>('#pin')
      if (pin && fine) {
        const strip = pin.querySelector<HTMLElement>('.strip')!
        const count = pin.querySelector<HTMLElement>('.count')
        const n = strip.children.length
        const dist = () => strip.scrollWidth - pin.clientWidth + 40
        G.to(strip, {
          x: () => -dist(),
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
      }
      for (const f of root.querySelectorAll('.strip:not(#pin .strip) figure')) G.from(f, { y: 40, opacity: 0, duration: 1, ease: EO, scrollTrigger: { trigger: f, start: 'top 92%' } })
      // buying steps: the sun travels along the track
      const stp = root.querySelector('#steps')
      if (stp) G.fromTo(stp, { '--sp': 0 }, { '--sp': 1, ease: 'none', scrollTrigger: { trigger: stp, start: 'top 75%', end: 'bottom 45%', scrub: 0.6 } })
      for (const g of root.querySelectorAll('.chap>div')) G.from(g.children, { y: 50, opacity: 0, duration: 1, ease: EO, stagger: 0.12, scrollTrigger: { trigger: g, start: 'top 85%' } })
      for (const g of root.querySelectorAll('.team,.fam,.princ,.plist,.faq,.cgrid,.jgrid')) G.from(g.children, { y: 30, opacity: 0, duration: 0.8, ease: EO, stagger: 0.07, scrollTrigger: { trigger: g, start: 'top 88%' } })
      // footer wordmark
      const fw = document.querySelector('.fwm')
      if (fw) G.from(fw.querySelectorAll('.ch'), { yPercent: 105, duration: 1.2, ease: EO, stagger: 0.06, scrollTrigger: { trigger: fw, start: 'top 95%' } })
      const eh = document.querySelectorAll('#enquire h2')
      era.chars(eh, 'initial')
      if (eh.length) ScrollTrigger.create({ trigger: eh[0], start: 'top bottom', once: true, onEnter: () => era.chars(eh, 'reveal') })
    })
    ScrollTrigger.refresh()
  }

  return null
}
