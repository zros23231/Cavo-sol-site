import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Pins, Prefill, Strip } from '@/components/Client'
import { Arrow, CircleLink, Crumb, Note, Ph, Ticks, TypeSlider } from '@/components/bits'
import { CoastMap, type MapStop } from '@/components/CoastMap'
import { Cutout } from '@/components/Cutout'
import { Dapple, Glance } from '@/components/Layers'
import { Lockup } from '@/components/marks'
import { Italic } from '@/lib/text'
import { CGI, STATUS, announcedProjects, eur, floorWord, getProject, homesOf, inWords, pages, priceText } from '@/lib/content'
import { Ar, Icon, iconFor } from '@/components/icons'
import { StegaVerified } from '@/components/StegaServices'
import { StegaLinks } from '@/components/StegaLinks'
import { stegaPlaceLinks } from '@/lib/stegaPaths'
import { stegaTwin } from '@/lib/stega'
import { StegaTwin } from '@/components/StegaTwin'
import { srcSet } from '@/lib/img'
import { seo } from '@/lib/seo'
import { Ld, projectLd } from '@/components/Ld'

export const dynamicParams = false
export const generateStaticParams = () => announcedProjects.map((p) => ({ slug: p.slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug)
  return p
    ? seo({ path: `/projects/${p.slug}/`, title: p.seo?.title ?? p.name, description: p.seo?.description ?? p.summary, card: `project-${p.slug}` })
    : {}
}

const tbc = (v: unknown, fmt: (x: never) => string = (x) => String(x)) =>
  v == null ? <b className="tbc">to confirm</b> : <b>{fmt(v as never)}</b>

export default async function ProjectPage({ params }: Props) {
  const p = getProject((await params).slug)
  if (!p) notFound()
  const hs = homesOf(p.slug).sort((a, b) => a.floor - b.floor || a.code.localeCompare(b.code))
  const pay = p.payment
  const view = (i: number) => p.amenityViews?.[i] ?? null
  // real photographs first, then renders (each marked CGI): exterior and aerial, then interiors
  const order = { aerial: 0, exterior: 1, interior: 2 } as const
  const pics = [
    ...(p.gallery ?? []).filter((g): g is { image: string; caption: string } => !!g.image),
    ...[...(p.renders ?? [])].sort((a, b) => order[a.kind] - order[b.kind]).map((r) => ({ image: r.image, caption: `${r.caption} (CGI)` })),
  ]
  return (
    <>
      <Ld data={projectLd(p, homesOf(p.slug).length)} />
      <section className="phero g" data-bg="light">
        <Cutout art="judas-hang" at="pjhero" flip="x" tilt={3} sway={7} depth={0.5} eager />
        <Crumb items={[['Cavo Sol', '/'], ['Projects', '/projects/'], [`N°${p.number}`]]} />
        <h1 className="pmark" style={{ margin: '28px 0 0' }}>
          <Lockup emblem={p.emblem} name={p.name} sub={p.byline} />
        </h1>
        <div className="facts">
          <div>
            <span>Location</span>
            <b>{p.location}</b>
          </div>
          <div>
            <span>Residences</span>
            {tbc(p.residencesCount)}
          </div>
          <div>
            <span>From</span>
            {tbc(p.fromPrice, eur)}
          </div>
          <div>
            <span>Delivery</span>
            {tbc(p.delivery)}
          </div>
        </div>
        <StegaVerified project={p.slug} />
        {p.twin?.enabled && (
          <div className="pcta">
            <Arrow href={`/projects/${p.slug}/explore/`}>Explore the building in 3D and choose a residence</Arrow>
            <CircleLink href={`/projects/${p.slug}/explore/`}>Open in 3D</CircleLink>
          </div>
        )}
        <Ph
          className={`arch pinned${p.heroImage ? ' cgi-hero' : p.heroMood ? ' mood' : ''}`}
          sizes="100vw"
          src={p.heroImage ?? p.heroMood}
          caption={p.heroImage ? p.heroCaption : (p.heroMoodCaption ?? p.heroCaption)}
          style={{ height: p.heroImage ? undefined : 'clamp(320px,70vh,820px)', marginTop: 'clamp(24px,3vw,40px)' }}
        >
          {p.heroImage ? (
            <>
              <Pins pins={p.pins} />
              {p.heroCaption ? <figcaption className="mood-cap">{p.heroCaption}</figcaption> : null}
            </>
          ) : p.heroMood && p.heroMoodCaption ? (
            <figcaption className="mood-cap">{p.heroMoodCaption}</figcaption>
          ) : null}
        </Ph>
      </section>

      <section className="sec g" data-bg="light">
        <Dapple at="pstate" />
        <div className="statement-wrap">
          <p className="cap">The project</p>
          <div>
            <p className="statement rv">{p.statement}</p>
            {p.description?.map((d, i) => (
              <p className="soft" style={{ marginTop: i ? 0 : 28 }} key={i} data-r="p">
                {d}
              </p>
            ))}
            <div className="links">
              <Prefill project={p.name}>
                <span className="lt">Enquire</span> <Ar />
              </Prefill>
              <Arrow href="#viewing">Book a viewing</Arrow>
              <Arrow href="#enquire" wa>
                WhatsApp
              </Arrow>
            </div>
          </div>
        </div>
      </section>

      {p.glance ? (
        <Glance name={p.name} title={<Italic text={p.glance.title} />} image={p.glance.image} alt={p.glance.alt} note={p.glance.note} facts={p.glance.facts}>
          {p.glance.link ? <Arrow href={p.glance.link.href}>{p.glance.link.label}</Arrow> : null}
        </Glance>
      ) : null}

      {stegaTwin(p.slug) ? (
        <section className="sec g" data-bg="light" id="in-3d" aria-labelledby="t3d">
          <div className="sechead bighead">
            <h2 className="bigt bigt-s" id="t3d">
              The building <em>in 3D</em>
            </h2>
            <Arrow href={`/projects/${p.slug}/explore/`}>Choose a residence in 3D</Arrow>
          </div>
          <StegaTwin project={p.slug} height={620} loadLabel={`Explore ${p.name} in 3D`} />
        </section>
      ) : p.twin?.enabled && p.twin.model ? (
        <section className="sec g" data-bg="light" id="in-3d" aria-labelledby="t3d">
          <div className="sechead bighead">
            <h2 className="bigt bigt-s" id="t3d">
              The building <em>in 3D</em>
            </h2>
          </div>
          <a className="mtw-door" href={`/projects/${p.slug}/explore/`} aria-label={`Open ${p.name} in 3D`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${p.twin.model}/still.webp`} alt={`${p.name} seen from the street corner, in the 3D view`} width={1600} height={1100} loading="lazy" />
            <span>Turn the building</span>
          </a>
          <p className="cgi">{p.twin.note}</p>
        </section>
      ) : null}

      {pay && (
        <section className="sec g sandb" data-bg="sand" id="plan">
          <h2 className="bigt bigt-s sech">
            The payment <em>plan</em>
          </h2>
          <div className="pay" style={{ borderTop: '1px solid var(--ink)', paddingTop: 28 }}>
            <b data-pct={pay.deposit}>{pay.deposit}%</b>
            <div>
              <p className="payline">on reservation, then the balance over {inWords(pay.months)} months.</p>
              <Ticks months={pay.months} />
            </div>
            <span />
            <div className="tl">
              <span>Reservation</span>
              <span>Month {pay.months}</span>
            </div>
          </div>
          <Note>{pay.note}</Note>
        </section>
      )}

      {p.types?.length ? (
        <section className="sec g sldr peachb" data-bg="peach">
          <TypeSlider
            label="Residence types"
            items={p.types}
            action={(name, href) =>
              href ? (
                <Arrow href={href}>See the homes</Arrow>
              ) : (
                <Prefill project={p.name} msg={`I'd like to know more about ${name} at ${p.name}.`}>
                  <span className="lt">Ask about {name}</span> <Ar />
                </Prefill>
              )
            }
          />
        </section>
      ) : null}

      {hs.length ? (
        <section className="sec g" data-bg="light" id="residences">
          <h2 className="bigt bigt-s sech">
            Every <em>residence</em>
          </h2>
          <div className="hl" role="group" aria-label={`Residences at ${p.name}`}>
            <div className="hl-r hl-h" aria-hidden="true">
              <span>No.</span>
              <span>Floor</span>
              <span className="x">Layout</span>
              <span>Size</span>
              <span className="x">Status</span>
              <span className="x">Price</span>
              <span aria-hidden="true" />
            </div>
            {hs.map((h) => (
              <a className="hl-r" key={h.id} href={`/residences/${h.id}/`} data-hov={h.l.plan ?? ''} data-st={h.status} data-home={`${h.project}:${h.code}`}>
                <span className="hl-no"><span className="sr">Residence </span>{h.code}</span>
                <span>{floorWord(h.floor)}</span>
                <span className="x">{h.l.name}</span>
                <span>
                  {h.l.beds} bed / {h.l.area} m²
                </span>
                <span className="x hl-st">
                  <i aria-hidden="true" />
                  <span data-st-text="">{STATUS[h.status]}</span>
                </span>
                <span className="x">{priceText(h)}</span>
                <span className="hl-go" aria-hidden="true"><Icon name="arrow" /></span>
              </a>
            ))}
          </div>
          <div className="hl-more">
            <Arrow href={`/residences/?project=${p.slug}`}>Filter and compare</Arrow>
          </div>
          <Note>{p.typesNote}</Note>
        </section>
      ) : null}

      <section className="sec g" style={{ paddingTop: 0 }} data-bg="light">
        <h2 className="bigt bigt-s sech">
          The <em>location</em>
        </h2>
        {p.geo ? (
          <CoastMap
            home={{ label: p.name, sub: p.location, ...p.geo }}
            stops={pages.limassol.distances as MapStop[]}
            title={`By car from ${p.name}`}
            note={pages.limassol.distancesNote}
          />
        ) : (
          <div data-px-w="">
            <Ph className="flat" src={p.mapImage} caption={p.mapCaption} style={{ aspectRatio: '16/7' }} />
          </div>
        )}
        <div className="loc-stega">
          <StegaLinks links={stegaPlaceLinks(p)} title="Location and nearby with our technology partner" />
        </div>
      </section>

      {p.amenities?.length ? (
        <section className="amen g dark" data-bg="dark" aria-label="Amenities">
          <div className="amen-pic">
            <Ph className="archs">
              {p.amenities.map((a, i) => (
                <span key={`i${a}`} className={`amen-ic${view(i) ? ' amen-v' : ''}${i ? '' : ' on'}`} aria-hidden="true">
                  {view(i) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={view(i)!.image}
                      srcSet={srcSet(view(i)!.image)}
                      sizes={`(max-width: 991px) ${Math.round(100 * view(i)!.zoom)}vw, ${Math.round(60 * view(i)!.zoom)}vw`}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      style={{ '--x': `${view(i)!.x}%`, '--y': `${view(i)!.y}%`, '--z': view(i)!.zoom } as CSSProperties}
                    />
                  ) : (
                    <Icon name={iconFor(a, 'home')} />
                  )}
                </span>
              ))}
              {p.amenities.map((a, i) => (
                <figcaption key={a} className={i ? '' : 'on'}>
                  {view(i) ? CGI : a}
                </figcaption>
              ))}
            </Ph>
          </div>
          <div className="amen-side">
            <p className="cap">Amenities</p>
            <h2 className="amen-t">
              Everything <em>within the gates.</em>
            </h2>
            <span className="amen-n cap" aria-hidden="true">
              01 / {String(p.amenities.length).padStart(2, '0')}
            </span>
            <ul className="amen-list">
              {p.amenities.map((a) => (
                <li key={a}>
                  <Icon name={iconFor(a, 'home')} />
                  {a}
                </li>
              ))}
            </ul>
            <Note>{p.amenitiesNote}</Note>
          </div>
        </section>
      ) : null}

      {p.architecture ? (
        <section className={`arw${p.architecture.kind === 'plan' ? ' arw--plan' : ''}`} data-bg="light" aria-label="Architecture">
          <div className="arw-sticky">
            <div className="arw-pic">
              <Ph
                src={p.architecture.image}
                caption={p.architecture.caption}
                alt={p.architecture.kind === 'plan' ? p.architecture.caption : ''}
              >
                {p.architecture.kind === 'plan' && p.architecture.image ? <figcaption>{p.architecture.caption}</figcaption> : null}
              </Ph>
            </div>
            <div className="arw-l" aria-hidden="true" />
            <div className="arw-r" aria-hidden="true" />
            <div className="arw-copy g">
              <h2 className="arw-t">
                <Italic text={p.architecture.title} />
              </h2>
              <p data-r="p">{p.architecture.text}</p>
            </div>
          </div>
        </section>
      ) : null}

      {pics.length ? (
        <section className="g sandb" style={{ paddingBlock: 'clamp(72px,12vw,180px)' }} data-bg="sand">
          <h2 className="bigt bigt-s sech">
            In <em>pictures</em>
          </h2>
          <Strip items={pics} label="Gallery" />
          {p.renders?.length ? <p className="cgi">Pictures marked CGI: {CGI.toLowerCase()}. Finishes, furniture and views may differ.</p> : null}
        </section>
      ) : null}

      <section className="g" id="viewing" style={{ paddingBottom: 'clamp(16px,3vw,48px)' }} data-bg="light">
        <Cutout art="almond" at="viewing" tilt={6} sway={8} delay={2} depth={0.8} />
        <div className="big2" data-dim="">
          <Prefill className="dimi" project={p.name} msg={`Please send me the ${p.name} brochure.`}>
            <Icon name="brochure" className="bi" />
            <h3>
              Get the brochure <Ar />
            </h3>
            <p className="soft">Plans, specification and the payment schedule in one PDF.</p>
          </Prefill>
          <Prefill className="dimi" project={p.name} msg={`I'd like to book a viewing at ${p.name}.`}>
            <Icon name="calendar" className="bi" />
            <h3>
              Book a viewing <Ar />
            </h3>
            <p className="soft">On site, at our office, or by video call.</p>
          </Prefill>
        </div>
      </section>
    </>
  )
}
