import { BuildTeaser } from '@/components/Construction'
import { CutOpen } from '@/components/CutOpen'
import { FrontDoor } from '@/components/FrontDoor'
import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Pins, Prefill } from '@/components/Client'
import { Arrow, CircleLink, Crumb, Note, Ph, Ticks, TypeSlider } from '@/components/bits'
import { CoastMap, type MapStop } from '@/components/CoastMap'
import { Cutout } from '@/components/Cutout'
import { Dapple, Glance } from '@/components/Layers'
import { Landing } from '@/components/Landing'
import { Lockup } from '@/components/marks'
import { Pictures } from '@/components/Pictures'
import { Italic } from '@/lib/text'
import { CGI, STATUS, announcedProjects, bedsArea, eur, floorName, floorWord, getProject, homesOf, inWords, pages, priceAlone } from '@/lib/content'
import { Ar, Icon, iconFor } from '@/components/icons'
import { StegaVerified } from '@/components/StegaServices'
import { StegaLinks } from '@/components/StegaLinks'
import { stegaPlaceLinks } from '@/lib/stegaPaths'
import { stegaTwin } from '@/lib/stega'
import { StegaTwin } from '@/components/StegaTwin'
import { FULL, srcSet } from '@/lib/img'
import { picturesOf, smallPrint } from '@/lib/pictures'
import { seo } from '@/lib/seo'
import { Ld, projectLd } from '@/components/Ld'
import { t, u } from '@/lib/i18n'
import { tourOf } from '@/lib/tour'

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
  v == null ? <b className="tbc">{t('to be announced')}</b> : <b>{fmt(v as never)}</b>

