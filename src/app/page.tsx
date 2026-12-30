import { DayDusk, Prefill, Strip } from '@/components/Client'
import { Arrow, CircleLink, Note, Ph, Ticks, TypeSlider } from '@/components/bits'
import { Cutout } from '@/components/Cutout'
import { Giant, Lockup, Mark } from '@/components/marks'
import { ResidenceCard } from '@/components/ResidenceCard'
import { PostStamp } from '@/components/Seen'
import { CATEGORY, CGI, STAGE, featuredProject as p, homes, homesOf, inWords, monthYear, pages } from '@/lib/content'
import { livePosts as posts } from '@/lib/posts'
import { Italic, WithSun } from '@/lib/text'
import { HousePick } from '@/components/HousePick'
import { Ar, Door, Icon } from '@/components/icons'
import { small } from '@/lib/img'
import { seo } from '@/lib/seo'
import { ArchOpen, Chapters, Dapple, Pack, type Chapter } from '@/components/Layers'
import { RTL, t, u } from '@/lib/i18n'
import { tourOf } from '@/lib/tour'
import { Wall } from '@/components/Wall'

export const metadata = seo({ path: '/', title: t('Property developer in Cyprus, new homes in Limassol'), description: pages.home.intro })

/** How fast each collage picture travels past the pinned title (1 = a third of the screen either way). */
const SPEEDS = [0.9, -0.35, 1.3, 0.5]

/** Fill {deposit}, {Deposit} (in words, capitalised), {months} (in words), {monthsN} and {count} in chapter text. */
const fill = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (m, k: string) => v[k] ?? m)
const cap1 = (t: string) => t.replace(/^./, (c) => c.toUpperCase())

