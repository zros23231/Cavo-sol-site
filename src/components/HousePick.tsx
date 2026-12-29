import { STATUS, type Home } from '@/lib/content'
import { t, u } from '@/lib/i18n'
import { HOME_THINGS } from '@/lib/homeThings'
import { HomeThing } from './HomeThing'

/**
 * The building as a picker: floors stacked over the covered parking, one arch window per
 * residence. Each window has its home's own colour and thing, fills with warm light on hover
 * and opens that residence. A diagram, not a render of the building.
 */
export function HousePick({ homes, floors, perFloor, label }: { homes: Home[]; floors: number; perFloor: number; label: string }) {
  const byCode = new Map(homes.map((h) => [h.code, h]))
  const rows = Array.from({ length: floors }, (_, i) => floors - i)
  return (
    <nav className="bpk" aria-label={label}>
      <span className="bpk-roof" aria-hidden="true" />
      {rows.map((f) => (
        <div className="bpk-row" key={f}>
          <span className="bpk-f" aria-hidden="true">
            {f}
          </span>
          {Array.from({ length: perFloor }, (_, j) => {
            const code = `${f}${String(j + 1).padStart(2, '0')}`
            const h = byCode.get(code)
            return h ? (
              <a key={code} className="bpk-w" href={u(`/residences/${h.id}/`)} data-st={h.status} data-ground={HOME_THINGS[code]?.ground}>
                <span className="bpk-fill" aria-hidden="true" />
                <HomeThing code={code} cls="bpk-th" sizes="90px" />
                <span className="bpk-c" aria-hidden="true">
                  {code}
                </span>
                <span className="sr">{t('Residence {code}, {status}', { code, status: STATUS[h.status].toLowerCase() })}</span>
              </a>
            ) : (
              <span key={code} className="bpk-w off" aria-hidden="true" />
            )
          })}
        </div>
      ))}
      <div className="bpk-g" aria-hidden="true">
        <span className="bpk-f">G</span>
        <span className="bpk-cols">
          {Array.from({ length: perFloor * 2 + 1 }, (_, k) => (
            <i key={k} />
          ))}
        </span>
      </div>
    </nav>
  )
}
