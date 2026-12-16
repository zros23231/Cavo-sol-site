'use client'

// What a new home costs on top of its price, under the rules in content (pages.buying.costs).
// VAT on a new home is 19%. For a main, permanent home of 190 m² or less worth €475,000 or
// less in all, the reduced 5% applies to the first 130 m² and the first €350,000 of value,
// and 19% to the rest. With VAT, no transfer fees; stamp duty
// was repealed from 1 January 2026. Everything here is an estimate a lawyer confirms.
import { useId, useState } from 'react'

import { eur } from '@/lib/content'

export type CostRules = { vat: number; reduced: number; reducedM2: number; maxM2: number; reducedCap: number; totalCap: number }

export function vatFor(price: number, m2: number, main: boolean, r: CostRules) {
  const share = m2 > 0 ? Math.min(1, r.reducedM2 / m2) : 1
  const low = Math.min(price * share, r.reducedCap)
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
          <span className="cap">Price before VAT</span>
          <span className="cc-num">
            <b>{eur(price)}</b>
          </span>
          <input id={`${id}p`} type="range" min={150000} max={1000000} step={5000} value={price} onChange={(e) => setPrice(+e.target.value)} aria-valuetext={eur(price)} />
        </label>
        <label className="cc-f" htmlFor={`${id}m`}>
          <span className="cap">Covered area</span>
          <span className="cc-num">
            <b>{m2} m²</b>
          </span>
          <input id={`${id}m`} type="range" min={40} max={300} step={1} value={m2} onChange={(e) => setM2(+e.target.value)} aria-valuetext={`${m2} square metres`} />
        </label>
        <label className="cc-chk">
          <input type="checkbox" checked={main} onChange={(e) => setMain(e.target.checked)} />
          <span>It will be my main, permanent home in Cyprus</span>
        </label>
      </div>
      <div className="cc-out" aria-live="polite">
        <dl>
          <div>
            <dt>Price</dt>
            <dd>{eur(price)}</dd>
          </div>
          <div>
            <dt>
              VAT
              <small>
                {v.reduced
                  ? v.low < price
                    ? `${pc(rules.reduced)} on ${eur(v.low)}, ${pc(rules.vat)} on the rest`
                    : `${pc(rules.reduced)} reduced rate for a main home`
                  : main
                    ? `${pc(rules.vat)}: the reduced rate needs ${rules.maxM2} m² or less and ${eur(rules.totalCap)} or less in all`
                    : `${pc(rules.vat)} standard rate`}
              </small>
            </dt>
            <dd>{eur(v.vat)}</dd>
          </div>
          <div>
            <dt>
              Transfer fees<small>Not charged when VAT applies</small>
            </dt>
            <dd>€0</dd>
          </div>
          <div>
            <dt>
              Stamp duty<small>Repealed from 1 January 2026</small>
            </dt>
            <dd>€0</dd>
          </div>
          <div className="cc-tot">
            <dt>You pay</dt>
            <dd>{eur(price + v.vat)}</dd>
          </div>
        </dl>
        {note ? <p className="cc-note">{note}</p> : null}
      </div>
    </div>
  )
}
