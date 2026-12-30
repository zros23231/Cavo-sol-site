'use client'

// The small behaviours of the detail pass (styles in src/app/details.css):
// short messages ("saved", "copied"), the saved-homes count in the header and menu,
// copy and share buttons, the phone's browser bar following the section colour,
// pictures arriving softly, the booking bar stepping aside while you type, the footer seal's
// lift button, pictures on paper and the tab's word while the visitor is away.
// Everything here attaches to plain server-rendered HTML through data attributes.

import { useEffect, useRef } from 'react'

import { bare, t, u } from '@/lib/i18n'
import { SAVED, savedHomes } from '@/lib/saved'
import { ICONS, type IconName } from './icons'

export type ToastDetail = {
  text: string
  icon?: IconName
  /** a link at the end of the message */
  href?: string
  link?: string
  /** or a button (for example Undo) */
  action?: string
  onAction?: () => void
  /** a newer message with the same key replaces the older one */
  key?: string
}

/** Show a short message at the foot of the screen. */
export const toast = (d: ToastDetail) => dispatchEvent(new CustomEvent<ToastDetail>('cs:toast', { detail: d }))

// the section colours the header follows (data-bg values), as the browser bar should show them
const BAR: Record<string, string> = { light: '#ffffff', warm: '#fbf6f0', sand: '#efe5d8', peach: '#f6d8c2', sun: '#ef7f3e', dark: '#1a1411' }

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // older browsers, or a page not served over https
    const t = document.createElement('textarea')
    t.value = text
    t.setAttribute('readonly', '')
    t.style.cssText = 'position:fixed;left:-9999px;top:0'
    document.body.append(t)
    t.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {}
    t.remove()
    return ok
  }
}

