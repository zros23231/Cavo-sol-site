'use client'

// What a new home costs on top of its price, under the rules in content (pages.buying.costs).
// VAT on a new home is 19%. For a main, permanent home of 190 m² or less worth €475,000 or
// less in all, the reduced 5% applies to the first 130 m² and the first €350,000 of value,
// and 19% to the rest. Over 130 m² the €350,000 shrinks in proportion too (130/m2 of it), as in the
// Tax Department's circular 11/2023. With VAT, no transfer fees; stamp duty
// was repealed from 1 January 2026. Everything here is an estimate a lawyer confirms.
import { useId, useState } from 'react'

import { eur, sqm } from '@/lib/content'
import { t } from '@/lib/i18n'

export type CostRules = { vat: number; reduced: number; reducedM2: number; maxM2: number; reducedCap: number; totalCap: number }

export function vatFor(price: number, m2: number, main: boolean, r: CostRules) {
  const share = m2 > 0 ? Math.min(1, r.reducedM2 / m2) : 1
  const low = Math.min(price, r.reducedCap) * share
  const ok = main && m2 <= r.maxM2 && price <= r.totalCap
  return ok ? { vat: low * r.reduced + (price - low) * r.vat, reduced: true, low } : { vat: price * r.vat, reduced: false, low: 0 }
}

export function CostCalc({ rules, price0 = 300000, m20 = 89, note }: { rules: CostRules; price0?: number; m20?: number; note?: string }) {
  const id = useId()
  const [price, setPrice] = useState(price0)
  const [m2, setM2] = useState(m20)
  const [main, setMain] = useState(true)
  const v = vatFor(price, m2, main, rules)
  const pc = (n: number) => `${Math.round(n * 100)}%`

  return (
    <div className="cc">
      <div className="cc-in">
        <label className="cc-f" htmlFor={`${id}p`}>
          <span className="cap">{t('Price before VAT')}</span>
          <span className="cc-num">
            <b>{eur(price)}</b>
          </span>
          <input id={`${id}p`} type="range" min={150000} max={1000000} step={5000} value={price} onChange={(e) => setPrice(+e.target.value)} aria-valuetext={eur(price)} />
        </label>
        <label className="cc-f" htmlFor={`${id}m`}>
          <span className="cap">{t('Covered area')}</span>
          <span className="cc-num">
            <b>{sqm(m2)}</b>
          </span>
          <input id={`${id}m`} type="range" min={40} max={300} step={1} value={m2} onChange={(e) => setM2(+e.target.value)} aria-valuetext={t('{n} square metres', { n: m2 })} />
        </label>
        <label className="cc-chk">
          <input type="checkbox" checked={main} onChange={(e) => setMain(e.target.checked)} />
          <span>{t('It will be my main, permanent home in Cyprus')}</span>
        </label>
      </div>
      <div className="cc-out" aria-live="polite">
        <dl>
          <div>
            <dt>{t('Price')}</dt>
            <dd>{eur(price)}</dd>
          </div>
          <div>
            <dt>{t('VAT')}<small>
                {v.reduced
                  ? v.low < price
                    ? t('{low} on {amount}, {full} on the rest', { low: pc(rules.reduced), amount: eur(v.low), full: pc(rules.vat) })
                    : t('{low} reduced rate for a main home', { low: pc(rules.reduced) })
                  : main
                    ? t('{full}: the reduced rate needs {area} m² or less and {amount} or less in all', { full: pc(rules.vat), area: rules.maxM2, amount: eur(rules.totalCap) })
                    : t('{full} standard rate', { full: pc(rules.vat) })}
              </small>
            </dt>
            <dd>{eur(v.vat)}</dd>
          </div>
          <div>
            <dt>{t('Transfer fees')}<small>{t('Not charged when VAT applies')}</small>
            </dt>
            <dd>{eur(0)}</dd>
          </div>
          <div>
            <dt>{t('Stamp duty')}<small>{t('Repealed from 1 January 2026')}</small>
            </dt>
            <dd>{eur(0)}</dd>
          </div>
          <div className="cc-tot">
            <dt>{t('You pay')}</dt>
            <dd>{eur(price + v.vat)}</dd>
          </div>
        </dl>
        {note ? <p className="cc-note">{note}</p> : null}
      </div>
    </div>
  )
}
