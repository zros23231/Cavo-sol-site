import type { Metadata, Viewport } from 'next'
import { Bodoni_Moda, Italiana, Jost } from 'next/font/google'
import type { ReactNode } from 'react'

import { Footer, Header, Rail, Tips } from '@/components/Chrome'
import { EnquireModal, EnquireSection } from '@/components/Enquire'
import { LiveHomes } from '@/components/LiveHomes'
import { Motion } from '@/components/Motion'
import { ArchMark, Sprite } from '@/components/marks'
import { LOADER_MARK } from '@/components/sprite'
import { pages, settings } from '@/lib/content'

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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <Sprite />
        <div className="loader" id="loader" aria-hidden="true">
          <div className="l-c">
            <div className="l-mk">
              <svg viewBox="-2 -2 104 154" id="lem" dangerouslySetInnerHTML={{ __html: LOADER_MARK }} />
              <div className="l-win" id="lwin">
                {(pages.home.introImages ?? []).map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} className="l-ph" data-src={src} alt="" decoding="async" />
                ))}
              </div>
            </div>
            <span className="t5 l-t" id="lt">
              Cavo Sol
            </span>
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
        <div className="mbar">
          <a href="#enquire">Enquire</a>
          <a href="#enquire" data-wa="">
            {settings.whatsapp ? 'WhatsApp' : 'Call back'}
          </a>
        </div>
        <Motion />
        <LiveHomes />
        <noscript>
          <style>{`.loader,.rail,.sdown{display:none}`}</style>
        </noscript>
      </body>
    </html>
  )
}