export function Details({ away }: { away?: string }) {
  const region = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const offs: (() => void)[] = []
    const on = (el: EventTarget, ev: string, fn: EventListener, o?: AddEventListenerOptions | boolean) => {
      el.addEventListener(ev, fn, o)
      offs.push(() => el.removeEventListener(ev, fn, o))
    }

    /* ---------- the footer's lit doors come on as the footer arrives ---------- */
    const fpat = document.querySelector('footer .fpat')
    if (fpat && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => fpat.classList.toggle('on', e.isIntersecting)), { threshold: 0.2 })
      io.observe(fpat)
      offs.push(() => io.disconnect())
    } else fpat?.classList.add('on')

    /* ---------- short messages ---------- */
    const box = region.current!
    const live = new Map<HTMLElement, ReturnType<typeof setTimeout>>()
    const drop = (el: HTMLElement) => {
      if (!live.has(el)) return
      clearTimeout(live.get(el))
      live.delete(el)
      el.classList.add('out')
      setTimeout(() => el.remove(), 320)
    }
    const show = (e: Event) => {
      const d = (e as CustomEvent<ToastDetail>).detail
      if (!d?.text) return
      // one message per subject, two on screen at most
      for (const el of live.keys()) if (d.key && el.dataset.k === d.key) drop(el)
      while (live.size > 1) drop(live.keys().next().value!)
      const el = document.createElement('div')
      el.className = 'toast'
      if (d.key) el.dataset.k = d.key
      const ic = document.createElement('span')
      ic.className = 'toast-i'
      ic.setAttribute('aria-hidden', 'true')
      ic.innerHTML = `<svg class="ic" viewBox="0 0 24 24">${ICONS[d.icon ?? 'check'].replace(/<path /g, '<path pathLength="1" ')}</svg>`
      const tx = document.createElement('span')
      tx.textContent = d.text
      tx.dir = 'auto'
      el.append(ic, tx)
      if (d.href && d.link) {
        const a = document.createElement('a')
        a.href = d.href
        a.textContent = d.link
        a.addEventListener('click', () => drop(el))
        el.append(a)
      } else if (d.action && d.onAction) {
        const b = document.createElement('button')
        b.type = 'button'
        b.textContent = d.action
        b.addEventListener('click', () => {
          drop(el)
          d.onAction!()
        })
        el.append(b)
      }
      const arm = () => live.set(el, setTimeout(() => drop(el), 4600))
      el.addEventListener('pointerenter', () => clearTimeout(live.get(el)))
      el.addEventListener('pointerleave', arm)
      el.addEventListener('focusin', () => clearTimeout(live.get(el)))
      el.addEventListener('focusout', arm)
      box.append(el)
      arm()
    }
    on(window, 'cs:toast', show)

    /* ---------- saved homes: the count in the header and the menu ---------- */
    let known = -1
    const count = () => {
      const n = savedHomes().length
      for (const el of document.querySelectorAll<HTMLElement>('[data-saved]')) {
        el.hidden = n === 0
        const b = el.querySelector('[data-saved-n]')
        if (b) b.textContent = String(n)
        el.setAttribute('aria-label', t('Your saved residences ({n})', { n }))
        if (known >= 0 && n > known) {
          el.classList.remove('bump')
          void el.offsetWidth
          el.classList.add('bump')
        }
      }
      // the Saved filter on the list of homes counts up with it
      if (known >= 0 && n > known)
        for (const el of document.querySelectorAll<HTMLElement>('.rf-saved')) {
          el.classList.remove('bump')
          void el.offsetWidth
          el.classList.add('bump')
        }
      known = n
    }
    count()
    on(window, 'cs:saved', count)
    on(window, 'storage', ((e: StorageEvent) => {
      if (e.key === SAVED) {
        count()
        dispatchEvent(new Event('cs:saved'))
      }
    }) as EventListener)

    /* ---------- copy, share, and the saved list when you are already on Residences ---------- */
    on(document, 'click', ((e: MouseEvent) => {
      const at = e.target as Element
      const c = at.closest<HTMLElement>('[data-copy]')
      if (c) {
        e.preventDefault()
        void copyText(c.dataset.copy!).then((ok) => {
          if (!ok) return toast({ text: t('Your browser blocked the copy. Select the text and copy it by hand.'), icon: 'info', key: 'copy' })
          c.classList.add('done')
          setTimeout(() => c.classList.remove('done'), 1600)
          toast({ text: c.dataset.copied || t('Copied'), key: 'copy' })
        })
        return
      }
      const s = at.closest<HTMLElement>('[data-share]')
      if (s) {
        e.preventDefault()
        const url = new URL(s.dataset.share || location.pathname, location.origin).href
        const title = s.dataset.shareTitle || document.title
        // a phone opens its own share sheet; a desktop copies the link
        if (navigator.share && matchMedia('(pointer:coarse)').matches) {
          navigator.share({ title, text: s.dataset.shareText, url }).catch(() => {})
        } else {
          void copyText(url).then((ok) => toast(ok ? { text: t('Link copied. Paste it wherever you like.'), key: 'copy' } : { text: url, icon: 'info', key: 'copy' }))
        }
        return
      }
      // back to the top: the seal's button rides up first, like a lift leaving the ground floor
      if (at.closest('a[href="#top"]')) {
        const h = document.documentElement
        h.classList.remove('lift-up')
        void h.offsetWidth
        h.classList.add('lift-up')
        setTimeout(() => h.classList.remove('lift-up'), 1600)
        return
      }
      const sv = at.closest<HTMLAnchorElement>(`a[href="${u('/residences/?saved=1')}"]`)
      if (sv && /^\/residences\/?$/.test(bare(location.pathname))) {
        // already on the list of homes: switch its Saved filter on, no reload
        e.preventDefault()
        ;(window as unknown as { __closeMenu?: () => void }).__closeMenu?.()
        dispatchEvent(new Event('cs:show-saved'))
      }
    }) as EventListener, true)

    /* ---------- the phone's browser bar takes the colour of the section under the header ---------- */
    const hdr = document.getElementById('hdr')
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    const bar = () => {
      if (!meta || !meta.isConnected) meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
      if (!meta) return
      const c = document.body.classList.contains('menu-on') ? BAR.light : (BAR[hdr?.dataset.on ?? 'light'] ?? BAR.light)
      if (meta.content !== c) meta.content = c
    }
    if (hdr) {
      const mo = new MutationObserver(bar)
      mo.observe(hdr, { attributes: true, attributeFilter: ['data-on'] })
      mo.observe(document.body, { attributes: true, attributeFilter: ['class'] })
      offs.push(() => mo.disconnect())
      bar()
    }

    /* ---------- pictures arrive softly: hidden until loaded, then they fade onto the sand ---------- */
    const PICS = '.ph img.img, .rc-arch .rc-pl, .rs-win img'
    const fades = (im: HTMLImageElement) => !im.closest('.heroimg, .loader, .l-fly')
    const sweep = () => {
      for (const im of document.querySelectorAll<HTMLImageElement>(PICS)) {
        if (im.classList.contains('in') || im.classList.contains('wait') || !fades(im)) continue
        if (!im.complete) im.classList.add('wait')
      }
    }
    const arrived = (e: Event) => {
      const im = e.target as HTMLImageElement
      if (im?.tagName === 'IMG' && im.classList.contains('wait')) {
        im.classList.remove('wait')
        if (e.type === 'load') im.classList.add('in')
      }
    }
    // belt and braces: a picture that finished without its event reaching us is never left hidden
    let due = false
    const settle = () => {
      due = false
      for (const im of document.querySelectorAll<HTMLImageElement>('img.wait'))
        if (im.complete) {
          im.classList.remove('wait')
          if (im.naturalWidth) im.classList.add('in')
        }
    }
    on(document, 'load', arrived, true)
    on(document, 'error', arrived, true)
    on(document, 'cs:page', () => requestAnimationFrame(sweep))
    const soon = () => {
      if (due || !document.querySelector('img.wait')) return
      due = true
      setTimeout(settle, 400)
    }
    on(window, 'scroll', soon, { passive: true })
    on(document, 'pointerup', soon, { passive: true })
    sweep()

    /* ---------- phone: the booking bar steps aside while a field has the keyboard ---------- */
    const typing = (e: Event) => {
      const t = e.target as HTMLElement
      const field = !!t.closest?.('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select')
      root.classList.toggle('typing', e.type === 'focusin' && field)
    }
    on(document, 'focusin', typing)
    on(document, 'focusout', typing)

    /* ---------- on paper a picture stays the one on the screen: a sheet stands upright, so the browser would ask for the upright
       version at the last moment and leave its place empty ---------- */
    const held: [HTMLSourceElement, string][] = []
    on(window, 'beforeprint', () => {
      if (held.length) return
      for (const s of document.querySelectorAll<HTMLSourceElement>('picture source[media]')) {
        held.push([s, s.media])
        s.media = matchMedia(s.media).matches ? 'all' : 'not all'
      }
    })
    on(window, 'afterprint', () => held.splice(0).forEach(([s, media]) => (s.media = media)))

    /* ---------- the tab says a word while the visitor is away, and gives the page's title back on return ---------- */
    let title = ''
    on(document, 'visibilitychange', () => {
      if (!away) return
      if (document.hidden) {
        title = document.title
        document.title = away
      } else if (title && document.title === away) document.title = title
    })

    return () => {
      offs.forEach((f) => f())
      for (const t of live.values()) clearTimeout(t)
    }
  }, [away])

  return <div className="toasts" ref={region} role="status" aria-live="polite" />
}

/** The heart used beside the saved count (same drawing as the save button's). */
export function HeartMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="heart">
      <path d="M12 20.5s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.6c0 5.7-7.5 10.3-7.5 10.3Z" />
    </svg>
  )
}
