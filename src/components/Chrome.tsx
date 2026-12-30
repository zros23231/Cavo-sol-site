import type { CSSProperties } from 'react'

import { announcedProjects, homes, playable, settings, pages } from '@/lib/content'
import { livePosts } from '@/lib/posts'

import { Badge, Emblem, Giant, Seal } from './marks'
import { Sound } from './Sound'
import { StegaMark } from './StegaMark'
import { Icon } from './icons'
import { small } from '@/lib/img'
import { HeartMark } from './Details'
import { CyprusNow } from './CyprusNow'
import { Year } from './LocalTime'
import { constructionOf } from '@/lib/construction'
import { tourOf } from '@/lib/tour'
import { LanguagePick, LanguageRow } from './Language'
import { RTL, t, u } from '@/lib/i18n'

const nav = () => {
  const main = announcedProjects[0]
  const pic = (k: string) => settings.menuPictures?.[k] ?? null
  const tour = main && tourOf(main.slug)
  return [
    ...(main
      ? [
          {
            href: `/projects/${main.slug}/`,
            label: main.name,
            k: `N°${main.number}`,
            pic: main.cardImage ?? main.heroImage ?? null,
          },
        ]
      : []),
    ...(homes.length
      ? [
          {
            href: '/residences/',
            label: t('Residences'),
            k: String(homes.length).padStart(2, '0'),
            pic: pic('residences') ?? '/media/mood/13-gallery-linen.webp',
          },
        ]
      : []),
    ...(main?.twin?.enabled
      ? [
          {
            href: `/projects/${main.slug}/explore/`,
            label: t('Explore {name}', { name: main.name }),
            k: '3D',
            pic: pic('explore'),
          },
        ]
      : []),
    ...(tour ? [{ href: tour.path, label: t('3D tour'), k: tour.home.code, pic: tour.inside }] : []),
    { href: '/projects/', label: t('Projects'), k: '', pic: pic('projects') },
    { href: '/about/', label: t('About'), k: '', pic: pic('about') },
    { href: '/living-in-limassol/', label: t('Living in Limassol'), k: '', pic: pic('limassol') },
    { href: '/buying-in-cyprus/', label: t('Buying in Cyprus'), k: '', pic: pic('buying') },
    ...(livePosts.length ? [{ href: '/journal/', label: t('Journal'), k: '', pic: pic('journal') }] : []),
    { href: '/contact/', label: t('Contact'), k: '', pic: pic('contact') },
  ]
}

export function Header() {
  const langs = settings.languages
  const main = announcedProjects[0]
  return (
    <>
      <header id="hdr" data-theme="">
        {settings.music?.tracks.some(playable) ? (
          <Sound label={settings.music.label} note={settings.music.note} tracks={settings.music.tracks.filter(playable)}>
            <a className="hseal" href={u('/')} aria-label={t('Cavo Sol Developments · Cyprus · home')}>
              <Badge uid="hcirc">
                <Emblem uid="qHdr" className="hs-mark" />
              </Badge>
            </a>
          </Sound>
        ) : (
          <a className="hseal" href={u('/')} aria-label={t('Cavo Sol Developments · Cyprus · home')}>
            <Badge uid="hcirc">
              <Emblem uid="qHdr" className="hs-mark" />
            </Badge>
          </a>
        )}
        <div className="hr">
          <div className="hr-main">
            {homes.length ? (
              <a className="hbig" href={u('/residences/')} data-roll="">
                <span className="lt">{t('Choose a residence')}</span>
              </a>
            ) : main ? (
              <a className="hbig" href={u(`/projects/${main.slug}/`)} data-roll="">
                <span className="lt">{main.name}</span>
              </a>
            ) : null}
            <span className="hr-sub">
              {homes.length ? (
                <a className="hsaved" href={u('/residences/?saved=1')} data-roll="" data-saved="" hidden>
                  <HeartMark />
                  <span className="lt">{t('Saved')}</span>
                  <b data-saved-n="">0</b>
                </a>
              ) : null}
              <a className="henq" href="#enquire" data-roll="">
                <span className="lt">{t('Book a viewing')}</span>
              </a>
              <a href={u('/contact/')} data-roll="">
                <span className="lt">{t('Contact')}</span>
              </a>
            </span>
          </div>
          {langs.length > 1 ? <LanguagePick languages={langs} /> : null}
          <button type="button" id="mopen" aria-expanded="false" aria-controls="menu" data-roll="">
            <span className="lt">{t('Menu')}</span>
            <span className="mi" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>
      <div className="menu" id="menu" role="dialog" aria-modal="true" aria-label={t('Menu')} style={{ '--n': nav().length } as CSSProperties}>
        <div className="top">
          <span className="hseal">
            <Badge uid="mcirc">
              <Emblem uid="qMenu" className="hs-mark" />
            </Badge>
          </span>
          <button type="button" id="mclose" className="mclose" data-roll="">
            <span className="lt">{t('Close')}</span>
            <span className="mi x" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
        <div className="m-mid">
          <nav aria-label={t('Main')} data-dim="">
            {nav().map((n) => (
              <a href={u(n.href)} key={n.href} data-dim-item="">
                <small>{n.k}</small>
                <span className="ml">
                  <span className="r1">{n.label}</span>
                  <span className="r2" aria-hidden="true">
                    {n.label}
                  </span>
                </span>
              </a>
            ))}
          </nav>
          <div className="m-pic" aria-hidden="true">
            <div className="m-frame">
              <div className="m-win">
                {/* the lining: it fills the arch until a page is pointed at */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="m-lin" data-src="/media/pattern/menu.webp" width={840} height={1050} alt="" decoding="async" />
                {nav().map((n, i) =>
                  n.pic ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={n.href}
                      className="m-img"
                      data-i={i}
                      data-src={small(n.pic)}
                      alt=""
                      decoding="async"
                    />
                  ) : null,
                )}
              </div>
            </div>
            <span className="m-cap" id="mcap" data-rest={pages.about.turns.label} />
          </div>
        </div>
        {langs.length > 1 ? <LanguageRow languages={langs} /> : null}
        <div className="bot cap">
          <CyprusNow mode="menu" city={settings.city} greetings={settings.greetings} />
          <a href={`mailto:${settings.email}`}>{settings.email}</a>
          {homes.length ? (
            <a className="msaved" href={u('/residences/?saved=1')} data-saved="" hidden>
              <HeartMark />{t('Saved residences')}{' '}<b data-saved-n="">0</b>
            </a>
          ) : null}
          <a href="#enquire">{t('Talk to us')}{' '}<Icon name="arrow" /></a>
        </div>
      </div>
    </>
  )
}

