import type { CSSProperties } from 'react'

import { DIR, RTL } from '@/lib/i18n'
import { onPhone } from '@/lib/img'

// Branches that hang into the page: Cypriot blossom, almond and bougainvillea cut out on transparent
// pictures. Each placement turns, tilts and sizes the branch its own way (CSS: .cut--<at>); era.ts moves
// it with the scroll and the pointer, and it sways on its own clock while it is near the screen.
// Decorative only: hidden from screen readers and never in front of a control.

const ART = {
  // where the branch enters its picture: it sways from there
  blossom: { w: 1306, h: 1398, origin: '92% 2%' },
  // the owner's Judas tree branches (Dec 2026): one that hangs, one that reaches across, one that climbs
  'judas-hang': { w: 1200, h: 1204, origin: '0% 25%' },
  'judas-long': { w: 1200, h: 592, origin: '0% 7%' },
  'judas-rise': { w: 1200, h: 1247, origin: '86% 96%' },
  almond: { w: 901, h: 1169, origin: '96% 1%' },
  bougainvillea: { w: 1105, h: 960, origin: '30% 100%' },
} as const

export type CutArt = keyof typeof ART

export function Cutout({
  art,
  at,
  flip = '',
  tilt = 0,
  sway = 7,
  delay = 0,
  depth = 1,
  eager = false,
}: {
  art: CutArt
  at: string
  /** x mirrors it, y turns it upside down */
  flip?: '' | 'x' | 'y' | 'xy'
  tilt?: number
  /** seconds for one sway */
  sway?: number
  delay?: number
  /** how much faster than the page it travels (1 = about 120px over a screen) */
  depth?: number
  eager?: boolean
}) {
  const a = ART[art]
  // a page that reads right to left hangs its branches from the other side
  const fx = flip.includes('x') !== RTL,
    fy = flip.includes('y')
  // the attachment point after the mirror: the tilt turns around it on screen
  const [ox, oy] = a.origin.split(' ').map(parseFloat)
  const seen = `${fx ? 100 - ox : ox}% ${fy ? 100 - oy : oy}%`
  const style = {
    '--fx': fx ? -1 : 1,
    '--fy': fy ? -1 : 1,
    '--tilt': `${tilt * DIR}deg`,
    '--sway': `${sway}s`,
    '--delay': `${-Math.abs(delay)}s`,
    '--origin': a.origin,
    '--origin-seen': seen,
  } as CSSProperties
  return (
    <div className={`cut cut--${at}`} data-cut={depth} data-art={art} style={style} aria-hidden="true">
      {/* .cut-t is driven by GSAP (entrance, pointer); tilt and mirror sit on their own layers so GSAP's
          transform never folds them in */}
      <span className="cut-t">
        <span className="cut-r">
          <span className="cut-f">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="cut-img"
              src={`/media/cutouts/${art}-1200.webp`}
              srcSet={`/media/cutouts/${art}-640.webp 640w, /media/cutouts/${art}-1200.webp ${Math.min(1200, a.w)}w`}
              sizes={`${onPhone(58, 640)}, 34vw`}
              width={a.w}
              height={a.h}
              alt=""
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
              draggable={false}
            />
          </span>
        </span>
      </span>
    </div>
  )
}
