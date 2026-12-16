import { STATUS, floorWord, priceText, type Home } from '@/lib/content'

import { SaveButton } from './Residences'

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
          </span>
        </span>
        <span className="rc-plan" aria-hidden="true">
          <span className="rc-sun" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {h.l.plan ? <img src={h.l.plan} alt="" loading="lazy" decoding="async" /> : null}
        </span>
        <span className="rc-meta">
          <b>
            {h.l.beds} bed / {h.l.area} m²
          </b>
          <span>{floorWord(h.floor)} floor</span>
        </span>
        <span className="rc-foot">
          <span>{project ? `${h.p.name}, ${h.l.name}` : h.l.name}</span>
          <span>{priceText(h)}</span>
        </span>
        <span className="rc-go" aria-hidden="true">
          View <i>→</i>
        </span>
      </a>
      {save ? <SaveButton id={h.id} label={`residence ${h.code}`} /> : null}
    </li>
  )
}
