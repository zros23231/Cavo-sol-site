import { STATUS, bedsArea, floorName, priceText, type Home } from '@/lib/content'

import { SaveButton } from './Residences'
import { SeenMark } from './Seen'
import { Ar, Icon } from './icons'
import { srcSet } from '@/lib/img'
import { COMMA, t, u } from '@/lib/i18n'
import { HOME_THINGS } from '@/lib/homeThings'
import { FrontDoor } from './FrontDoor'
import { HomeThing } from './HomeThing'

/** A residence card for server pages (home strip, similar options). It is the home's stamp: a perforated edge, the
 *  home's own front door in the middle and its own thing climbing out of it. */
export function ResidenceCard({ h, i = 0, save = false, project = false }: { h: Home; i?: number; save?: boolean; project?: boolean }) {
  return (
    <li className="rc" data-ground={HOME_THINGS[h.code]?.ground} data-st={h.status} data-home={`${h.project}:${h.code}`} style={{ ['--i' as string]: i }}>
      <a href={u(`/residences/${h.id}/`)} className="rc-a">
        <span className="rc-top">
          <span className="rc-no">
            <small>{t('No.')}</small>
            {h.code}
          </span>
          <span className="rc-st">
            <i />
            <span data-st-text="">{STATUS[h.status]}</span>
            <SeenMark id={h.id} />
          </span>
        </span>
        {/* the home's front door stands open and shows its plan; on hover the mood picture rises over it */}
        <span className="rc-plan" aria-hidden="true">
          <FrontDoor door={h.door} className="rc-arch rc-door">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {h.l.plan ? <img className="rc-pl" src={h.l.plan} alt="" loading="lazy" decoding="async" /> : null}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {h.l.mood ? <img className="rc-mood" src={h.l.mood} srcSet={srcSet(h.l.mood)} sizes="(max-width: 700px) 92vw, 30vw" alt="" loading="lazy" decoding="async" /> : null}
          </FrontDoor>
          <HomeThing code={h.code} cls="rc-th" sizes="(max-width: 700px) 60vw, 20vw" />
        </span>
        <span className="rc-meta">
          <b>{bedsArea(h.l.beds, h.l.area)}</b>
          <span>
            <Icon name="floor" />
            {floorName(h.floor)}</span>
        </span>
        <span className="rc-foot">
          <span className="rc-facts">
            <span>{project ? `${h.p.name}${COMMA}${h.l.name}` : h.l.name}</span>{' '}
            {h.l.balcony ? <span>{t('{area} m² balconies', { area: h.l.balcony })}</span> : null}
          </span>
          <span>{priceText(h)}</span>
        </span>
        <span className="rc-go" aria-hidden="true">{t('View')}{' '}<Ar />
        </span>
      </a>
      {save ? <SaveButton id={h.id} label={t('residence {code}', { code: h.code })} /> : null}
    </li>
  )
}
