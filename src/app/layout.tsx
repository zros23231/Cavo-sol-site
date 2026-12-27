import type { Metadata, Viewport } from 'next'
import { Bodoni_Moda, Italiana, Jost } from 'next/font/google'
import type { ReactNode } from 'react'

import { Footer, Header, Rail, Tips } from '@/components/Chrome'
import { Icon } from '@/components/icons'
import { Details } from '@/components/Details'
import { EnquireModal, EnquireSection } from '@/components/Enquire'
import { LiveHomes } from '@/components/LiveHomes'
import { Motion } from '@/components/Motion'
import { Emblem, Seal, Sprite, Wordmark } from '@/components/marks'
import { announcedProjects, homes, pages, posts, settings } from '@/lib/content'
import { indexing } from '@/lib/seo'

import './site.css'
import './more.css'
import './details.css'
import { Ld, siteLd } from '@/components/Ld'

const display = Italiana({
  weight: '400',
  subsets: ['latin'],
  variable: '--f-display',
  display: 'swap',
})
const serif = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--f-serif',
  display: 'swap',
})
const sans = Jost({
  weight: ['300', '400', '500'],
  subsets: ['latin', 'cyrillic'],
  variable: '--f-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://cavosol.com.cy'),
  title: { default: 'Cavo Sol · Residential developer in Cyprus', template: '%s · Cavo Sol' },
  description:
    'Cavo Sol designs and builds a small number of residences in Cyprus, each planned around where the light falls. The first, Sol Marina, is in Limassol.',
  openGraph: {
    siteName: 'Cavo Sol',
    type: 'website',
    locale: 'en_GB',
    images: [{ url: '/og/home.jpg', width: 1200, height: 630, alt: 'Cavo Sol, Cyprus' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og/home.jpg'] },
  // Preview: pages say noindex until settings.indexing is switched on at launch.
  robots: indexing ? { index: true, follow: true } : { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light',
  width: 'device-width',
  initialScale: 1,
}

// Runs before first paint: skip the intro on repeat visits and with reduced motion.
const boot = `try{var d=document.documentElement;d.classList.add('js');if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('rm');if(sessionStorage.getItem('cs-intro')==='1')d.classList.add('seen');history.scrollRestoration='manual'}catch(e){}`

// Names the page wipe shows on its way to each page
const places: Record<string, string> = {
  '/projects': 'Projects',
  '/residences': 'Residences',
  '/about': 'About',
  '/living-in-limassol': 'Living in Limassol',
  '/buying-in-cyprus': 'Buying in Cyprus',
  '/journal': 'Journal',
  '/contact': 'Contact',
  '/privacy': 'Privacy and cookies',
  ...Object.fromEntries(
    announcedProjects.flatMap((p) => [
      [`/projects/${p.slug}`, p.name],
      [`/projects/${p.slug}/explore`, `${p.name} in 3D`],
    ]),
  ),
  ...Object.fromEntries(
    homes.map((h) => [`/residences/${h.id}`, `${h.p.name}, residence ${h.code}`]),
  ),
  ...Object.fromEntries(posts.map((p) => [`/journal/${p.slug}`, p.title])),
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${serif.variable} ${sans.variable}`}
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
            <span className="t5s l-s" id="lsub">
              Residences facing the sun
            </span>
          </div>
          <span className="l-side l-l" id="lk1">
            Developments
          </span>
          <span className="l-side l-r" id="lk2">
            Cyprus
          </span>
          <span className="num" id="lnum">
            0
          </span>
          <span className="l-skip" id="lskip">
            Skip intro
          </span>
        </div>
        <div className="wipe" id="wipe" aria-hidden="true">
          <span className="brand wm">
            <Emblem uid="qWipe" className="w-mark" />
            <Wordmark className="w-word" label={null} />
            <span className="w-to" id="wto" />
          </span>
        </div>
        <div className="cur" id="cur" aria-hidden="true">
          View
        </div>
        <Rail />
        <div className="hov ph archs" id="hov" aria-hidden="true" />
        <span id="top" />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <EnquireSection email={settings.email} replyTime={settings.replyTime} />
        <Footer />
        <EnquireModal email={settings.email} replyTime={settings.replyTime} />
        <Tips />
        {/* once the first screen is passed, booking stays one click away (desktop); hides by the form and footer */}
        <aside aria-label="Quick contact">
          <a
            className="bvp"
            id="bvp"
            href="#enquire"
            data-ask="I would like to book a viewing."
            tabIndex={-1}
          >
            <span className="bvp-dot" aria-hidden="true">
              <Icon name="calendar" />
            </span>
            <span className="bvp-t">
              <b>Book a viewing</b>
              <small>No obligation. {settings.replyTime}</small>
            </span>
          </a>
          <div className="mbar">
            <a href="#enquire" data-ask="I would like to book a viewing.">
              <Icon name="calendar" />
              Book a viewing
            </a>
            {settings.whatsapp ? (
              <a href="#enquire" data-wa="">
                <Icon name="chat" />
                WhatsApp
              </a>
            ) : (
              <a href="#enquire" data-ask="Please call me back." data-via="Phone">
                <Icon name="phone" />
                Call back
              </a>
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
