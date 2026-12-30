import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { faces, fonts } from '@fonts'
import { Footer, Header, Rail, Tips } from '@/components/Chrome'
import { Icon } from '@/components/icons'
import { Details } from '@/components/Details'
import { EnquireSection } from '@/components/Enquire'
import { EnquireModal } from '@/components/Envelope'
import { Knocker } from '@/components/Knocker'
import { LiveHomes } from '@/components/LiveHomes'
import { Motion } from '@/components/Motion'
import { Emblem, Seal, Sprite, Wordmark } from '@/components/marks'
import { announcedProjects, homes, pages, settings } from '@/lib/content'
import { doorLine } from '@/lib/doorLine'
import { posts } from '@/lib/posts'
import { tourOf } from '@/lib/tour'
import { indexing } from '@/lib/seo'

import './site.css'
import './more.css'
import './details.css'
import './i18n.css'
import './joined.css'
import './doors.css'
import './envelope.css'
import './rooms.css'
import './pattern.css'
import './steps.css'
import './things.css'
import './construction.css'
import './postcard.css'
import './turned.css'
import './still.css'
import './print.css'
import { Ld, siteLd } from '@/components/Ld'
import { LANGUAGE, LOCALE, RTL, t } from '@/lib/i18n'

export const metadata: Metadata = {
  metadataBase: new URL('https://cavosol.com.cy'),
  title: { default: t('Cavo Sol · Residential developer in Cyprus'), template: '%s · Cavo Sol' },
  description:
    t('Cavo Sol is a property developer in Cyprus. Our first building, Sol Marina, has eight two-bedroom homes in Limassol, about 1.2 km from the sea.'),
  openGraph: {
    siteName: 'Cavo Sol',
    type: 'website',
    locale: LANGUAGE[LOCALE].og,
    images: [{ url: '/og/home.jpg', width: 1200, height: 630, alt: t('Cavo Sol, Cyprus') }],
  },
  twitter: { card: 'summary_large_image', images: ['/og/home.jpg'] },
  // Preview: pages say noindex until settings.indexing is switched on at launch.
  robots: indexing ? { index: true, follow: true } : { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
  // "only": Chrome on Android can darken websites by itself, and the black half of the name disappeared on black
  colorScheme: 'only light',
  width: 'device-width',
  initialScale: 1,
}

// Runs before first paint: skip the intro on repeat visits and with reduced motion. If the scripts have not started ten seconds
// later (a lost connection, an old browser), the page shows itself as it does without them; until then it was an empty screen for good.
const boot = `try{var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!window.__started){d.classList.remove('js');d.classList.add('late')}},1e4);if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('rm');if(sessionStorage.getItem('cs-intro')==='1')d.classList.add('seen');history.scrollRestoration='manual'}catch(e){}`

// Runs as soon as the intro's stage is there: the door gets its line and draws itself (details.css) while the scripts are on their way
const stage = `try{var s=document.getElementById('ldoor'),b=s.getBoundingClientRect(),w=b.width,h=b.height,c=s.querySelectorAll('circle');if(w){s.querySelector('path').setAttribute('d',(${doorLine})(w,h));c[0].setAttribute('cx',.5);c[1].setAttribute('cx',w-.5);c[0].setAttribute('cy',h);c[1].setAttribute('cy',h)}}catch(e){}`

// Names the page wipe shows on its way to each page
const places: Record<string, string> = {
  '/projects': t('Projects'),
  '/residences': t('Residences'),
  '/about': t('About'),
  '/living-in-limassol': t('Living in Limassol'),
  '/buying-in-cyprus': t('Buying in Cyprus'),
  '/journal': t('Journal'),
  '/contact': t('Contact'),
  '/privacy': t('Privacy and cookies'),
  ...Object.fromEntries(
    announcedProjects.flatMap((p) => [
      [`/projects/${p.slug}`, p.name],
      ...(p.twin?.enabled ? [[`/projects/${p.slug}/explore`, t('{name} in 3D', { name: p.name })]] : []),
      [`/projects/${p.slug}/construction`, t('Construction')],
      ...(tourOf(p.slug) ? [[`/projects/${p.slug}/tour`, t('3D tour')]] : []),
    ]),
  ),
  ...Object.fromEntries(
    homes.map((h) => [`/residences/${h.id}`, t('{name}, residence {code}', { name: h.p.name, code: h.code })]),
  ),
  ...Object.fromEntries(posts.map((p) => [`/journal/${p.slug}`, p.title])),
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={LOCALE}
      dir={RTL ? 'rtl' : undefined}
      className={fonts}
      style={faces}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <Ld data={siteLd()} />
        <Sprite />
        {/* intro: the sun-on-sea seal draws itself (ring, waves, the sun rising, its rays fanning out, the lettering),
            CAVO rises and Sol writes itself; the island's light then plays inside the emblem's circle, which flies down and opens
            into the hero's arch while the wordmark lands as the hero's and the emblem settles into the header seal */}
        <div className="loader" id="loader" aria-hidden="true">
          <div className="l-c">
            {/* the door the name goes on: one line and a dot at each foot. It draws itself from the first paint on, and the intro
                opens it into the hero's arch. The line is one unit long whatever its size */}
            <svg className="l-door" id="ldoor" aria-hidden="true">
              <path pathLength={1} suppressHydrationWarning />
              <circle r="2.6" suppressHydrationWarning />
              <circle r="2.6" suppressHydrationWarning />
            </svg>
            <div className="l-mk">
              <div className="l-win" id="lwin">
                {(pages.home.introImages ?? []).map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} className="l-ph" data-src={src} alt="" decoding="async" />
                ))}
              </div>
              <Seal uid="qL" id="lem" className="l-seal" />
            </div>
            <Wordmark id="lword" className="l-word" label={null} />
            <i className="l-rule" id="lrule" />
            <span className="t5s l-s" id="lsub">{t('Curating your island home')}</span>
          </div>
          <span className="l-side l-l" id="lk1">{t('Developments')}</span>
          <span className="l-side l-r" id="lk2">{t('Cyprus')}</span>
          <span className="num" id="lnum">
            0
          </span>
          <span className="l-skip" id="lskip">{t('Skip intro')}</span>
        </div>
        <script dangerouslySetInnerHTML={{ __html: stage }} />
        <div className="wipe" id="wipe" aria-hidden="true">
          <span className="brand wm">
            <Emblem uid="qWipe" className="w-mark" />
            <Wordmark className="w-word" label={null} />
            <span className="w-to" id="wto" />
          </span>
        </div>
        <div className="cur" id="cur" aria-hidden="true">{t('View')}</div>
        <Rail />
        <div className="hov ph archs" id="hov" aria-hidden="true" />
        <span id="top" />
        <a className="skip" href="#main">{t('Skip to content')}</a>
        <Header />
        <main id="main">{children}</main>
        <EnquireSection email={settings.email} replyTime={settings.replyTime} />
        <Footer />
        <EnquireModal email={settings.email} replyTime={settings.replyTime} />
        <Tips />
        {/* once the first screen is passed, booking stays one click away (desktop); hides by the form and footer */}
        <aside aria-label={t('Quick contact')}>
          <a
            className="bvp"
            id="bvp"
            href="#enquire"
            data-ask={t('I would like to book a viewing.')}
            tabIndex={-1}
          >
            <span className="bvp-dot" aria-hidden="true">
              <Knocker />
            </span>
            <span className="bvp-t">
              <b>{t('Book a viewing')}</b>
              <small>{t('Viewings are free. {replyTime}', { replyTime: settings.replyTime })}</small>
            </span>
          </a>
          <div className="mbar">
            <a href="#enquire" data-ask={t('I would like to book a viewing.')}>
              <Icon name="calendar" />{t('Book a viewing')}</a>
            {settings.whatsapp ? (
              <a href="#enquire" data-wa="">
                <Icon name="chat" />{t('WhatsApp')}</a>
            ) : (
              <a href="#enquire" data-ask={t('Please call me back.')} data-via="Phone">
                <Icon name="phone" />{t('Call me back')}</a>
            )}
          </div>
        </aside>
        <Motion places={places} />
        <Details away={settings.away ? `${settings.away} · ${settings.company}` : undefined} />
        <LiveHomes />
        <noscript>
          <style>{`.loader,.rail,.sdown{display:none}`}</style>
        </noscript>
      </body>
    </html>
  )
}