/** Up or down arrow of the lift's call buttons. */
function Tri({ up }: { up?: boolean }) {
  return (
    <svg viewBox="0 0 10 8" width="10" height="8" aria-hidden="true" focusable="false">
      <path d={up ? 'M5 1 9 7H1z' : 'M5 7 1 1h8z'} />
    </svg>
  )
}

/**
 * Fixed chrome: the page is a building and the scroll rail is its lift. The roof is the top of the page, the
 * ground floor is its foot, every section is a floor with a tick on the shaft, and the cabin is an arch door
 * with the sun inside. Its doors close while the page moves and open when it stops. The scroll cue is the
 * lift's call plate (one floor up, one floor down); phones get a small arch button that rides back to the top.
 */
export function Rail() {
  const lift = settings.lift ?? { down: t('Going down'), up: t('Going up'), roof: 'R', ground: 'G', top: t('Back up to the top') }
  return (
    <>
      <div className="rail" id="rail" data-theme="" data-roof={lift.roof} data-ground={lift.ground} aria-hidden="true">
        <span className="rail-hit" />
        <span className="rail-a" />
        <span className="rail-b" />
        <span className="rail-fl" />
        <span className="rail-t">
          <span className="cab">
            <i className="disc" />
          </span>
          <span className="rail-n">
            <Tri up />
            <b>{lift.roof}</b>
            <Tri />
          </span>
        </span>
      </div>
      <div className="sdown" id="sdown" data-theme="" aria-hidden="true">
        <span className="call">
          <button type="button" tabIndex={-1} data-lift="up" disabled>
            <Tri up />
          </button>
          <button type="button" tabIndex={-1} data-lift="down">
            <Tri />
          </button>
        </span>
        <span className="call-l">
          <span data-d="down">{lift.down}</span>
          <span data-d="up">{lift.up}</span>
        </span>
      </div>
      <button type="button" className="liftm" id="liftm" aria-label={lift.top}>
        <Tri up />
        <b aria-hidden="true">{lift.roof}</b>
      </button>
    </>
  )
}

/** Note that trails the pointer over picture pins, and its phone version. */
export function Tips() {
  return (
    <>
      <div className="ftip" id="ftip" aria-hidden="true">
        <div className="ftip-c">
          <h4 />
          <p />
        </div>
      </div>
      <div
        className="psheet"
        id="psheet"
        hidden
        role="dialog"
        aria-modal="true"
        aria-label={t('Detail')}
      >
        <div className="ps-over" data-close-sheet="" />
        <div className="ps-card">
          <h4 />
          <p />
          <button type="button" className="lnk" data-close-sheet="">
            <span className="lt">{t('Close')}</span> <i><Icon name="close" /></i>
          </button>
        </div>
      </div>
    </>
  )
}

