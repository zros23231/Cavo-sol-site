import type { CSSProperties, ReactNode } from 'react'

import { STATUS, floorName, type Home } from '@/lib/content'
import { HOME_THINGS } from '@/lib/homeThings'
import { COMMA, t, u } from '@/lib/i18n'
import { onPhone } from '@/lib/img'

/** Where each floor lies in the drawing, in percent of its height: top edge and height of the rooms. */
const FLOORS: Record<number, [number, number]> = { 4: [22.2, 13.3], 3: [37.7, 13.1], 2: [52.9, 13.1], 1: [68.2, 13.1] }

/** The building cut open along the side street, with the neighbours at home. Every floor is the way into the home
 *  that is drawn on it; the numbers are set by the page, in the page's own letters. */
export function CutOpen({ title, text, note, homes }: { title: ReactNode; text: string; note: string; homes: Home[] }) {
  return (
    <section className="cop" data-bg="light" aria-labelledby="cop-h">
      <div className="cop-head g">
        <h2 className="bigt bigt-s" id="cop-h">
          {title}
        </h2>
        <p className="soft" data-r="p">
          {text}
        </p>
      </div>
      <div className="cop-view">
        <div className="cop-pic">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/drawings/sol-marina-cut-open.webp"
            srcSet="/media/drawings/sol-marina-cut-open-s.webp 1400w, /media/drawings/sol-marina-cut-open.webp 2800w"
            sizes={`${onPhone(145, 1400, 500)}, (max-width: 700px) 145vw, min(92vw, 1320px)`}
            width={2800}
            height={2291}
            alt={t('The building drawn with its side wall taken off: people cook, read and work on four floors, there are sunbeds on the roof, and an old taxi waits in the street.')}
            loading="lazy"
            decoding="async"
          />
          {homes.map((h) => {
            const f = FLOORS[h.floor]
            return f ? (
              <a
                className="cop-f"
                key={h.id}
                href={u(`/residences/${h.id}/`)}
                data-ground={HOME_THINGS[h.code]?.ground}
                style={{ '--y': `${f[0]}%`, '--h': `${f[1]}%` } as CSSProperties}
              >
                <span className="cop-n" aria-hidden="true">
                  {h.code}
                </span>
                <span className="sr">
                  {t('Residence {code}, {status}', { code: h.code, status: `${floorName(h.floor)}${COMMA}${STATUS[h.status]}` })}
                </span>
              </a>
            ) : null
          })}
        </div>
      </div>
      <p className="cap cop-note g">{note}</p>
    </section>
  )
}
