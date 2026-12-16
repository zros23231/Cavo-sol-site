import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Prefill } from '@/components/Client'
import { FloorKey } from '@/components/FloorKey'
import { Crumb, Ph } from '@/components/bits'
import { PlanViewer, SaveButton, type Shot } from '@/components/Residences'
import {
  STATUS,
  floorWord,
  getHome,
  homes,
  homesOf,
  inWords,
  priceText,
  type Home,
} from '@/lib/content'

export const dynamicParams = false
export const generateStaticParams = () => homes.map((h) => ({ id: h.id }))

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const h = getHome((await params).id)
  if (!h) return {}
  return {
    title: `No. ${h.code}, ${h.p.name}`,
    description: `${h.l.beds} bedrooms, about ${h.l.area} m² on the ${floorWord(h.floor).toLowerCase()} floor of ${h.p.name}, ${h.p.location}. Plan, rooms and viewing requests.`,
  }
}

/** Other homes worth a look: same layout first, then the nearest floors. */
function similar(h: Home) {
  return homesOf(h.project)
    .filter((x) => x.id !== h.id && x.status !== 'sold')
    .sort(
      (a, b) =>
        Number(a.layout !== h.layout) - Number(b.layout !== h.layout) ||
        Math.abs(a.floor - h.floor) - Math.abs(b.floor - h.floor),
    )
    .slice(0, 3)
}

