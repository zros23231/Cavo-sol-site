import type { Metadata, Viewport } from 'next'
import { Bodoni_Moda, Italiana, Jost } from 'next/font/google'
import type { ReactNode } from 'react'

import { Footer, Header, Rail, Tips } from '@/components/Chrome'
import { Icon } from '@/components/icons'
import { EnquireModal, EnquireSection } from '@/components/Enquire'
import { LiveHomes } from '@/components/LiveHomes'
import { Motion } from '@/components/Motion'
import { ArchMark, Sprite } from '@/components/marks'
import { LOADER_MARK, MARK_VB } from '@/components/sprite'
import { announcedProjects, homes, pages, posts, settings } from '@/lib/content'
import { indexing } from '@/lib/seo'

import './site.css'
import './more.css'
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
  title: { default: 'Cavo Sol · Residences on the Limassol coast', template: '%s · Cavo Sol' },
  description:
    'Cavo Sol designs and builds a small number of residences on the Limassol coast, each planned around where the light falls.',
  openGraph: {
    siteName: 'Cavo Sol',
    type: 'website',
    locale: 'en_GB',
    images: [{ url: '/og/home.jpg', width: 1200, height: 630, alt: 'Cavo Sol, Limassol' }],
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
        {/* intro: the arch mark draws, Limassol plays inside it, then the window lands as the hero,
            the name flies into the giant letters and the mark settles into the seal */}
        <div className="loader" id="loader" aria-hidden="true">
          <div className="l-c">
            <div className="l-mk">
              <svg
                viewBox={MARK_VB}
                id="lem"
                dangerouslySetInnerHTML={{ __html: LOADER_MARK }}
              />
              <div className="l-win" id="lwin">
                {(pages.home.introImages ?? []).map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} className="l-ph" data-src={src} alt="" decoding="async" />
                ))}
              </div>
            </div>
            <span className="l-t" id="lt">
              Cavo Sol
            </span>
            <i className="l-rule" id="lrule" />
            <span className="t5s l-s" id="lsub">
              Residences facing the sun
            </span>
          </div>
          <span className="l-side l-l" id="lk1">
            Limassol
          </span>
          <span className="l-side l-r" id="lk2">
            Cyprus
          </span>
          <span className="num" id="lnum">
            0
          </span>
        </div>
        <div className="wipe" id="wipe" aria-hidden="true">
          <span className="brand wm">
            <ArchMark uid="qWipe" className="w-mark" />
            <span className="t5">Cavo Sol</span>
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
        <LiveHomes />
        <noscript>
          <style>{`.loader,.rail,.sdown{display:none}`}</style>
        </noscript>
      </body>
    </html>
  )
}
