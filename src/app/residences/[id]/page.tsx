import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Prefill } from '@/components/Client'
import { FloorKey } from '@/components/FloorKey'
import { Arrow, Crumb, Ph } from '@/components/bits'
import { Pictures } from '@/components/Pictures'
import { PlanViewer, SaveButton } from '@/components/Residences'
import { MarkSeen } from '@/components/Seen'
import type { Shot } from '@/components/Viewer'
import {
  CGI,
  STATUS,
  bedsArea,
  floorName,
  floorWord,
  getHome,
  homes,
  homesOf,
  inWords,
  onFloor,
  priceAlone,
  sqm,
  type Home,
} from '@/lib/content'
import { DoorWay } from '@/components/FrontDoor'
import { Lamp } from '@/components/Lamp'
import { NamePlate } from '@/components/NamePlate'
import { SendHome } from '@/components/Postcard'
import { Door, Icon, type IconName } from '@/components/icons'
import { StegaServices } from '@/components/StegaServices'
import { StegaLinks } from '@/components/StegaLinks'
import { stegaHomeLinks } from '@/lib/stegaPaths'
import { stegaTwin } from '@/lib/stega'
import { picturesNote, picturesOf } from '@/lib/pictures'
import { tourNote, tourOf } from '@/lib/tour'
import { SITE, seo } from '@/lib/seo'
import { Ld, homeLd } from '@/components/Ld'
import { COMMA, t, u } from '@/lib/i18n'
import { Italic } from '@/lib/text'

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
    title: t('{name} No. {code}, apartment for sale in Limassol', { code: h.code, name: h.p.name }),
    description: t('No. {code}: {beds}, about {area} m² {floor} of {name}, {place}. Plan, rooms and viewing requests.', { code: h.code, beds: t('{count} bedrooms', { count: h.l.beds, n: h.l.beds }), area: h.l.area, floor: onFloor(h.floor), name: h.p.name, place: h.p.location }),
    card: `residence-${h.project}-${h.code}`,
  })
}

/** The nearest front doors: the home across the landing, then the ones above and below on the same side. */
function neighbours(h: Home) {
  return homesOf(h.project)
    .filter((x) => x.id !== h.id && x.status !== 'sold')
    .sort(
      (a, b) =>
        Number(a.floor !== h.floor) - Number(b.floor !== h.floor) ||
        Number(a.layout !== h.layout) - Number(b.layout !== h.layout) ||
        Math.abs(a.floor - h.floor) - Math.abs(b.floor - h.floor) ||
        b.floor - a.floor,
    )
    .slice(0, 3)
}

