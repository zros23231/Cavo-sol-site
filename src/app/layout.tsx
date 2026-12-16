import type { Metadata, Viewport } from 'next'
import { Bodoni_Moda, Italiana, Jost } from 'next/font/google'
import type { ReactNode } from 'react'

import { Footer, Header, Rail, Tips } from '@/components/Chrome'
import { EnquireModal, EnquireSection } from '@/components/Enquire'
import { LiveHomes } from '@/components/LiveHomes'
import { Motion } from '@/components/Motion'
import { ArchMark, Sprite } from '@/components/marks'
import { announcedProjects, homes, pages, posts, settings } from '@/lib/content'

import './site.css'
import './more.css'

const display = Italiana({ weight: '400', subsets: ['latin'], variable: '--f-display', display: 'swap' })
const serif = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--f-serif',
  display: 'swap',
})
const sans = Jost({ weight: ['300', '400', '500'], subsets: ['latin', 'cyrillic'], variable: '--f-sans', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL('https://cavosol.com.cy'),
  title: { default: 'Cavo Sol · Residences on the Limassol coast', template: '%s · Cavo Sol' },
  description:
    'Cavo Sol designs and builds a small number of residences on the Limassol coast, each planned around where the light falls.',
  openGraph: { siteName: 'Cavo Sol', type: 'website', locale: 'en_GB' },
  robots: { index: false, follow: false }, // preview: switch on at launch
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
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
  ...Object.fromEntries(announcedProjects.flatMap((p) => [[`/projects/${p.slug}`, p.name], [`/projects/${p.slug}/explore`, `${p.name} in 3D`]])),
  ...Object.fromEntries(homes.map((h) => [`/residences/${h.id}`, `${h.p.name}, residence ${h.code}`])),
  ...Object.fromEntries(posts.map((p) => [`/journal/${p.slug}`, p.title])),
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <Sprite />
        <div className="loader" id="loader" aria-hidden="true" data-day={pages.home.heroDay ?? ''} data-dusk={pages.home.heroDusk ?? ''}>
          <div className="l-glow" id="lglow" />
          <div className="l-sea" id="lsea" />
          <i className="l-hz" id="lhz" />
          <div className="l-mk" id="lmk">
            <div className="l-win" id="lwin">
              <svg className="l-scene" viewBox="4.2 4.2 91.6 143.8" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="lgSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#120d0b" />
                    <stop offset=".34" stopColor="#3a1f14" />
                    <stop offset=".68" stopColor="#a9532a" />
                    <stop offset=".9" stopColor="#ea8a4c" />
                    <stop offset="1" stopColor="#f7bd86" />
                  </linearGradient>
                  <linearGradient id="lgSea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#3b2117" />
                    <stop offset="1" stopColor="#110c0a" />
                  </linearGradient>
                  <radialGradient id="lgHalo">
                    <stop offset="0" stopColor="#ffc48f" stopOpacity=".85" />
                    <stop offset=".45" stopColor="#ef7f3e" stopOpacity=".35" />
                    <stop offset="1" stopColor="#ef7f3e" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="lgRef" cx=".5" cy="0" r="1">
                    <stop offset="0" stopColor="#ffb878" stopOpacity=".95" />
                    <stop offset=".6" stopColor="#ef7f3e" stopOpacity=".25" />
                    <stop offset="1" stopColor="#ef7f3e" stopOpacity="0" />
                  </radialGradient>
                  <clipPath id="lcSky">
                    <rect x="0" y="0" width="100" height="104" />
                  </clipPath>
                  <clipPath id="lcSea">
                    <rect x="0" y="104" width="100" height="50" />
                  </clipPath>
                </defs>
                <rect id="lsky" x="0" y="0" width="100" height="104.2" fill="url(#lgSky)" />
                <g clipPath="url(#lcSky)">
                  <circle id="lhalo" cx="70" cy="96" r="30" fill="url(#lgHalo)" />
                  <circle id="lsun" cx="70" cy="96" r="11" fill="#ef7f3e" />
                </g>
                <path id="lcape" className="cape" d="M-2,104 L-2,74 C14,72 26,78 36,88 C42,94 47,100 56,104 Z" fill="#120d0b" />
                <rect id="lwsea" x="0" y="104" width="100" height="50" fill="url(#lgSea)" />
                <g clipPath="url(#lcSea)">
                  <ellipse id="lref" cx="70" cy="104" rx="10" ry="30" fill="url(#lgRef)" />
                </g>
              </svg>
            </div>
            <svg className="l-ol" id="lol" viewBox="0 0 100 148" preserveAspectRatio="none">
              <path d="M0,148 V50 A50,50 0 0 1 50,0" />
              <path d="M100,148 V50 A50,50 0 0 0 50,0" />
              <path className="in" d="M4.2,148 V50 A45.8,45.8 0 0 1 50,4.2" />
              <path className="in" d="M95.8,148 V50 A45.8,45.8 0 0 0 50,4.2" />
            </svg>
            <span className="l-w l-w1" id="lw1">
              Cavo
            </span>
            <span className="l-w l-w2" id="lw2">
              Sol
            </span>
            <span className="l-sub" id="lsub">
              Residences facing the sun
            </span>
          </div>
          <span className="l-geo" id="lgeo">
            <span>Limassol, Cyprus</span>
            <span>34°41′ N &nbsp;33°02′ E</span>
          </span>
          <span className="l-pr" id="lpr">
            <i id="lprog" />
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
        <a className="bvp" id="bvp" href="#enquire" data-ask="I would like to book a viewing." tabIndex={-1}>
          <span className="bvp-dot" aria-hidden="true" />
          <span className="bvp-t">
            <b>Book a viewing</b>
            <small>No obligation. {settings.replyTime}</small>
          </span>
        </a>
        <div className="mbar">
          <a href="#enquire" data-ask="I would like to book a viewing.">
            <span className="bvp-dot" aria-hidden="true" />
            Book a viewing
          </a>
          {settings.whatsapp ? (
            <a href="#enquire" data-wa="">
              WhatsApp
            </a>
          ) : (
            <a href="#enquire" data-ask="Please call me back." data-via="Phone">
              Call back
            </a>
          )}
        </div>
        <Motion places={places} />
        <LiveHomes />
        <noscript>
          <style>{`.loader,.rail,.sdown{display:none}`}</style>
        </noscript>
      </body>
    </html>
  )
}
