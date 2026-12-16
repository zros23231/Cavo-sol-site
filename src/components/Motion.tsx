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

import { duskNow } from '@/lib/dusk'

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

export function Motion({ places = {} }: { places?: Record<string, string> }) {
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
      // the seal and Menu never leave; going down, the links beside Menu step aside, going up they return
      if (Math.abs(y - last) > 4) hdr.classList.toggle('down', y > last && y > 300 && !document.body.classList.contains('menu-on') && !document.documentElement.classList.contains('locked'))
      last = y
      // the booking pill: after the first screen, and out of the way once the form is in view
      const enq = document.getElementById('enquire')
      const byForm = enq ? enq.getBoundingClientRect().top < innerHeight * 0.92 : false
      document.documentElement.classList.toggle('bvp-on', y > innerHeight * 0.75 && !byForm)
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
        // the menu's arch: load its pictures once, mark this page's link and show its picture
        const links = [...menu.querySelectorAll<HTMLAnchorElement>('nav a')]
        for (const im of menu.querySelectorAll<HTMLImageElement>('.m-img[data-src]')) {
          im.src = im.dataset.src!
          im.removeAttribute('data-src')
        }
        let here = links.findIndex((a) => norm(a.getAttribute('href')!) === norm(location.pathname))
        links.forEach((a, i) => (i === here ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')))
        if (here < 0) here = 0
        mcur = -1
        showPic(here, true)
        if (G) {
          G.fromTo('#menu .m-win', { clipPath: 'inset(34% 22% 0% 22% round 50vw 50vw 0 0)' }, { clipPath: 'inset(0% 0% 0% 0% round 50vw 50vw 0 0)', duration: 1.2, ease: 'csInOut', delay: 0.15 })
          G.fromTo('#menu .m-frame', { '--fo': 0 }, { '--fo': 1, duration: 1, ease: 'csOut', delay: 0.7 })
          G.fromTo('#menu nav a', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: 'csOut', stagger: 0.05, delay: 0.2 })
          era.chars(menu.querySelectorAll('nav .ml'), 'reveal', 0.25)
          era.blocks(menu.querySelectorAll('.bot > *'), 'reveal', 0.5)
        }
        setTimeout(() => mclose.focus(), 50)
      } else if (refocus) mopen.focus()
    }
    // menu picture: each link brings its own picture up into the arch, over the last one
    const mwin = menu.querySelector<HTMLElement>('.m-win')
    const mcap = $('mcap')
    let mz = 1,
      mcur = -1
    function showPic(i: number, instant = false) {
      if (!mwin || i === mcur) return
      mcur = i
      const a = menu.querySelectorAll<HTMLElement>('nav a')[i]
      if (mcap && a) mcap.textContent = [a.querySelector('small')?.textContent, a.querySelector('.ml')?.textContent].filter(Boolean).join('  ·  ')
      const im = mwin.querySelector<HTMLImageElement>(`.m-img[data-i="${i}"]`)
      if (!im) return
      im.style.zIndex = String(++mz)
      if (!G || instant) gsap.set(im, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 })
      else G.fromTo(im, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.25 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.8, ease: 'csInOut', overwrite: true })
    }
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
          cur.textContent = t.dataset.cur || (t.closest('.feat') ? 'View' : 'Scroll')
          gsap.to(cur, { scale: 1, opacity: 1, duration: 0.4, ease: EO })
        }
        const r = (e.target as Element).closest<HTMLElement>('a[data-hov]')
        if (r?.dataset.hov) {
          setHov(r.dataset.hov)
          gsap.to(hov, { opacity: 1, scale: 1, duration: 0.5, ease: EO })
        }
      }) as EventListener)
      on(document, 'pointerout', ((e: PointerEvent) => {
        const t = (e.target as Element).closest(sel)
        if (t && !t.contains(e.relatedTarget as Node)) gsap.to(cur, { scale: 0, opacity: 0, duration: 0.3 })
        const r = (e.target as Element).closest('a[data-hov]')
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

    // intro: night on the Limassol coast. A horizon draws, the arch stands on it, the sun rises inside it
    // while the count runs, the arch fills with the sea, and we dive through it: on the home page it lands
    // as the hero, elsewhere it lifts away. First visit in a session gets it all; later full loads a short one.
    const L = $('loader')
    const html = document.documentElement
    if (L) {
      if (!G) {
        L.remove()
      } else {
        const short = html.classList.contains('seen')
        st.lenis?.stop()
        const hold = (e: Event) => e.preventDefault()
        addEventListener('touchmove', hold, { passive: false })
        addEventListener('wheel', hold, { passive: false })
        const q = <T extends Element = HTMLElement>(sel: string) => L.querySelector<T>(sel)!
        const mk = $('lmk')!
        const win = $('lwin')!
        const ol = q<SVGSVGElement>('.l-ol')
        const hero = document.querySelector<HTMLElement>('#main #heroimg')
        const frame = hero?.closest<HTMLElement>('.heroframe') ?? null
        const dusk = hero ? hero.classList.contains('dusk') || duskNow() : duskNow()
        const heroImg = hero?.querySelector<HTMLImageElement>(dusk ? '.hi-dusk' : '.hi-day')
        const photo = document.createElement('img')
        photo.className = 'l-ph'
        photo.alt = ''
        photo.src = heroImg?.currentSrc || heroImg?.src || (dusk ? L.dataset.dusk : L.dataset.day) || ''
        win.append(photo)
        // strokes stay a hairline at any size: one viewBox unit in pixels
        const unit = () => mk.style.setProperty('--u', String(100 / mk.offsetWidth))
        unit()
        on(window, 'resize', unit)
        const words = [$('lw1')!, $('lw2')!]
        const sub = $('lsub')!,
          geo = $('lgeo')!,
          num = $('lnum')!,
          pr = $('lpr')!
        const sun = q('#lsun'),
          halo = q('#lhalo'),
          sky = q('#lsky'),
          ref = q('#lref'),
          cape = q<SVGPathElement>('#lcape')
        // the header waits for the landing
        const seal = document.querySelector<SVGSVGElement>('#hdr .hs-mark')
        const ring = document.querySelector('#hdr .hseal .badge-ring')
        const hdrItems = document.querySelectorAll('#hdr .hr > *, #hdr .snd-btn')
        if (seal) gsap.set(seal, { opacity: 0 })
        if (ring) gsap.set(ring, { opacity: 0, scale: 0.7 })
        gsap.set(hdrItems, { opacity: 0 })

        const tl = gsap.timeline()
        // a click, a key or the wheel hurries it along rather than making anyone wait
        const hurry = () => tl.timeScale(3.2)
        const hurryOn = ['pointerdown', 'keydown', 'wheel', 'touchstart']
        hurryOn.forEach((ev) => addEventListener(ev, hurry, { once: true, passive: true }))
        L.classList.add('on')
        let t: number // when the dive starts

        if (!short) {
          gsap.set(photo, { clipPath: 'inset(69.4% 0% 30.6% 0%)', scale: 1.2 })
          gsap.set([sky, halo, ref, '#lwsea'], { opacity: 0 })
          gsap.set(sun, { attr: { cy: 122 } })
          gsap.set(ref, { attr: { ry: 0 } })
          const cl = cape.getTotalLength()
          gsap.set(cape, { strokeDasharray: cl, strokeDashoffset: cl, fillOpacity: 0 })
          era.chars(words, 'initial')
          gsap.set(words, { opacity: 1 })
          era.blocks([sub, geo, num], 'initial')
          const o = { v: 0 }
          const COUNT = 3.4
          t = 4.3
          // a few stars over the night coast; they fade as the light comes
          const stars: HTMLElement[] = []
          for (let i = 0; i < 14; i++) {
            const s = document.createElement('i')
            s.className = 'l-star'
            s.style.left = ((i * 37 + 11) % 97) + 1.5 + '%'
            s.style.top = ((i * 23 + 7) % 34) + 6 + '%'
            L.prepend(s)
            stars.push(s)
          }
          tl.fromTo(stars, { opacity: 0 }, { opacity: () => 0.25 + Math.random() * 0.5, duration: 0.9, stagger: { each: 0.06, from: 'random' }, ease: 'csEase' }, 0)
            .to(stars, { opacity: 0, duration: 1.4, stagger: { each: 0.05, from: 'random' }, ease: 'csEase' }, 2.0)
          tl.fromTo('#lhz', { scaleX: 0 }, { scaleX: 1, duration: 1.5, ease: 'csInOut' }, 0.05)
          ol.querySelectorAll('path').forEach((p, i) => {
            const len = p.getTotalLength()
            tl.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.45, ease: 'power2.inOut' }, 0.2 + (i > 1 ? 0.12 : 0))
          })
          tl.add(() => {
            era.chars(words, 'reveal', 0)
            era.blocks([sub, geo], 'reveal', 0.35)
            era.blocks([num], 'reveal', 0)
          }, 0.55)
            .to(o, { v: 100, duration: COUNT, ease: 'csLoad', onUpdate: () => { num.textContent = String(Math.round(o.v)) } }, 0.3)
            .fromTo('#lprog', { scaleY: 0 }, { scaleY: 1, duration: COUNT, ease: 'csLoad' }, 0.3)
            // dawn: the sky inside the arch warms, the cape shows against it, the sun comes up out of the sea
            .to([sky, '#lwsea'], { opacity: 1, duration: 2.1, ease: 'csEase' }, 1.25)
            .to(cape, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, 1.2)
            .to(cape, { fillOpacity: 1, duration: 1.1, ease: 'csEase' }, 1.6)
            .to(sun, { attr: { cy: 95 }, duration: 2.5, ease: 'csOut' }, 1.3)
            .to(halo, { opacity: 1, duration: 2.1, ease: 'csEase' }, 1.7)
            .to('#lglow', { opacity: 1, duration: 2.3, ease: 'csEase' }, 1.5)
            .to(ref, { opacity: 1, attr: { ry: 34 }, duration: 2.1, ease: 'csOut' }, 1.8)
            .to(ref, { attr: { rx: 7.5 }, duration: 0.8, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 2.1)
            // the drawing turns into the sea itself, opening out from the horizon
            .to(photo, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.15, ease: 'csInOut' }, 3.25)
            .add(() => {
              era.chars(words, 'hide', 0)
              era.blocks([sub, geo, num], 'hide', 0)
              gsap.to(pr, { opacity: 0, duration: 0.4 })
            }, t - 0.35)
        } else {
          // a later full load in the same visit: the arch is already there, the sea opens in it and we go
          ol.querySelectorAll('path').forEach((p) => gsap.set(p, { strokeDasharray: 'none' }))
          gsap.set('#lhz', { scaleX: 1 })
          gsap.set('#lglow', { opacity: 1 })
          gsap.set(photo, { clipPath: 'inset(69.4% 0% 30.6% 0%)', scale: 1.2 })
          tl.to(photo, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.9, ease: 'csInOut' }, 0.1)
          t = 0.95
        }

        const done = () => {
          removeEventListener('touchmove', hold)
          removeEventListener('wheel', hold)
          hurryOn.forEach((ev) => removeEventListener(ev, hurry))
          st.lenis?.start()
        }
        // the header writes itself in as the page arrives; the seal draws its arch and the ring turns up
        const header = () => {
          if (seal) {
            gsap.set(seal, { opacity: 1 })
            era.drawMark(seal).timeScale(1.4)
          }
          if (ring) gsap.to(ring, { opacity: 1, scale: 1, duration: 1.1, ease: 'csOut', delay: 0.2 })
          gsap.fromTo(hdrItems, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.8, ease: 'csOut', stagger: 0.08, delay: 0.3 })
        }

        // the dive: the window opens to the whole screen while its outline flies past the edges
        tl.add(() => {
          const a = win.getBoundingClientRect()
          const m = mk.getBoundingClientRect()
          win.classList.add('l-fly')
          document.body.append(win)
          gsap.set(win, { left: a.left, top: a.top, width: a.width, height: a.height, borderTopLeftRadius: a.width / 2, borderTopRightRadius: a.width / 2 })
          const k = Math.max(innerWidth / m.width, innerHeight / m.height) * 1.35
          const k0 = { v: 1 }
          gsap.to(k0, { v: k, duration: 1.3, ease: 'csInOut', onUpdate: () => { ol.style.setProperty('--k', String(k0.v)); gsap.set(ol, { scale: k0.v }) } })
          gsap.to(ol, { opacity: 0, duration: 0.7, delay: 0.55, ease: 'csIn' })
          gsap.to(['#lhz', '#lglow', '#lsea'], { opacity: 0, duration: 0.8, ease: 'csIn' })
          gsap.to(photo, { scale: 1.08, duration: 1.3, ease: 'csInOut' })
          gsap.to(win, {
            left: 0,
            top: 0,
            width: innerWidth,
            height: innerHeight,
            borderTopLeftRadius: 0,
            borderTopRightRadius: 0,
            duration: 1.3,
            ease: 'csInOut',
            onComplete: () => {
              L.remove()
              land()
            },
          })
        }, t)

        const land = () => {
          header()
          if (hero) {
            // home: the full-screen sea settles into the hero's arch as the wordmark rises above it
            hero.style.visibility = 'hidden'
            const b = hero.getBoundingClientRect()
            const rx = innerWidth / 2,
              r1 = rx * Math.min(1, b.width / (2 * rx), b.height / rx)
            const dn = hero.querySelector('.dn')
            gsap.to(photo, { scale: 1, duration: 1.2, ease: 'csInOut' })
            gsap.to(win, {
              left: b.left,
              top: b.top,
              width: b.width,
              height: b.height,
              borderTopLeftRadius: r1,
              borderTopRightRadius: r1,
              duration: 1.2,
              ease: 'csInOut',
              delay: 0.12,
              onComplete: () => {
                hero.style.visibility = ''
                win.remove()
                frame?.classList.add('lit')
                if (dn) gsap.from(dn, { opacity: 0, y: 12, duration: 0.8, ease: 'csOut' })
                done()
              },
            })
            gsap.delayedCall(0.3, build)
          } else {
            // other pages: the picture lifts away like a curtain and the page is underneath
            build()
            gsap.to(photo, { yPercent: -14, duration: 1.15, ease: 'csInOut', delay: 0.1 })
            gsap.to(win, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.15, ease: 'csInOut', delay: 0.1, onComplete: () => { win.remove(); done() } })
          }
        }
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
    // the wipe names where you are going
    const to = document.getElementById('wto')
    if (to) to.textContent = places[norm(href.split('?')[0])] ?? ''
    // the pointer's picture and bubble don't follow you onto the next page
    st.G.to(['#hov', '#cur'], { opacity: 0, scale: 0.8, duration: 0.25, overwrite: true })
    era.hideVisible(document.getElementById('main')!)
    const wt = st.G.timeline({ delay: 0.15 })
      .to(w, { clipPath: 'inset(0% 0 0 0 round 0vw 0vw 0 0)', duration: 0.8, ease: WIPE })
      .fromTo(w.querySelector('.wm'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4 }, '-=.4')
    if (to?.textContent) wt.fromTo(to, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: 'csOut' }, '-=.25')
    wt
      .add(() => {
        const wm = w.querySelector('.w-mark')
        if (wm) era.drawMark(wm).timeScale(3)
      }, '<')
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
      // arch windows open from a narrow arch as they scroll in, picture drifts inside (the hero is already open: the intro lands on it)
      for (const a of root.querySelectorAll('.ph.arch:not(.heroimg),.ph.archs')) {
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
      // footer signature: the arch draws itself and the sun rises as the footer arrives
      const fm = document.querySelector('.fb-mark')
      if (fm) era.drawMark(fm, { scrollTrigger: { trigger: fm, start: 'top 95%' } })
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