export default async function ResidencePage({ params }: Props) {
  const h = getHome((await params).id)
  if (!h) notFound()
  const { p, l } = h
  const all = homesOf(h.project).sort((a, b) => a.floor - b.floor || a.code.localeCompare(b.code))
  const at = all.findIndex((x) => x.id === h.id)
  const prev = all[(at - 1 + all.length) % all.length]
  const next = all[(at + 1) % all.length]
  const floors = p.building?.floors ?? Math.max(...all.map((x) => x.floor))
  const perFloor = p.building?.perFloor ?? 2
  const pos = Math.max(0, p.layouts?.findIndex((x) => x.key === h.layout) ?? 0)
  const side = l.side === 'right' ? 'right-hand' : 'left-hand'
  const shots: Shot[] = [
    ...(l.plan
      ? [
          {
            src: l.plan,
            title: 'This residence',
            alt: `Floor plan of residence ${h.code}: ${l.rooms.map(([r, a]) => `${r.toLowerCase()} ${a} m²`).join(', ')}.`,
          },
        ]
      : []),
    ...(l.floorPlan
      ? [
          {
            src: l.floorPlan,
            title: 'The whole floor',
            alt: `Plan of the ${floorWord(h.floor).toLowerCase()} floor with residence ${h.code} on the ${l.side ?? 'left'} and its neighbour faded.`,
          },
        ]
      : []),
  ]
  const pay = p.payment
  const facts: [string, string][] = [
    ['Status', STATUS[h.status]],
    ['Bedrooms', String(l.beds)],
    ['Bathrooms', String(l.baths)],
    ['Interior', `about ${l.area} m²`],
    ['Balconies', `about ${l.balcony} m²`],
    ['Floor', `${floorWord(h.floor)} of ${inWords(floors)}`],
    ['Layout', l.name],
    ['Price', priceText(h)],
  ]
  const sim = similar(h)
  const msg = `I'd like to view residence No. ${h.code} at ${p.name}.`
  return (
    <>
      <section className="phero g rz-head" data-bg="light">
        <Crumb items={[['Cavo Sol', '/'], ['Residences', '/residences/'], [`No. ${h.code}`]]} />
        <div className="rz-hgrid">
          <div className="rz-title">
            <p className="cap">
              <a href={`/projects/${p.slug}/`}>{p.name}</a> · {p.location}
            </p>
            <h1 className="rz-no">
              <span className="rz-nol">No.</span>
              <span className="rz-num">{h.code}</span>
            </h1>
            <p className="rz-sub" data-r="p">
              {inWords(l.beds).replace(/^./, (c) => c.toUpperCase())} bedrooms and{' '}
              {inWords(l.baths)} bathrooms on the {floorWord(h.floor).toLowerCase()} floor, the{' '}
              {side} home of two.
            </p>
          </div>
          {l.mood ? (
            <div className="rz-pic" data-px-w="">
              <Ph className="arch" src={l.mood} alt="" />
              <p className="cap">Mood picture. Interiors of {p.name} to come.</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="rz g" data-bg="light">
        <aside className="rz-facts" aria-label="Key facts">
          <dl>
            {facts.map(([k, v]) => (
              <div key={k} className={k === 'Status' ? `rz-st st-${h.status}` : undefined}>
                <dt>{k}</dt>
                <dd>
                  {k === 'Status' ? <i aria-hidden="true" /> : null}
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          <div className="rz-acts">
            <Prefill className="rz-cta" project={p.name} residence={h.code} msg={msg}>
              <span className="lt">Request a viewing</span> <i>→</i>
            </Prefill>
            <SaveButton id={h.id} label={`residence ${h.code}`} big />
          </div>
          {pay ? (
            <p className="rz-pay">
              <b>{pay.deposit}%</b> on reservation, the balance over {inWords(pay.months)} months.
            </p>
          ) : null}
        </aside>

        <div className="rz-main">
          {shots.length ? (
            <PlanViewer shots={shots} download={l.plan} />
          ) : (
            <Ph className="flat" caption="Plan to come" style={{ aspectRatio: '4/5' }} />
          )}

          <div className="rz-two">
            <div className="rz-key">
              <p className="cap">Where it sits</p>
              <FloorKey
                floors={floors}
                perFloor={perFloor}
                floor={h.floor}
                pos={pos}
                label={`Residence ${h.code} is on floor ${h.floor}, the ${side} home. Covered parking is on the ground floor.`}
              />
              <p className="soft">
                {floorWord(h.floor)} floor, {side} home. {p.building?.ground ?? 'Parking'} on the
                ground floor.
              </p>
            </div>
            <div className="rz-rooms">
              <p className="cap">Rooms</p>
              <table>
                <tbody>
                  {l.rooms.map(([r, a], i) => (
                    <tr key={r + i}>
                      <th scope="row">{r}</th>
                      <td>{a} m²</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {p.building?.plansNote ? <p className="cap note">{p.building.plansNote}</p> : null}
        </div>
      </section>

      {sim.length ? (
        <section className="rz-sim sandb" data-bg="sand" aria-labelledby="sim-t">
          <div className="rz-sim-in g">
            <h2 className="bigt bigt-s" id="sim-t">
              Similar <em>options</em>
            </h2>
            <ul className="rgrid rgrid-s">
              {sim.map((x) => (
                <li className="rc" key={x.id} data-st={x.status}>
                  <a href={`/residences/${x.id}/`} className="rc-a">
                    <span className="rc-top">
                      <span className="rc-no">
                        <small>No.</small>
                        {x.code}
                      </span>
                      <span className="rc-st">
                        <i />
                        {STATUS[x.status]}
                      </span>
                    </span>
                    <span className="rc-plan" aria-hidden="true">
                      <span className="rc-sun" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {x.l.plan ? (
                        <img src={x.l.plan} alt="" loading="lazy" decoding="async" />
                      ) : null}
                    </span>
                    <span className="rc-meta">
                      <b>
                        {x.l.beds} bed / {x.l.area} m²
                      </b>
                      <span>{floorWord(x.floor)} floor</span>
                    </span>
                    <span className="rc-foot">
                      <span>{x.l.name}</span>
                      <span>{priceText(x)}</span>
                    </span>
                    <span className="rc-go" aria-hidden="true">
                      View <i>→</i>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <nav className="rz-pn g" aria-label="Other residences">
        <a href={`/residences/${prev.id}/`} rel="prev">
          <span className="cap">Previous</span>
          <span className="rz-pn-n">No. {prev.code}</span>
        </a>
        <a href="/residences/" className="rz-pn-all">
          <span className="cap">All residences</span>
          <span className="rz-pn-g" aria-hidden="true">
            {all.map((x) => (
              <i key={x.id} className={x.id === h.id ? 'on' : ''} />
            ))}
          </span>
        </a>
        <a href={`/residences/${next.id}/`} rel="next">
          <span className="cap">Next</span>
          <span className="rz-pn-n">No. {next.code}</span>
        </a>
      </nav>
    </>
  )
}
