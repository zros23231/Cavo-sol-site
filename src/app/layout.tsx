import type { Metadata, Viewport } from 'next'
import { Bodoni_Moda, Italiana, Jost } from 'next/font/google'
import type { ReactNode } from 'react'

import { Footer, Header, Rail, Tips } from '@/components/Chrome'
import { EnquireModal, EnquireSection } from '@/components/Enquire'
import { Motion } from '@/components/Motion'
import { Sprite } from '@/components/marks'
import { LOADER_MARK } from '@/components/sprite'
import { settings } from '@/lib/content'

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
          <svg className="l-decor" viewBox="0 0 100 150" preserveAspectRatio="xMidYMid slice">
            <path d="M2 150V50a48 48 0 0 1 96 0v100" />
          </svg>
          <div className="l-arch">
            <svg viewBox="0 0 100 460" preserveAspectRatio="none" className="a1">
              <path d="M1 460V50A49 49 0 0 1 99 50V460" />
            </svg>
            <svg viewBox="0 0 100 460" preserveAspectRatio="none" className="a2">
              <path d="M1 460V50A49 49 0 0 1 99 50V460" />
            </svg>
          </div>
          <div className="lk">
            <span className="l-side" id="lk1">
              Limassol
            </span>
            <div className="l-mid">
              <svg viewBox="-2 -2 104 154" id="lem" dangerouslySetInnerHTML={{ __html: LOADER_MARK }} />
              <span className="t5" id="lt">
                Cavo Sol
              </span>
              <span className="t5s" id="lsub">
                Residences facing the sun
              </span>
            </div>
            <span className="l-side" id="lk2">
              Cyprus
            </span>
          </div>
          <div className="ln">
            <i id="prog" />
          </div>
          <span className="num" id="lnum">
            0
          </span>
        </div>
        <div className="wipe" id="wipe" aria-hidden="true">
          <span className="brand wm">
            <svg viewBox="-2 -2 104 154">
              <use href="#emb-cs" />
            </svg>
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
        <noscript>
          <style>{`.loader,.rail,.sdown{display:none}`}</style>
        </noscript>
      </body>
    </html>
  )
}
