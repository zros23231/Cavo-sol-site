'use client'

// Stega's 3D digital twin with the real homes beside it, used on the 3D page once the project is
// switched to Stega (content/stega.json twin "stega" with an embed id). Picking a home in the frame
// marks it in the list and in the address (?r=101); picking one in the list turns the frame to it;
// "book a viewing" inside the frame opens our own enquiry form for that home.

import { useRef, useState, useSyncExternalStore } from 'react'

import { StegaTwin } from './StegaTwin'
import { Icon } from './icons'
import { t } from '@/lib/i18n'

// The home named in the address (?r=101) when the page opens; the server has none.
const still = () => () => {}
const readR = () => new URLSearchParams(location.search).get('r')
const noR = () => null

type H = { code: string; href: string; floor: string; size: string; status: string; statusText: string }

export function TwinStega({ slug, name, homes }: { slug: string; name: string; homes: H[] }) {
  const [picked, setPicked] = useState<string | null>(null)
  const fromUrl = useSyncExternalStore(still, readR, noR)
  const unit = picked ?? (fromUrl && homes.some((h) => h.code === fromUrl) ? fromUrl : null)
  const ask = useRef<HTMLAnchorElement>(null)
  const pick = (code: string) => {
    setPicked(code)
    const q = new URLSearchParams(location.search)
    q.set('r', code)
    history.replaceState(history.state, '', `?${q}`)
  }
  const view = (code: string) => {
    dispatchEvent(new CustomEvent('cs:prefill', { detail: { project: name, residence: code, msg: t("I'd like to view residence No. {code} at {name}.", { code, name }) } }))
    ask.current?.click()
  }
  return (
    <div className="tws">
      <div className="tws-frame">
        <StegaTwin project={slug} unit={unit} height={680} onSelect={pick} onViewingRequested={view} loadLabel={t('Explore {name} in 3D', { name })} />
      </div>
      <div className="tws-side">
        <p className="cap">{t('Choose a home')}</p>
        <ul className="tws-list">
          {homes.map((h) => (
            <li key={h.code} className={unit === h.code ? 'on' : undefined} data-home={`${slug}:${h.code}`} data-st={h.status}>
              <button type="button" onClick={() => pick(h.code)} aria-pressed={unit === h.code}>
                <b>{t('No. {code}', { code: h.code })}</b>
                <span>
                  {h.floor} · {h.size}
                </span>
                <span className="tws-st">
                  <i aria-hidden="true" />
                  <span data-st-text="">{h.statusText}</span>
                </span>
              </button>
              <a href={h.href} aria-label={t('Open residence {code}', { code: h.code })}>
                <Icon name="arrow" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <a ref={ask} href="#enquire" hidden aria-hidden="true" tabIndex={-1} />
    </div>
  )
}
