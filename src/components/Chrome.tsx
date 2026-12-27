import { announcedProjects, homes, livePosts, playable, settings } from '@/lib/content'

import { Badge, Emblem, Giant, Seal } from './marks'
import { Sound } from './Sound'
import { StegaMark } from './StegaMark'
import { Icon } from './icons'
import { small } from '@/lib/img'
import { HeartMark } from './Details'
import { LocalTime } from './LocalTime'

const nav = () => {
  const main = announcedProjects[0]
  const pic = (k: string) => settings.menuPictures?.[k] ?? null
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
            label: 'Residences',
            k: String(homes.length).padStart(2, '0'),
            pic: pic('residences') ?? '/media/mood/13-gallery-linen.webp',
          },
        ]
      : []),
    ...(main?.twin?.enabled
      ? [
          {
            href: `/projects/${main.slug}/explore/`,
            label: `Explore ${main.name}`,
            k: '3D',
            pic: pic('explore'),
          },
        ]
      : []),
    { href: '/projects/', label: 'Projects', k: '', pic: pic('projects') },
    { href: '/about/', label: 'About', k: '', pic: pic('about') },
    { href: '/living-in-limassol/', label: 'Living in Limassol', k: '', pic: pic('limassol') },
    { href: '/buying-in-cyprus/', label: 'Buying in Cyprus', k: '', pic: pic('buying') },
    ...(livePosts.length ? [{ href: '/journal/', label: 'Journal', k: '', pic: pic('journal') }] : []),
    { href: '/contact/', label: 'Contact', k: '', pic: pic('contact') },
  ]
}

