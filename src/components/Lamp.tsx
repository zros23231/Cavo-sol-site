'use client'

import type { CSSProperties } from 'react'

import { t } from '@/lib/i18n'

/** The lantern beside a front door, in the colour of its frame. After sunset in Limassol it is lit by itself (data-night on
 *  the page); a click switches it the other way for this door only, and the glass above the leaves with it. */
export function Lamp({ tone }: { tone: string }) {
  return (
    <button
      type="button"
      className="lamp"
      // in a lemon frame the lit glass has to stay lighter than the frame, as the glass over the door does
      style={{ color: `var(--d-${tone})`, '--lit': tone === 'lemon' ? 'var(--d-shell)' : 'var(--d-lemon)' } as CSSProperties}
      aria-label={t('Lamp')}
      onClick={(e) => {
        const wall = e.currentTarget.closest<HTMLElement>('.rz-front')
        if (!wall) return
        const lit = wall.dataset.lamp ? wall.dataset.lamp === 'on' : document.documentElement.hasAttribute('data-night')
        wall.dataset.lamp = lit ? 'off' : 'on'
      }}
    >
      <svg viewBox="0 0 34 58" aria-hidden="true" focusable="false">
        <rect className="lamp-b" x="6" y="19" width="22" height="28" />
        <path d="M17 1.2a4 4 0 0 1 2.4 7.2A13.5 13.5 0 0 1 31 21H3A13.5 13.5 0 0 1 14.6 8.4 4 4 0 0 1 17 1.2zm0 2.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z" />
        <path d="M5 20h2.6v27H5zM26.4 20H29v27h-2.6zM15.8 20h2.4v27h-2.4zM2 46h30v4.4H2z" />
        <circle cx="17" cy="53.6" r="3.2" />
      </svg>
    </button>
  )
}
