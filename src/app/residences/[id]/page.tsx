import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Prefill } from '@/components/Client'
import { FloorKey } from '@/components/FloorKey'
import { Arrow, Crumb, Ph } from '@/components/bits'
import { ResidenceCard } from '@/components/ResidenceCard'
import { PlanViewer, SaveButton, type Shot } from '@/components/Residences'
import { MarkSeen } from '@/components/Seen'
import {
  CGI,
  STATUS,
  floorWord,
  getHome,
  homes,
  homesOf,
  inWords,
  priceText,
  type Home,
} from '@/lib/content'
import { Door, Icon, type IconName } from '@/components/icons'
import { StegaServices } from '@/components/StegaServices'
import { StegaLinks } from '@/components/StegaLinks'
import { stegaHomeLinks } from '@/lib/stegaPaths'
import { stegaTwin } from '@/lib/stega'
import { Strip } from '@/components/Client'
import { seo } from '@/lib/seo'
import { Ld, homeLd } from '@/components/Ld'

const FACT_ICON: Record<string, IconName> = {
  Bedrooms: 'bed',
  Bathrooms: 'bath',
  Interior: 'area',
  Balconies: 'balcony',
  Floor: 'floor',
  Layout: 'home',
  Price: 'payment',
}

export const dynamicParams = false
export const generateStaticParams = () => homes.map((h) => ({ id: h.id }))

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const h = getHome((await params).id)
  if (!h) return {}
  return seo({
    path: `/residences/${h.id}/`,
    title: `No. ${h.code}, ${h.p.name}`,
    description: `${h.l.beds} bedrooms, about ${h.l.area} m² on the ${floorWord(h.floor).toLowerCase()} floor of ${h.p.name}, ${h.p.location}. Plan, rooms and viewing requests.`,
    card: `residence-${h.project}-${h.code}`,
  })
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
            title: 'This home',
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
  const inside = (p.renders ?? []).filter((r) => r.kind === 'interior' && (!r.layout || r.layout === l.key))
  const lead = inside[0]
  const msg = `I'd like to view residence No. ${h.code} at ${p.name}.`
  return (
    <>
      <Ld data={homeLd(h)} />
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
          {lead ? (
            <div className="rz-pic" data-px-w="">
              <Ph className="arch" src={lead.image} alt={lead.caption} />
              <p className="cap">
                {lead.caption}. {CGI}.
              </p>
            </div>
          ) : l.mood ? (
            <div className="rz-pic" data-px-w="">
              <Ph className="arch" src={l.mood} alt="" />
              <p className="cap">A picture for the mood. The real interiors of {p.name} are still to come.</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="rz g" data-bg="light">
        <aside className="rz-facts" aria-label="Key facts">
          <dl>
            {facts.map(([k, v]) => (
              <div
                key={k}
                className={k === 'Status' ? 'rz-st' : undefined}
                data-st={k === 'Status' ? h.status : undefined}
                data-home={k === 'Status' ? `${h.project}:${h.code}` : undefined}
              >
                <dt>
                  {FACT_ICON[k] ? <Icon name={FACT_ICON[k]} /> : null}
                  {k}
                </dt>
                <dd>
                  {k === 'Status' ? <i aria-hidden="true" /> : null}
                  <span data-st-text={k === 'Status' ? '' : undefined}>{v}</span>
                </dd>
              </div>
            ))}
          </dl>
          <MarkSeen id={h.id} />
          <div className="rz-acts">
            <Prefill className="ab ab--ink rz-cta" project={p.name} residence={h.code} msg={msg}>
              <span className="ab-fill" aria-hidden="true" />
              <span className="ab-t">Book a viewing</span>
              <Door name="calendar" />
            </Prefill>
            <SaveButton id={h.id} label={`residence ${h.code}`} big />
            <button
              type="button"
              className="sharebtn"
              data-share=""
              data-share-title={`Residence ${h.code}, ${p.name}`}
              data-share-text={`Residence ${h.code} at ${p.name} by Cavo Sol`}
            >
              <Icon name="share" />
              Send this home to someone
            </button>
          </div>
          {p.twin?.enabled && stegaTwin(p.slug) ? (
            <p className="rz-3d">
              <Arrow href={`/projects/${p.slug}/explore/?r=${encodeURIComponent(h.code)}`}>See No. {h.code} in the 3D building</Arrow>
            </p>
          ) : null}
          {pay ? (
            <p className="rz-pay">
              <b>{pay.deposit}%</b> to reserve, the balance over {inWords(pay.months)} months.
            </p>
          ) : null}
          <StegaLinks links={stegaHomeLinks(p, h.code)} title="This home with our technology partner" home={`${h.project}:${h.code}`} status={h.status} compact />
          <StegaServices compact />
        </aside>

        <div className="rz-main">
          {shots.length ? (
            <PlanViewer shots={shots} download={l.plan} />
          ) : (
            <Ph className="flat" caption="Plan coming soon" style={{ aspectRatio: '4/5' }} />
          )}

          <div className="rz-two">
            <div className="rz-key">
              <p className="cap">Where it is in the building</p>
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

      {inside.length > 1 ? (
        <section className="g sandb rz-renders" data-bg="sand" aria-labelledby="in-t">
          <h2 className="bigt bigt-s sech" id="in-t">
            Inside <em>No. {h.code}</em>
          </h2>
          <Strip items={inside.map((r) => ({ image: r.image, caption: r.caption }))} label={`Inside residence ${h.code}`} />
          <p className="cgi">{CGI}. Finishes, furniture and views may differ.</p>
        </section>
      ) : null}

      {sim.length ? (
        <section className="rz-sim sandb" data-bg="sand" aria-labelledby="sim-t">
          <div className="rz-sim-in g">
            <h2 className="bigt bigt-s" id="sim-t">
              More homes <em>like this</em>
            </h2>
            <ul className="rgrid rgrid-s">
              {sim.map((x, i) => (
                <ResidenceCard h={x} i={i} key={x.id} save />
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
