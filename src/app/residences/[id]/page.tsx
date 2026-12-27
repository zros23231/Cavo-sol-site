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
  floorName,
  floorWord,
  getHome,
  homes,
  homesOf,
  inWords,
  onFloor,
  priceText,
  sqm,
  type Home,
} from '@/lib/content'
import { HomeDoor } from '@/components/HomeDoor'
import { Door, Icon, type IconName } from '@/components/icons'
import { StegaServices } from '@/components/StegaServices'
import { StegaLinks } from '@/components/StegaLinks'
import { stegaHomeLinks } from '@/lib/stegaPaths'
import { stegaTwin } from '@/lib/stega'
import { Strip } from '@/components/Client'
import { seo } from '@/lib/seo'
import { Ld, homeLd } from '@/components/Ld'
import { t, u } from '@/lib/i18n'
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
    description: t('{beds}, about {area} m² {floor} of {name}, {place}. Plan, rooms and viewing requests.', { beds: t('{count} bedrooms', { count: h.l.beds, n: h.l.beds }), area: h.l.area, floor: onFloor(h.floor), name: h.p.name, place: h.p.location }),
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
  const side = l.side === 'right' ? t('right-hand') : t('left-hand')
  const shots: Shot[] = [
    ...(l.plan
      ? [
          {
            src: l.plan,
            title: t('This home'),
            alt: t('Floor plan of residence {code}: {rooms}.', { code: h.code, rooms: l.rooms.map(([r, a]) => `${r.toLowerCase()} ${sqm(a)}`).join(', ') }),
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
    ['Price', h.status !== 'sold' && !(h.showPrice && h.price) ? t('Contact us') : priceText(h)],
  ]
  const sim = similar(h)
  const inside = (p.renders ?? []).filter((r) => r.kind === 'interior' && (!r.layout || r.layout === l.key))
  const lead = inside[0]
  const msg = t("I'd like to view residence No. {code} at {name}.", { code: h.code, name: p.name })
  return (
    <>
      <Ld data={homeLd(h)} />
      <section className="phero g rz-head" data-bg="light">
        <Crumb items={[['Cavo Sol', '/'], [t('Residences'), '/residences/'], [t('No. {code}', { code: h.code })]]} />
        <div className="rz-hgrid">
          <div className="rz-title">
            <HomeDoor door={h.door} className="rz-door" />
            <p className="cap">
              <a href={u(`/projects/${p.slug}/`)}>{p.name}</a> <i className="odot" aria-hidden="true" /> {p.location}
            </p>
            <h1 className="rz-no">
              <span className="rz-nol">{t('No.')}</span>
              <span className="rz-num">{h.code}</span>
            </h1>
            <p className="rz-sub" data-r="p">{t('{beds} and {baths} {floor}, the {side} home of two.', { beds: t('{count} bedrooms', { count: inWords(l.beds), n: l.beds }).replace(/^./, (c) => c.toUpperCase()), baths: t('{count} bathrooms', { count: inWords(l.baths), n: l.baths }), floor: onFloor(h.floor), side })}</p>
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
              <p className="cap">{t('A picture for the mood. The real interiors of {name} are still to come.', { name: p.name })}</p>
            </div>
          ) : null}
        </div>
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
            <button
              type="button"
              className="sharebtn"
              data-share=""
              data-share-title={t('Residence {code}, {name}', { code: h.code, name: p.name })}
              data-share-text={t('Residence {code} at {name} by Cavo Sol', { code: h.code, name: p.name })}
            >
              <Icon name="share" />{t('Send this home to someone')}</button>
          </div>
          {p.twin?.enabled && stegaTwin(p.slug) ? (
            <p className="rz-3d">
              <Arrow href={u(`/projects/${p.slug}/explore/?r=${encodeURIComponent(h.code)}`)}>{t('See No. {code} in the 3D building', { code: h.code })}</Arrow>
            </p>
          ) : null}
          {pay ? (
            <p className="rz-pay">
              <b>{pay.deposit}%</b>{' '}{t('to reserve, the balance over {months} months.', { months: inWords(pay.months), n: pay.months })}</p>
          ) : null}
          <StegaLinks links={stegaHomeLinks(p, h.code)} title={t('This home with our technology partner')} home={`${h.project}:${h.code}`} status={h.status} compact />
          <StegaServices compact />
        </aside>

        <div className="rz-main">
          {shots.length ? (
            <PlanViewer shots={shots} download={l.plan} />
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
                      <th scope="row">{r}</th>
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
          <Strip items={inside.map((r) => ({ image: r.image, caption: r.caption }))} label={t('Inside residence {code}', { code: h.code })} />
          <p className="cgi">{t('{cgi}. Finishes, furniture and views may differ.', { cgi: CGI })}</p>
        </section>
      ) : null}

      {sim.length ? (
        <section className="rz-sim sandb" data-bg="sand" aria-labelledby="sim-t">
          <div className="rz-sim-in g">
            <h2 className="bigt bigt-s" id="sim-t"><Italic text={t('More homes *like this*')} /></h2>
            <ul className="rgrid rgrid-s">
              {sim.map((x, i) => (
                <ResidenceCard h={x} i={i} key={x.id} save />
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