export function Header() {
  const langs = settings.languages as string[]
  const main = announcedProjects[0]
  return (
    <>
      <header id="hdr" data-theme="">
        {settings.music?.tracks.some(playable) ? (
          <Sound label={settings.music.label} note={settings.music.note} tracks={settings.music.tracks.filter(playable)}>
            <a className="hseal" href="/" aria-label="Cavo Sol Developments · Cyprus · home">
              <Badge uid="hcirc">
                <Emblem uid="qHdr" className="hs-mark" />
              </Badge>
            </a>
          </Sound>
        ) : (
          <a className="hseal" href="/" aria-label="Cavo Sol Developments · Cyprus · home">
            <Badge uid="hcirc">
              <Emblem uid="qHdr" className="hs-mark" />
            </Badge>
          </a>
        )}
        <div className="hr">
          <div className="hr-main">
            {homes.length ? (
              <a className="hbig" href="/residences/" data-roll="">
                <span className="lt">Choose a residence</span>
              </a>
            ) : main ? (
              <a className="hbig" href={`/projects/${main.slug}/`} data-roll="">
                <span className="lt">{main.name}</span>
              </a>
            ) : null}
            <span className="hr-sub">
              {homes.length ? (
                <a className="hsaved" href="/residences/?saved=1" data-roll="" data-saved="" hidden>
                  <HeartMark />
                  <span className="lt">Saved</span>
                  <b data-saved-n="">0</b>
                </a>
              ) : null}
              <a className="henq" href="#enquire" data-roll="">
                <span className="lt">Book a viewing</span>
              </a>
              <a href="/contact/" data-roll="">
                <span className="lt">Contact</span>
              </a>
            </span>
          </div>
          {langs.length > 1 && (
            <div className="lang" role="group" aria-label="Language">
              {langs.map((l) => (
                <button type="button" key={l} aria-pressed={l === 'en'}>
                  {{ en: 'EN', el: 'ΕΛ', ru: 'RU' }[l]}
                </button>
              ))}
            </div>
          )}
          <button type="button" id="mopen" aria-expanded="false" aria-controls="menu" data-roll="">
            <span className="lt">Menu</span>
            <span className="mi" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>
      <div className="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="top">
          <span className="hseal">
            <Badge uid="mcirc">
              <Emblem uid="qMenu" className="hs-mark" />
            </Badge>
          </span>
          <button type="button" id="mclose" className="mclose" data-roll="">
            <span className="lt">Close</span>
            <span className="mi x" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
        <div className="m-mid">
          <nav aria-label="Main" data-dim="">
            {nav().map((n) => (
              <a href={n.href} key={n.href} data-dim-item="">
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
            <span className="m-cap" id="mcap" />
          </div>
        </div>
        <div className="bot cap">
          <span>{settings.city}</span>
          <a href={`mailto:${settings.email}`}>{settings.email}</a>
          {homes.length ? (
            <a className="msaved" href="/residences/?saved=1" data-saved="" hidden>
              <HeartMark />
              Saved residences <b data-saved-n="">0</b>
            </a>
          ) : null}
          <a href="#enquire">Enquire <Icon name="arrow" /></a>
        </div>
      </div>
    </>
  )
}

/** Fixed chrome: the scroll rail with the sun as its thumb, and the scroll cue. */
export function Rail() {
  return (
    <>
      <div className="rail" id="rail" data-theme="" aria-hidden="true">
        <span className="rail-hit" />
        <span className="rail-a" />
        <span className="rail-b" />
        <span className="rail-t">
          <i className="disc" />
          <span className="rail-n">00</span>
        </span>
      </div>
      <div className="sdown" id="sdown" data-theme="" aria-hidden="true">
        <span className="sd-l">
          <i />
        </span>
        <span>Scroll</span>
      </div>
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
        aria-label="Detail"
      >
        <div className="ps-over" data-close-sheet="" />
        <div className="ps-card">
          <h4 />
          <p />
          <button type="button" className="lnk" data-close-sheet="">
            <span className="lt">Close</span> <i><Icon name="close" /></i>
          </button>
        </div>
      </div>
    </>
  )
}

/** "@cavosol" for an Instagram link, the label for anything else. */
export const handle = (url: string, label: string) => {
  const m = url.match(/instagram\.com\/([^/?#]+)/)
  return m ? '@' + m[1] : label
}

export function Footer() {
  const main = announcedProjects[0]
  return (
    <footer className="g" data-bg="dark">
      <div className="f-in">
        <div className="fcols" data-dim="">
          <div>
            <p className="cap">
              {settings.company}
              <br />
              {settings.address ? (
                settings.mapLink ? (
                  <a href={settings.mapLink} target="_blank" rel="noopener">
                    {settings.address.split('\n').slice(0, 2).join(', ')}, {settings.address.split('\n')[2]?.replace(/^.*\d{4}\s*/, '')}
                  </a>
                ) : (
                  settings.address.split('\n').slice(0, 2).join(', ')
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
                    {handle(x.url, x.label)}
                  </a>
                </span>
              ))}
              {settings.phone ? (
                <>
                  <br />
                  <a href={`tel:${settings.phone}`} className="ic-l">
                    <Icon name="phone" />
                    {settings.phone}
                  </a>
                </>
              ) : null}
            </p>
          </div>
          <div>
            {main && (
              <a href={`/projects/${main.slug}/`} data-dim-item="">
                {main.name}
              </a>
            )}
            <a href="/projects/" data-dim-item="">
              Projects
            </a>
          </div>
          <div>
            <a href="/about/" data-dim-item="">
              About
            </a>
            {livePosts.length ? (
              <a href="/journal/" data-dim-item="">
                Journal
              </a>
            ) : null}
            <a href="/contact/" data-dim-item="">
              Contact
            </a>
          </div>
          <div>
            <a href="/buying-in-cyprus/" data-dim-item="">
              Buying in Cyprus
            </a>
            <a href="/living-in-limassol/" data-dim-item="">
              Living in Limassol
            </a>
            <a href="/privacy/" data-dim-item="">
              Privacy and cookies
            </a>
          </div>
        </div>
        <div className="fbrand">
          <Seal uid="qFtr" className="fb-mark" />
          <div className="fb-word">
            <Giant className="fwm" label={null} />
            <p className="fb-sub">
              <span>Residences facing the sun</span>
              {/* the hour in Cyprus right now: a buyer abroad sees at a glance whether the office is awake */}
              <span className="fb-now" title="The time in Cyprus now">
                <i aria-hidden="true" />
                {settings.city}
                <span className="sr"> time now</span>
                <LocalTime />
              </span>
            </p>
          </div>
        </div>
        <div className="legal-line cap">
          <span>
            © {new Date().getFullYear()} {settings.legalName}
          </span>
          <span className="moodnote">
            Pictures are mood images and computer-generated views, not photographs of our developments.
          </span>
          <span className="fpartner">
            <span>Technology partner</span>
            <StegaMark label="" height={14} />
          </span>
          <a href="#top" className="totop seal" aria-label="Cavo Sol Developments · Cyprus · back to top">
            <Badge uid="fcirc">
              <span className="seal-up">↑</span>
            </Badge>
          </a>
        </div>
      </div>
    </footer>
  )
}