export default async function ProjectPage({ params }: Props) {
  const p = getProject((await params).slug)
  if (!p) notFound()
  const tour = tourOf(p.slug)
  const hs = homesOf(p.slug).sort((a, b) => a.floor - b.floor || a.code.localeCompare(b.code))
  const pay = p.payment
  const view = (i: number) => p.amenityViews?.[i] ?? null
  // real photographs first, then renders (each marked CGI)
  const pics = [
    ...(p.gallery ?? []).flatMap((g) => (g.image ? [{ src: g.image, title: g.caption, alt: g.caption }] : [])),
    ...picturesOf(p.renders ?? [], tour),
  ]
  return (
    <>
      <Ld data={projectLd(p, homesOf(p.slug).length)} />
      <section className="phero g" data-bg="light">
        <Cutout art="judas-hang" at="pjhero" flip="x" tilt={3} sway={7} depth={0.5} eager />
        <Crumb items={[['Cavo Sol', '/'], [t('Projects'), '/projects/'], [`N°${p.number}`, undefined, p.name]]} />
        <h1 className="pmark" style={{ margin: '28px 0 0' }}>
          <Lockup emblem={p.emblem} name={p.name} sub={p.byline} />
        </h1>
        <div className="facts">
          <div>
            <span>{t('Location')}</span>
            <b>{p.location}</b>
          </div>
          <div>
            <span>{t('Residences')}</span>
            {tbc(p.residencesCount)}
          </div>
          {p.fromPrice == null && p.delivery == null ? (
            // neither is settled yet: one cell that sends the buyer to the enquiry form
            <div style={{ gridColumn: 'span 2' }}>
              <span>{t('Price and completion')}</span>
              <b className="tbc"><a href="#viewing">{t('Contact us')}</a></b>
            </div>
          ) : (
            <>
              <div>
                <span>{t('From')}</span>
                {p.fromPrice == null ? <b className="tbc"><a href="#viewing">{t('Contact us')}</a></b> : tbc(p.fromPrice, eur)}
              </div>
              <div>
                <span>{t('Completion')}</span>
                {p.delivery == null ? <b className="tbc"><a href="#viewing">{t('Contact us')}</a></b> : tbc(p.delivery)}
              </div>
            </>
          )}
        </div>
        <StegaVerified project={p.slug} />
        {tour ? (
          <div className="pcta">
            <Arrow href={u(tour.path)}>{t('See the rooms of No. {code} in 3D', { code: tour.home.code })}</Arrow>
            <CircleLink href={u(tour.path)}>{t('3D tour')}</CircleLink>
          </div>
        ) : null}
        {p.twin?.enabled && (
          <div className="pcta">
            <Arrow href={u(`/projects/${p.slug}/explore/`)}>{t('Explore the building in 3D and choose a residence')}</Arrow>
            <CircleLink href={u(`/projects/${p.slug}/explore/`)}>{t('Open in 3D')}</CircleLink>
          </div>
        )}
        <Ph
          className={`arch pinned${p.heroImage ? ' cgi-hero' : p.heroMood ? ' mood' : ''}`}
          sizes={FULL}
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
          <p className="cap">{t('The project')}</p>
          <div>
            <p className="statement rv">{p.statement}</p>
            {p.description?.map((d, i) => (
              <p className="soft" style={{ marginTop: i ? 0 : 28 }} key={i} data-r="p">
                {d}
              </p>
            ))}
            <div className="links">
              <Prefill project={p.name}>
                <span className="lt">{t('Ask us about it')}</span> <Ar />
              </Prefill>
              <Arrow href="#viewing">{t('Book a viewing')}</Arrow>
              <Arrow href="#enquire" wa>{t('WhatsApp')}</Arrow>
            </div>
          </div>
        </div>
      </section>

      {p.glance ? (
        <Glance name={p.name} title={<Italic text={p.glance.title} />} image={p.glance.image} tall={p.glance.tall} alt={p.glance.alt} note={p.glance.note} facts={p.glance.facts}>
          {p.glance.link ? <Arrow href={p.glance.link.href}>{p.glance.link.label}</Arrow> : null}
        </Glance>
      ) : null}

      {stegaTwin(p.slug) ? (
        <section className="sec g" data-bg="light" id="in-3d" aria-labelledby="t3d">
          <div className="sechead bighead">
            <h2 className="bigt bigt-s" id="t3d"><Italic text={t('The building *in 3D*')} /></h2>
            <Arrow href={u(`/projects/${p.slug}/explore/`)}>{t('Choose a residence in 3D')}</Arrow>
          </div>
          <StegaTwin project={p.slug} height={620} loadLabel={t('Explore {name} in 3D', { name: p.name })} />
        </section>
      ) : null}

      {pics.length ? (
        <section className="sec g" data-bg="light" id="pictures" aria-labelledby="pics-t">
          <div className="sechead bighead">
            <h2 className="bigt bigt-s" id="pics-t"><Italic text={t('In *pictures*')} /></h2>
            {tour ? <Arrow href={u(tour.path)}>{t('See the rooms of No. {code} in 3D', { code: tour.home.code })}</Arrow> : null}
          </div>
          <Pictures items={pics} label={t('Gallery')}>
            {p.renders?.length ? <p className="cgi">{t('Pictures marked CGI: {cgi}. Finishes, furniture and views may differ.', { cgi: CGI.toLowerCase() })}</p> : null}
          </Pictures>
        </section>
      ) : null}

      {pay && (
        <section className="sec g sandb" data-bg="sand" id="plan">
          <h2 className="bigt bigt-s sech"><Italic text={t('The payment *plan*')} /></h2>
          <div className="pay" style={{ borderTop: '1px solid var(--ink)', paddingTop: 28 }}>
            <b data-pct={pay.deposit}>{pay.deposit}%</b>
            <div>
              <p className="payline">{t('to reserve, then the balance over {months} months.', { months: inWords(pay.months), n: pay.months })}</p>
              <Ticks months={pay.months} />
            </div>
            <span />
            <div className="tl">
              <span>{t('Reservation')}</span>
              <span>{t('Month {months}', { months: pay.months })}</span>
            </div>
          </div>
          <Note>{pay.note}</Note>
        </section>
      )}

      <BuildTeaser project={p.slug} />

      {p.types?.length ? (
        <section className="sec g sldr peachb" data-bg="peach">
          <TypeSlider
            label={t('Residence types')}
            items={p.types}
            action={(name, href) =>
              href ? (
                <Arrow href={href}>{t('See the homes')}</Arrow>
              ) : (
                <Prefill project={p.name} msg={t("I'd like to know more about {home} at {name}.", { home: name, name: p.name })}>
                  <span className="lt">{t('Ask about {name}', { name })}</span> <Ar />
                </Prefill>
              )
            }
          />
        </section>
      ) : null}

      {p.cutOpen && hs.length ? (
        <CutOpen
          title={<Italic text={p.cutOpen.title} />}
          text={p.cutOpen.text}
          note={p.cutOpen.note}
          homes={hs.filter((h) => h.l.side === 'left')}
        />
      ) : null}

      {p.landing && hs.some((h) => h.door) ? (
        <Landing
          name={p.name}
          title={<Italic text={p.landing.title} />}
          text={p.landing.text}
          homes={hs.map((h) => ({
            place: p.landing?.fromStairs?.indexOf(h.l.side ?? 'left') ?? 0,
            id: h.id,
            code: h.code,
            floor: h.floor,
            door: h.door,
            status: h.status,
            floorName: floorName(h.floor),
            taken: h.status === 'available' ? undefined : STATUS[h.status],
            sub: bedsArea(h.l.beds, h.l.area),
          }))}
        />
      ) : null}

      {hs.length ? (
        <section className="sec g" data-bg="light" id="residences">
          <h2 className="bigt bigt-s sech"><Italic text={t('Every *residence*')} /></h2>
          <div className="hl" role="group" aria-label={t('Residences at {name}', { name: p.name })}>
            <div className="hl-r hl-h" aria-hidden="true">
              <span>{t('No.')}</span>
              <span>{t('Floor')}</span>
              <span className="x">{t('Layout')}</span>
              <span>{t('Size')}</span>
              <span className="x">{t('Status')}</span>
              <span className="x">{t('Price')}</span>
              <span aria-hidden="true" />
            </div>
            {hs.map((h) => (
              <a className="hl-r" key={h.id} href={u(`/residences/${h.id}/`)} data-hov={h.l.plan ?? ''} data-st={h.status} data-home={`${h.project}:${h.code}`}>
                <span className="hl-no">
                  <span className="hl-d"><FrontDoor door={h.door} leaves /></span>
                  <span><span className="sr">{t('Residence')}{' '}</span>{h.code}</span>
                </span>
                <span>
                  <span aria-hidden="true">{floorWord(h.floor)}</span>
                  <span className="sr">{floorName(h.floor)}</span>
                </span>
                <span className="x">{h.l.name}</span>
                <span>{bedsArea(h.l.beds, h.l.area)}</span>
                <span className="x hl-st">
                  <i aria-hidden="true" />
                  <span data-st-text="">{STATUS[h.status]}</span>
                </span>
                <span className="x">{priceAlone(h)}</span>
                <span className="hl-go" aria-hidden="true"><Icon name="arrow" /></span>
              </a>
            ))}
          </div>
          <div className="hl-more">
            <Arrow href={u(`/residences/?project=${p.slug}`)}>{t('Compare the homes')}</Arrow>
          </div>
          <Note>{p.typesNote}</Note>
        </section>
      ) : null}

      <section className="sec g" style={{ paddingTop: 0 }} data-bg="light">
        <h2 className="bigt bigt-s sech"><Italic text={t('The *location*')} /></h2>
        {p.geo ? (
          <CoastMap
            home={{ label: p.name, sub: p.location, ...p.geo }}
            stops={pages.limassol.distances as MapStop[]}
            title={t('By car from {name}', { name: p.name })}
            note={pages.limassol.distancesNote}
          />
        ) : (
          <div data-px-w="">
            <Ph className="flat" src={p.mapImage} caption={p.mapCaption} style={{ aspectRatio: '16/7' }} />
          </div>
        )}
        <div className="loc-stega">
          <StegaLinks links={stegaPlaceLinks(p)} title={t('Location and nearby with our technology partner')} />
        </div>
      </section>

      {p.amenities?.length ? (
        <section className="amen g dark" data-bg="dark" aria-label={t('Amenities')}>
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
                  {view(i) ? smallPrint(p.renders?.find((r) => r.image === view(i)!.image)) : a}
                </figcaption>
              ))}
            </Ph>
          </div>
          <div className="amen-side">
            <p className="cap">{t('Amenities')}</p>
            <h2 className="amen-t"><Italic text={t('What comes *with the building.*')} /></h2>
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
        <section className={`arw${p.architecture.kind === 'plan' ? ' arw--plan' : ''}`} data-bg="light" aria-label={t('Architecture')}>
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

      <section className="g" id="viewing" style={{ paddingBottom: 'clamp(16px,3vw,48px)' }} data-bg="light">
        <Cutout art="almond" at="viewing" tilt={6} sway={8} delay={2} depth={0.8} />
        <div className="big2" data-dim="">
          <Prefill className="dimi" project={p.name} msg={t('Please send me the {name} brochure.', { name: p.name })}>
            <Icon name="brochure" className="bi" />
            <h3>{p.brochure ? t('Get the brochure') : t('Ask for the brochure')}{' '}<Ar />
            </h3>
            <p className="soft">
              {p.brochure
                ? t('The plans, the sizes and the payment terms in one PDF.')
                : t('We are still finishing it. Write to us and we will send it when it is ready.')}
            </p>
          </Prefill>
          <Prefill className="dimi" project={p.name} msg={t("I'd like to book a viewing at {name}.", { name: p.name })}>
            <Icon name="calendar" className="bi" />
            <h3>{t('Book a viewing')}{' '}<Ar />
            </h3>
            <p className="soft">{t('On site, at our office, or by video call.')}</p>
          </Prefill>
        </div>
      </section>
    </>
  )
}
