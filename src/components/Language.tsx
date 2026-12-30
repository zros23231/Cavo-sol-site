'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { COMMA, inLocale, LANGUAGE, LOCALE, t, type Locale } from '@/lib/i18n'
import { onBack } from '@/lib/onBack'
import { toast } from './Details'
import { Icon } from './icons'

/** The same page in each language. A link keeps the search as well, so filters and saved homes survive the change. */
function Links({ languages, className }: { languages: Locale[]; className?: string }) {
  const at = usePathname() ?? '/'
  const path = at.startsWith('/_') ? '/' : at.endsWith('/') ? at : `${at}/`
  return (
    <ul className={className}>
      {languages.map((l) => (
        <li key={l}>
          <a
            href={inLocale(l, path)}
            hrefLang={l}
            lang={l}
            dir={l === 'ar' ? 'rtl' : 'ltr'}
            aria-current={l === LOCALE ? 'true' : undefined}
            onClick={(e) => {
              e.currentTarget.href = inLocale(l, path) + location.search
            }}
          >
            {LANGUAGE[l].name}
          </a>
        </li>
      ))}
    </ul>
  )
}

/** A button or a short link stands where a note would lie. In a scene that holds still it could not be pressed until the note has gone. */
function taken() {
  const box = document.querySelector('.toasts')?.getBoundingClientRect()
  if (!box) return false
  const y = box.top > innerHeight / 2 ? box.bottom - 24 : box.top + 24 // notes grow upwards from the lower edge, in the tour downwards from the header
  const small = (dx: number, dy: number) =>
    (document.elementFromPoint(innerWidth / 2 + dx, y + dy)?.closest<HTMLElement>('a,button,input,select')?.offsetHeight ?? 99) < 90
  return [-160, -80, 0, 80, 160].some((dx) => small(dx, -16) || small(dx, 16))
}

/** Header: the short name of this language, opening the list. */
export function LanguagePick({ languages }: { languages: Locale[] }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const at = usePathname()
  useEffect(() => setOpen(false), [at])
  useEffect(() => {
    if (!open) return
    const out = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      box.current?.querySelector('button')?.focus()
    }
    addEventListener('pointerdown', out)
    addEventListener('focusin', out)
    addEventListener('keydown', esc)
    const offBack = onBack(() => setOpen(false))
    return () => {
      offBack()
      removeEventListener('pointerdown', out)
      removeEventListener('focusin', out)
      removeEventListener('keydown', esc)
    }
  }, [open])

  // one quiet offer per visit when the browser speaks a language we have and this page is in another
  useEffect(() => {
    try {
      const own = navigator.languages.map((x) => x.slice(0, 2)).find((x): x is Locale => languages.includes(x as Locale))
      if (!own || own === LOCALE || sessionStorage.getItem('cs-lang')) return
      let id: ReturnType<typeof setTimeout>
      const offer = () => {
        // not over the open menu, a dialog or a picture in the large view
        if (document.querySelector('body.menu-on,html.locked,html.lb-open')) return void (id = setTimeout(offer, 4000))
        if (taken()) return void (id = setTimeout(offer, 1500))
        sessionStorage.setItem('cs-lang', '1')
        toast({ text: LANGUAGE[own].offer, href: inLocale(own, location.pathname.replace(/^\/(el|ru|ar)(?=\/)/, '')) + location.search, link: LANGUAGE[own].name, key: 'lang' })
      }
      id = setTimeout(offer, 6000)
      return () => clearTimeout(id)
    } catch {}
  }, [languages])

  return (
    <div className={`lang${open ? ' on' : ''}`} ref={box}>
      <button type="button" className="lang-b" aria-expanded={open} aria-controls="lang-l" aria-label={`${t('Language')}: ${LANGUAGE[LOCALE].name}${COMMA}${LANGUAGE[LOCALE].short}`} onClick={() => setOpen(!open)}>
        <Icon name="globe" />
        <span>{LANGUAGE[LOCALE].short}</span>
      </button>
      <div className="lang-l" id="lang-l" inert={!open}>
        <Links languages={languages} />
      </div>
    </div>
  )
}

/** Menu: all languages in a row, each in its own name. */
export function LanguageRow({ languages }: { languages: Locale[] }) {
  return (
    <div className="lang-row" role="group" aria-label={t('Language')}>
      <Links languages={languages} />
    </div>
  )
}