/** Where a neighbour's door is, seen from this one. */
function whereTo(h: Home, x: Home) {
  const d = x.floor - h.floor
  if (!d) return t('Next door')
  if (Math.abs(d) === 1) return d > 0 ? t('One floor up') : t('One floor down')
  return t(d > 0 ? '{count} floors up' : '{count} floors down', { count: inWords(Math.abs(d)).replace(/^./, (c) => c.toUpperCase()), n: Math.abs(d) })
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
  const side = l.side === 'right' ? t('right-hand') : t('left-hand')
  const shots: Shot[] = [
    ...(l.plan
      ? [
          {
            src: l.plan,
            title: t('This home'),
            alt: t('Floor plan of residence {code}: {rooms}.', { code: h.code, rooms: l.rooms.map(([r, a]) => `${r.toLowerCase()} ${sqm(a)}`).join(COMMA) }),
          },
        ]
      : []),
    ...(l.floorPlan
      ? [
          {
            src: l.floorPlan,
            title: t('The whole floor'),
            alt: t('{floor}, whole plan: residence {code} is the {side} home, its neighbour is faded.', { floor: floorName(h.floor), code: h.code, side }),
          },
        ]
      : []),
  ]
  const pay = p.payment
  const facts: [string, string][] = [
    ['Status', STATUS[h.status]],
    ['Bedrooms', String(l.beds)],
    ['Bathrooms', String(l.baths)],
    ['Interior', t('about {size}', { size: sqm(l.area) })],
    ['Balconies', t('about {size}', { size: sqm(l.balcony) })],
    ['Floor', t('{floor} of {floors}', { floor: floorWord(h.floor), floors: inWords(floors) })],
    ['Layout', l.name],
    ['Price', priceAlone(h)],
  ]
  const sim = neighbours(h)
  const inside = (p.renders ?? [])
    .filter((r) => r.kind === 'interior' && (!r.layout || r.layout === l.key) && (!r.homes || r.homes.includes(h.code)))
    .sort((a, b) => Number(b.shows === h.code) - Number(a.shows === h.code)) // a picture of this very home first
  const note = picturesNote(h, inside[0]?.shows === h.code)
  const lead = inside[0]
  const msg = t("I'd like to view residence No. {code} at {name}.", { code: h.code, name: p.name })
  const tour = tourOf(p.slug)
  const inTour = tour?.home.id === h.id // the 3D tour goes through this very home
  return (
    <>
      <Ld data={homeLd(h)} />
      <section className="phero g rz-head" data-bg="door">
        <Crumb items={[['Cavo Sol', '/'], [t('Residences'), '/residences/'], [t('No. {code}', { code: h.code })]]} />
        <div className="rz-hgrid">
          <div className="rz-title">
            <p className="cap">
              <a href={u(`/projects/${p.slug}/`)}>{p.name}</a> <i className="odot" aria-hidden="true" /> {p.location}
            </p>
            <h1 className="rz-no">
              <span className="rz-nol">{t('No.')}</span>
              <span className="rz-num">{h.code}</span>
            </h1>
            <p className="rz-sub" data-r="p">{t('{beds} and {baths} {floor}, the {side} home of two.', { beds: t('{count} bedrooms', { count: inWords(l.beds), n: l.beds }).replace(/^./, (c) => c.toUpperCase()), baths: t('{count} bathrooms', { count: inWords(l.baths), n: l.baths }), floor: onFloor(h.floor), side })}</p>
          </div>
          {lead && !h.door ? (
            <div className="rz-pic" data-px-w="">
              <Ph className="arch" src={lead.image} alt={lead.caption} />
              <p className="cap">
                {lead.caption}. {CGI}.
              </p>
            </div>
          ) : h.door ? (
            // the home shows its front door: it opens when the page does
            <div className="rz-pic rz-front dr-go">
              {/* a lemon lantern would not show its own light */}
              <Lamp tone={h.door.frame === 'lemon' ? 'sun' : h.door.frame} />
              <DoorWay code={h.code} door={h.door} phone={58} sizes="(max-width: 900px) 50vw, 30vw">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {tour && inTour ? <img src={tour.inside} alt="" /> : null}
              </DoorWay>
              {tour && inTour ? (
                // through the open door one sees the living room, and walks in
                <a className="rz-in" href={`${u(tour.path)}?room=${tour.rooms[0].id}`}>
                  <span>
                    {t('3D tour')}
                    <i />
                  </span>
                </a>
              ) : null}
              {/* the mat says "come in", the way it is said in Cyprus */}
              <span className="mat" data-tone={h.door.leaf} style={{ ['--mat' as string]: `var(--d-${h.door.leaf})` }} aria-hidden="true">
                Kopiaste
              </span>
              <div className="rz-wall">
                <NamePlate guest />
                <Prefill className="bell" project={p.name} residence={h.code} msg={msg}>
                  <span className="sr">{t('Ring the bell of No. {code}', { code: h.code })}</span>
                </Prefill>
              </div>
            </div>
          ) : l.mood ? (
            <div className="rz-pic" data-px-w="">
              <Ph className="arch" src={l.mood} alt="" />
              <p className="cap">{t('A picture for the mood. The real interiors of {name} are still to come.', { name: p.name })}</p>
            </div>
          ) : null}
        </div>
        {h.door ? (
          // the landing's mosaic floor
          <span className="mosaic rz-floor" aria-hidden="true" />
        ) : null}
      </section>

      <section className="rz g" data-bg="light">
        <aside className="rz-facts" aria-label={t('Key facts')}>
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
                  {t(k)}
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
              <span className="ab-t">{t('Book a viewing')}</span>
              <Door name="calendar" />
            </Prefill>
            <SaveButton id={h.id} label={t('residence {code}', { code: h.code })} big />
            <SendHome
              code={h.code}
              url={SITE + u(`/residences/${h.id}/`)}
              title={t('Residence {code}, {name}', { code: h.code, name: p.name })}
              address={[`${floorName(h.floor)}, ${t('No. {code}', { code: h.code })}`, p.name, p.location]}
            />
          </div>
          {p.twin?.enabled && stegaTwin(p.slug) ? (
            <p className="rz-3d">
              <Arrow href={u(`/projects/${p.slug}/explore/?r=${encodeURIComponent(h.code)}`)}>{t('See No. {code} in the 3D building', { code: h.code })}</Arrow>
            </p>
          ) : null}
          {tour ? (
            <div className="rz-3d">
              <Arrow href={u(tour.path)}>{t('See the rooms in 3D')}</Arrow>
              {inTour ? null : <p className="soft">{tourNote(tour, h)}</p>}
            </div>
          ) : null}
          {tour?.parking ? (
            <p className="rz-3d">
              <Arrow href={`${u(tour.path)}?room=parking-${h.code}`}>{t('See its parking space')}</Arrow>
            </p>
          ) : null}
          {pay ? (
            <p className="rz-pay">
              <b>{pay.deposit}%</b>{' '}{t('to reserve, the balance over {months} months.', { months: inWords(pay.months), n: pay.months })}</p>
          ) : null}
          <StegaLinks links={stegaHomeLinks(p, h.code)} title={t('This home with our technology partner')} home={`${h.project}:${h.code}`} status={h.status} compact />
          <StegaServices compact />
        </aside>

        <div className="rz-main" style={h.door ? { ['--rw' as string]: `var(--d-${h.door.window})` } : undefined}>
          {shots.length ? (
            <PlanViewer shots={shots} download={l.plan} rooms={l.rooms} walk={l.walk} />
          ) : (
            <Ph className="flat" caption={t('Plan coming soon')} style={{ aspectRatio: '4/5' }} />
          )}

          <div className="rz-two">
            <div className="rz-key">
              <p className="cap">{t('Where it is in the building')}</p>
              <FloorKey
                floors={floors}
                perFloor={perFloor}
                floor={h.floor}
                pos={pos}
                label={t('Residence {code} is on floor {floor}, the {side} home. Covered parking is on the ground floor.', { code: h.code, floor: h.floor, side })}
              />
              <p className="soft">{t('{floor}, {side} home. {ground} on the ground floor.', { floor: floorName(h.floor), side, ground: p.building?.ground ?? t('Parking') })}</p>
            </div>
            <div className="rz-rooms">
              <p className="cap">{t('Rooms')}</p>
              <table>
                <tbody>
                  {l.rooms.map(([r, a], i) => (
                    <tr key={r + i}>
                      <th scope="row">
                        {l.walk ? <span className="rw-no">{i + 1}</span> : null}
                        {r}
                      </th>
                      <td>{sqm(a)}</td>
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
          <h2 className="bigt bigt-s sech" id="in-t"><Italic text={t('Inside *No. {code}*', { code: h.code })} /></h2>
          {note ? <p className="pics-note">{note}</p> : null}
          <Pictures items={picturesOf(inside, tour)} label={t('Inside residence {code}', { code: h.code })}>
            <p className="cgi">{t('{cgi}. Finishes, furniture and views may differ.', { cgi: CGI })}</p>
          </Pictures>
        </section>
      ) : null}

      {sim.length ? (
        <section className="rz-sim sandb" data-bg="sand" aria-labelledby="sim-t">
          <div className="rz-sim-in g">
            <h2 className="bigt bigt-s" id="sim-t"><Italic text={t('More homes *like this*')} /></h2>
            <ul className="nb">
              {sim.map((x) => (
                <li key={x.id} data-st={x.status} data-home={`${x.project}:${x.code}`}>
                  <a href={u(`/residences/${x.id}/`)}>
                    <DoorWay code={x.code} door={x.door} phone={26} sizes="16vw" />
                    <span className="nb-x">{whereTo(h, x)}</span>
                    <span className="nb-n">{x.code}</span>
                    <span className="nb-m">{bedsArea(x.l.beds, x.l.area)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <nav className="rz-pn g" aria-label={t('Other residences')}>
        <a href={u(`/residences/${prev.id}/`)} rel="prev">
          <span className="cap">{t('Previous')}</span>
          <span className="rz-pn-n">{t('No. {code}', { code: prev.code })}</span>
        </a>
        <a href={u('/residences/')} className="rz-pn-all">
          <span className="cap">{t('All residences')}</span>
          <span className="rz-pn-g" aria-hidden="true">
            {all.map((x) => (
              <i key={x.id} className={x.id === h.id ? 'on' : ''} />
            ))}
          </span>
        </a>
        <a href={u(`/residences/${next.id}/`)} rel="next">
          <span className="cap">{t('Next')}</span>
          <span className="rz-pn-n">{t('No. {code}', { code: next.code })}</span>
        </a>
      </nav>
    </>
  )
}