const COMMA = RTL ? '، ' : ', '

/** "@cavosol" for an Instagram link, the label for anything else. */
export const handle = (url: string, label: string) => {
  const m = url.match(/instagram\.com\/([^/?#]+)/)
  return m ? '@' + m[1] : label
}

export function Footer() {
  const main = announcedProjects[0]
  return (
    <footer className="g" data-bg="warm">
      {/* the pattern: the door turned three ways and the emblem. After sunset in Cyprus a few doors are lit */}
      <div className="fpat" aria-hidden="true">
        {[1, 5, 13, 21].map((i) => (
          <i key={i} style={{ ['--i' as string]: i }} />
        ))}
      </div>
      <div className="f-in">
        <div className="fcols" data-dim="">
          <div>
            <p className="cap">
              {settings.company}
              <br />
              {settings.address ? (
                settings.mapLink ? (
                  <a href={settings.mapLink} target="_blank" rel="noopener">
                    {settings.address.split('\n').slice(0, 2).join(COMMA)}{COMMA}{settings.address.split('\n')[2]?.replace(/^.*\d{4}\s*/, '')}
                  </a>
                ) : (
                  settings.address.split('\n').slice(0, 2).join(COMMA)
                )
              ) : (
                settings.city
              )}
              <br />
              <a href={`mailto:${settings.email}`} className="ic-l">
                <Icon name="mail" />
                {settings.email}
              </a>
              {(settings.socials ?? []).map((x) => (
                <span key={x.url}>
                  <br />
                  <a href={x.url} className="ic-l" target="_blank" rel="noopener me">
                    {/instagram\.com/.test(x.url) ? <Icon name="instagram" /> : null}
                    <bdi>{handle(x.url, x.label)}</bdi>
                  </a>
                </span>
              ))}
              {settings.phone ? (
                <>
                  <br />
                  <a href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`} className="ic-l">
                    <Icon name="phone" />
                    <bdi dir="ltr">{settings.phone}</bdi>
                  </a>
                </>
              ) : null}
            </p>
          </div>
          <div>
            {main && (
              <a href={u(`/projects/${main.slug}/`)} data-dim-item="">
                {main.name}
              </a>
            )}
            {main && constructionOf(main.slug) ? (
              <a href={u(`/projects/${main.slug}/construction/`)} data-dim-item="">{t('Construction')}</a>
            ) : null}
            <a href={u('/projects/')} data-dim-item="">{t('Projects')}</a>
          </div>
          <div>
            <a href={u('/about/')} data-dim-item="">{t('About')}</a>
            {livePosts.length ? (
              <a href={u('/journal/')} data-dim-item="">{t('Journal')}</a>
            ) : null}
            <a href={u('/contact/')} data-dim-item="">{t('Contact')}</a>
          </div>
          <div>
            <a href={u('/buying-in-cyprus/')} data-dim-item="">{t('Buying in Cyprus')}</a>
            <a href={u('/living-in-limassol/')} data-dim-item="">{t('Living in Limassol')}</a>
            <a href={u('/privacy/')} data-dim-item="">{t('Privacy and cookies')}</a>
          </div>
        </div>
        <div className="fbrand">
          <Seal uid="qFtr" className="fb-mark" />
          <div className="fb-word">
            <Giant className="fwm" label={null} />
            <p className="fb-sub">
              <span>{t('Curating your island home')}</span>
              {/* the hour in Cyprus right now: a buyer abroad sees at a glance whether the office is awake */}
              <CyprusNow mode="footer" city={settings.city} greetings={settings.greetings} />
            </p>
          </div>
        </div>
        <div className="legal-line cap">
          <span>
            © <Year built={new Date().getFullYear()} /> {settings.legalName}
          </span>
          <span className="moodnote">{t('Pictures are mood images and computer-generated views, not photographs of our developments.')}</span>
          <span className="fpartner">
            <span>{t('Technology partner')}</span>
            <StegaMark label="" height={14} />
          </span>
          <a href="#top" className="totop seal" aria-label={t('Cavo Sol Developments · Cyprus · back to top')} data-tip={settings.lift?.up ?? t('Going up')} data-tip-up="">
            <Badge uid="fcirc">
              <span className="seal-up">
                <Tri up />
              </span>
            </Badge>
          </a>
        </div>
      </div>
    </footer>
  )
}
