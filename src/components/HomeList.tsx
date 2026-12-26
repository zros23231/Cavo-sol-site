'use client'

// The homes beside a 3D view: press one to find it in the building, or follow its arrow to its page.

import { Icon } from './icons'

export type TwinHome = { code: string; href: string; floor: string; size: string; status: string; statusText: string }

export function HomeList({ slug, homes, unit, onPick }: { slug: string; homes: TwinHome[]; unit: string | null; onPick: (code: string) => void }) {
  return (
    <div className="tws-side">
      <p className="cap">Choose a home</p>
      <ul className="tws-list">
        {homes.map((h) => (
          <li key={h.code} className={unit === h.code ? 'on' : undefined} data-home={`${slug}:${h.code}`} data-st={h.status}>
            <button type="button" onClick={() => onPick(h.code)} aria-pressed={unit === h.code}>
              <b>No. {h.code}</b>
              <span>
                {h.floor} · {h.size}
              </span>
              <span className="tws-st">
                <i aria-hidden="true" />
                <span data-st-text="">{h.statusText}</span>
              </span>
            </button>
            <a href={h.href} aria-label={`Open residence ${h.code}`}>
              <Icon name="arrow" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
