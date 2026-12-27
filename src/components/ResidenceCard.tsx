import { STATUS, floorWord, priceText, type Home } from '@/lib/content'

import { SaveButton } from './Residences'
import { SeenMark } from './Seen'
import { Ar, Icon } from './icons'
import { srcSet } from '@/lib/img'

/** A residence card for server pages (home strip, similar options). Matches the cards on /residences/. */
export function ResidenceCard({ h, i = 0, save = false, project = false }: { h: Home; i?: number; save?: boolean; project?: boolean }) {
  return (
    <li className="rc" data-st={h.status} data-home={`${h.project}:${h.code}`} style={{ ['--i' as string]: i }}>
      <a href={`/residences/${h.id}/`} className="rc-a">
        <span className="rc-top">
          <span className="rc-no">
            <small>No.</small>
            {h.code}
          </span>
          <span className="rc-st">
            <i />
            <span data-st-text="">{STATUS[h.status]}</span>
            <SeenMark id={h.id} />
          </span>
        </span>
        {/* the plan sits in an arch window; on hover the mood picture rises over it */}
        <span className="rc-plan" aria-hidden="true">
          <span className="rc-arch">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {h.l.plan ? <img className="rc-pl" src={h.l.plan} alt="" loading="lazy" decoding="async" /> : null}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {h.l.mood ? <img className="rc-mood" src={h.l.mood} srcSet={srcSet(h.l.mood)} sizes="(max-width: 700px) 92vw, 30vw" alt="" loading="lazy" decoding="async" /> : null}
          </span>
        </span>
        <span className="rc-meta">
          <b>
            {h.l.beds} bed / {h.l.area} m²
          </b>
          <span>
            <Icon name="floor" />
            {floorWord(h.floor)} floor
          </span>
        </span>
        <span className="rc-foot">
          <span>
            {project ? `${h.p.name}, ${h.l.name}` : h.l.name}
            {h.l.balcony ? ` · ${h.l.balcony} m² balconies` : ''}
          </span>
          <span>{priceText(h)}</span>
        </span>
        <span className="rc-go" aria-hidden="true">
          View <Ar />
        </span>
      </a>
      {save ? <SaveButton id={h.id} label={`residence ${h.code}`} /> : null}
    </li>
  )
}