export default function Home() {
  const h = pages.home
  const pay = p.payment
  const c = h.collage
  const tour = tourOf(p.slug)
  const hs = homesOf(p.slug)
    .filter((x) => x.status !== 'sold')
    .sort((a, b) => b.floor - a.floor || a.code.localeCompare(b.code))
    .slice(0, 3)
  const ao = h.archOpen
  const fv: Record<string, string> = {
    deposit: String(pay?.deposit ?? ''),
    Deposit: cap1(inWords(pay?.deposit ?? 0)),
    months: inWords(pay?.months ?? 0),
    monthsN: String(pay?.months ?? ''),
    count: inWords(homesOf(p.slug).length),
  }
  const chs: Chapter[] = h.chapters.map((c) => ({
    name: c.name,
    title: fill(c.title, fv),
    text: fill(c.text, fv),
    image: c.image,
    plan: 'plan' in c ? Boolean(c.plan) : false,
    link: 'link' in c && c.link ? <Arrow href={c.link.href}>{c.link.label}</Arrow> : undefined,
  }))
  return (
    <>
      <section className="hero g" data-hzoom="" data-bg="light">
        <div className="meta cap">
          <span>{h.kicker}</span>
          <a href={u(`/projects/${p.slug}/`)}>
            N°{p.number} {p.name}{RTL ? '،' : ','} {STAGE[p.stage].toLowerCase()} <Icon name="arrow" />
          </a>
        </div>
        <Giant />
        <div className="heroframe">
          <DayDusk day={h.heroDay} dusk={h.heroDusk} />
          <Cutout art="judas-hang" at="hero" flip="x" tilt={3} sway={7} depth={1.2} eager />
        </div>
        <div className="heroline">
          <h1>
            <Italic text={h.heading} />
          </h1>
          <div>
            <p className="soft">{h.intro}</p>
            <Arrow href={u(`/projects/${p.slug}/`)}>{t('Discover {name}', { name: p.name })}</Arrow>
          </div>
        </div>
      </section>

      <section className="archsec" data-bg="sand">
        <div className="archsec-bg" aria-hidden="true" />
        <Dapple at="statement" />
        <Cutout art="almond" at="statement" flip="x" tilt={4} sway={8.5} delay={2} depth={0.8} />
        <div className="archsec-in g">
          <svg className="ctext" viewBox="0 0 1000 500" aria-hidden="true">
            <defs>
              <path id="carc" d="M90 500 A410 410 0 0 1 910 500" />
            </defs>
            {RTL ? (
              // Arabic letters join, and Safari takes them apart on a curve: the words stand on a straight line there
              <text data-circle-text="" x="500" y="118" textAnchor="middle">{t('Before you buy')}</text>
            ) : (
              <text data-circle-text="">
                <textPath href="#carc" startOffset="50%" textAnchor="middle">{t('Before you buy')}</textPath>
              </text>
            )}
          </svg>
          <div className="archsec-mid">
            <span className="cap">{t('Developments')}</span>
            <Mark emblem="cs" />
            <span className="cap">{t('Cyprus')}</span>
          </div>
          <span className="vline" data-r="l" aria-hidden="true" />
          <div className="statement-wrap">
            <p className="cap">{h.statementLabel}</p>
            <p className="statement">
              <WithSun text={h.statement} />
            </p>
          </div>
        </div>
      </section>

      <section className="collage sandb" data-bg="sand" aria-labelledby="col-h">
        <div className="col-t g">
          <p className="cap">{c.label}</p>
          <h2 className="bigt" id="col-h">
            <Italic text={c.title} />
          </h2>
          <p className="col-p" data-r="p">
            {c.text}
          </p>
          <Arrow href={u('/living-in-limassol/')}>{c.link}</Arrow>
        </div>
        <div className="col-imgs">
          {c.items.map((it, i) => (
            <div className={`col-i col-i${i + 1}`} data-speed={SPEEDS[i % SPEEDS.length]} key={i}>
              <Ph className="flat" sizes="(max-width: 700px) 50vw, 24vw" src={it.image} caption={it.caption} />
            </div>
          ))}
        </div>
      </section>

      <ArchOpen words={ao.words} image={ao.image} place={ao.place} line={ao.line} />

      <section className="sec g featsec" data-bg="light">
        <div className="feat">
          <a href={u(`/projects/${p.slug}/`)} aria-label={`${t('{name} project page', { name: p.name })}. ${p.heroImage ? CGI : t('Photograph coming soon')}`} className="imgcard" data-cur={t('View')}>
            <Ph className={`archs${p.heroImage ? ' cgi-card' : ''}`} src={p.heroTall ?? p.heroImage ?? p.cardImage} caption={t('Photograph coming soon')}>
              {p.heroImage ? <figcaption className="mood-cap">{CGI}</figcaption> : null}
            </Ph>
          </a>
          <div>
            <div className="no">
              <span>N°{p.number}</span>
              <span>{p.location}</span>
              <span>{STAGE[p.stage]}</span>
            </div>
            <Lockup emblem={p.emblem} name={p.name} sub={p.byline} />
            <p className="soft" style={{ marginTop: 28 }}>
              {p.summary}
            </p>
            <dl className="rows">
              <div>
                <dt>{t('Location')}</dt>
                <dd>{p.location}</dd>
              </div>
              <div>
                <dt>{t('Residences')}</dt>
                <dd className={p.residencesCount ? '' : 'it soft'}>{p.residencesCount ?? t('to be announced')}</dd>
              </div>
              <div>
                <dt>{p.delivery ? t('Completion') : t('Price and completion')}</dt>
                <dd>{p.delivery ?? <a href={u('/contact/')}>{t('Contact us')}</a>}</dd>
              </div>
            </dl>
            {pay && (
              <div className="pay">
                <b data-pct={pay.deposit}>{pay.deposit}%</b>
                <div>
                  <p style={{ margin: '0 0 10px' }}>{t('to reserve, then the balance over {months} months.', { months: inWords(pay.months), n: pay.months })}</p>
                  <Ticks months={pay.months} />
                </div>
                <span />
                <div className="tl">
                  <span>{t('Reservation')}</span>
                  <span>{t('Month {months}', { months: pay.months })}</span>
                </div>
              </div>
            )}
            <div className="links">
              <Arrow href={u(`/projects/${p.slug}/`)}>{t('View the project')}</Arrow>
              {p.twin?.enabled && <Arrow href={u(`/projects/${p.slug}/explore/`)}>{t('Explore in 3D')}</Arrow>}
              {tour ? <Arrow href={u(tour.path)}>{t('3D tour')}</Arrow> : null}
              <Arrow href={u(`/projects/${p.slug}/#viewing`)}>{t('Book a viewing')}</Arrow>
            </div>
          </div>
        </div>
      </section>

      {p.types?.length ? (
        <section className="sec g sldr peachb" data-bg="peach">
          <TypeSlider
            label={t('Residences at {name}', { name: p.name })}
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

      {hs.length ? (
        <section className="sec g hres" data-bg="light" aria-labelledby="hres-t">
          <Cutout art="judas-long" at="hres" flip="x" tilt={-6} sway={6.5} delay={3.5} depth={1.3} />
          <div className="hres-head">
            <h2 className="bigt bigt-s" id="hres-t"><Italic text={t('Choose a *residence*')} /></h2>
            <div className="hres-side">
              <p className="soft" data-r="p">{t('{count} homes at {name}, each with its plan, floor and rooms. Save the ones you like and book a viewing.', { count: cap1(inWords(homes.length)), name: p.name, n: homes.length })}</p>
              <CircleLink href={u('/residences/')}>{t('View all residences')}</CircleLink>
            </div>
          </div>
          <ul className="rgrid hres-row">
            {hs.map((x, i) => (
              <ResidenceCard h={x} i={i} key={x.id} save />
            ))}
          </ul>
        </section>
      ) : null}

      {pay ? <Chapters id="chs" label={h.chaptersLabel} items={chs} /> : null}

      <section className="g pin dark" id="pin" data-bg="dark">
        <p className="cap">{h.galleryLabel}</p>
        <span className="count" aria-hidden="true">
          01 / {String(h.gallery.length).padStart(2, '0')}
        </span>
        <Strip items={h.gallery} label={t('Photographs')} />
      </section>

      <Pack title={<Italic text={h.pack.title} />} line={h.pack.line} items={h.pack.items}>
        <Arrow href={h.pack.link.href}>{h.pack.link.label}</Arrow>
      </Pack>

      <Wall title={<Italic text={h.wall.title} />} words={<Italic text={h.wall.words} />} line={h.wall.line} home={homes.find((x) => x.code === '202')}>
        <Arrow href={h.wall.link.href}>{h.wall.link.label}</Arrow>
      </Wall>

      <section className="sec g sandb" data-bg="sand">
        <Dapple at="nums" flip />
        <Cutout art="bougainvillea" at="nums" flip="xy" sway={7.5} delay={4.5} depth={0} />
        <h2 className="bigt bigt-s">
          <Italic text={h.numbersLabel} />
        </h2>
        <div className="nums">
          {h.numbers.map((n) => (
            <div key={n.text}>
              <b>
                <span data-n={n.value}>{n.value}</span>
                {n.suffix ? <small className="nsuf"><span className="sr">{' '}</span>{n.suffix}</small> : null}
              </b>
              <p className="soft">{n.text}</p>
            </div>
          ))}
        </div>
        <Note>{h.numbersNote}</Note>
      </section>

      {posts.length ? (
      <section className="sec g" data-bg="light">
        <div className="sechead bighead">
          <h2 className="bigt bigt-s"><Italic text={t('The *journal*')} /></h2>
          <Arrow href={u('/journal/')}>{t('All entries')}</Arrow>
        </div>
        <div className="idx idx--st" data-dim="">
          {posts.slice(0, 3).map((j) => (
            <a href={u(`/journal/${j.slug}/`)} key={j.slug} data-hov={small(j.cover) ?? ''} data-dim-item="">
              <PostStamp slug={j.slug} cover={j.cover} />
              <span className="cap d">{monthYear(j.date)}</span>
              <span className="t">{j.title}</span>
              <span className="cap k">{CATEGORY[j.category]}</span>
              <span aria-hidden="true" className="jarr"><Icon name="arrow" /></span>
            </a>
          ))}
        </div>
        <Note>{h.journalNote}</Note>
      </section>
      ) : null}

      {homes.length ? (
        <section className="ctab sunb" data-bg="sun">
          <Cutout art="almond" at="ctab" tilt={4} sway={8} delay={5} depth={0.9} />
          <div className="g ctab-in">
            <p className="cap">{p.name}</p>
            <h2><Italic text={t('Two homes to a floor. *Choose yours.*')} /></h2>
            <p data-r="p">{t('See every plan, save the ones you like, and book a viewing when you are ready.')}</p>
            <a className="ab ab--line" href={u('/residences/')}>
              <span className="ab-fill" aria-hidden="true" />
              <span className="ab-t">{t('View all residences')}</span>
              <Door />
            </a>
            {p.building ? (
              <div className="ctab-pk">
                <HousePick homes={homesOf(p.slug)} floors={p.building.floors} perFloor={p.building.perFloor} label={t('Choose a residence at {name}', { name: p.name })} />
                <p className="cap">{t('Pick a window to open that home.')}</p>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </>
  )
}
