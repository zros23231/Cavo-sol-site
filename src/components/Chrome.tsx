import { announcedProjects, settings } from '@/lib/content'

import { ArchMark, Badge, Giant } from './marks'

const nav = () => {
  const main = announcedProjects[0]
  const pic = (k: string) => settings.menuPictures?.[k] ?? null
  return [
    ...(main ? [{ href: `/projects/${main.slug}/`, label: main.name, k: `N°${main.number}`, pic: main.cardImage ?? main.heroImage ?? null }] : []),
    ...(main?.twin?.enabled ? [{ href: `/projects/${main.slug}/explore/`, label: `Explore ${main.name}`, k: '3D', pic: pic('explore') }] : []),
    { href: '/projects/', label: 'Projects', k: '', pic: pic('projects') },
    { href: '/about/', label: 'About', k: '', pic: pic('about') },
    { href: '/living-in-limassol/', label: 'Living in Limassol', k: '', pic: pic('limassol') },
    { href: '/buying-in-cyprus/', label: 'Buying in Cyprus', k: '', pic: pic('buying') },
    { href: '/journal/', label: 'Journal', k: '', pic: pic('journal') },
    { href: '/contact/', label: 'Contact', k: '', pic: pic('contact') },
  ]
}

export function Header() {
  const langs = settings.languages as string[]
  const main = announcedProjects[0]
  return (
    <>
      <header id="hdr" data-theme="">
        <a className="brand hbrand" href="/" aria-label="Cavo Sol home">
          <ArchMark uid="qHdr" className="hb-mark" />
          <span className="hb-name">
            <span className="t5">Cavo Sol</span>
            <span className="hb-sub">Limassol · Cyprus</span>
          </span>
        </a>
        <div className="hr">
          {main && (
            <a className="hlink" href={`/projects/${main.slug}/${main.twin?.enabled ? 'explore/' : ''}`} data-roll="">
              <span className="lt">{main.twin?.enabled ? 'Choose a residence' : main.name}</span>
            </a>
          )}
          {langs.length > 1 && (
            <div className="lang" role="group" aria-label="Language">
              {langs.map((l) => (
                <button type="button" key={l} aria-pressed={l === 'en'}>
                  {{ en: 'EN', el: 'ΕΛ', ru: 'RU' }[l]}
                </button>
              ))}
            </div>
          )}
          <a className="henq" href="#enquire" data-mag="">
            <span className="disc" style={{ width: 9, height: 9, marginRight: 8, verticalAlign: 1 }} />
            <span data-roll="">
              <span className="lt">Enquire</span>
            </span>
          </a>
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
          <span className="brand hbrand">
            <ArchMark uid="qMenu" className="hb-mark" />
            <span className="hb-name">
              <span className="t5">Cavo Sol</span>
              <span className="hb-sub">Limassol · Cyprus</span>
            </span>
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
                <span className="ml">{n.label}</span>
              </a>
            ))}
          </nav>
          <div className="m-pic" aria-hidden="true">
            <div className="m-frame">
              <div className="m-win">
                {nav().map((n, i) =>
                  n.pic ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={n.href} className="m-img" data-i={i} data-src={n.pic} alt="" decoding="async" />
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
          <a href="#enquire">Enquire →</a>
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
      <div className="psheet" id="psheet" hidden role="dialog" aria-modal="true" aria-label="Detail">
        <div className="ps-over" data-close-sheet="" />
        <div className="ps-card">
          <h4 />
          <p />
          <button type="button" className="lnk" data-close-sheet="">
            <span className="lt">Close</span> <i>×</i>
          </button>
        </div>
      </div>
    </>
  )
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
              {settings.city}
              <br />
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
              {settings.phone ? (
                <>
                  <br />
                  <a href={`tel:${settings.phone}`}>{settings.phone}</a>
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
            <a href="/journal/" data-dim-item="">
              Journal
            </a>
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
          <ArchMark uid="qFtr" className="fb-mark" />
          <div className="fb-word">
            <Giant className="fwm" />
            <p className="fb-sub">
              <span>Residences facing the sun</span>
              <span>Limassol, Cyprus</span>
            </p>
          </div>
        </div>
        <div className="legal-line cap">
          <span>
            © {new Date().getFullYear()} {settings.legalName}
          </span>
          <span className="moodnote">Pictures are mood images, not photographs of our developments.</span>
          <a href="#top" className="totop seal" aria-label="Back to top">
            <Badge uid="fcirc">
              <span className="seal-up">↑</span>
            </Badge>
          </a>
        </div>
      </div>
    </footer>
  )
}
