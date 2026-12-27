import type { Metadata } from 'next'

import { PageHead, Ph } from '@/components/bits'
import { CoastMap, type MapStop } from '@/components/CoastMap'
import { ArchWall } from '@/components/Layers'
import { pages } from '@/lib/content'
import { Italic } from '@/lib/text'
import { seo } from '@/lib/seo'

const L = pages.limassol
export const metadata: Metadata = seo({ path: '/living-in-limassol/', title: 'Living in Limassol', description: L.lede, card: 'living' })

export default function Limassol() {
  return (
    <>
      <PageHead art="judas-long" crumb="Living in Limassol" title={<Italic text={L.title} />} lede={L.lede} />

      <div className="marq" aria-hidden="true">
        {[0, 1].map((row) => (
          <div className={`marq-row${row ? ' rev' : ''}`} key={row}>
            <div className="marq-track">
              {[0, 1].map((k) => (
                <span key={k}>
                  {L.marquee.map((w) => (
                    <em key={w}>
                      {w}
                      <i className="disc" />
                    </em>
                  ))}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <section className="hs" data-hscroll="" data-bg="light" aria-label="Chapters">
        <div className="hs-track">
          <div className="hs-intro">
            <p className="cap">Around the city</p>
            <h2 className="hs-title" aria-label="A city by the sea">
              <span className="hs-line">A city</span>
              <span className="hs-line">
                <em>by the</em>
              </span>
              <span className="hs-line">sea</span>
            </h2>
          </div>
          {L.chapters.map((c, i) => (
            <article className="hs-card" key={i}>
              <span className="hs-n cap">{String(i + 1).padStart(2, '0')} / {String(L.chapters.length).padStart(2, '0')}</span>
              <Ph className={`${i % 2 ? 'flat' : 'archs'}`} src={c.image} caption={c.caption} />
              <div>
                <h2>
                  <Italic text={c.title} />
                </h2>
                <p className="soft" data-r="p">
                  {c.text}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ArchWall label={L.wall.label} title={<Italic text={L.wall.title} />} items={L.wall.items} />

      <section className="sec g sandb" data-bg="sand">
        <h2 className="bigt bigt-s sech">
          Getting <em>here</em>
        </h2>
        <CoastMap home={L.home} stops={L.distances as MapStop[]} title="By car from Limassol" note={L.distancesNote} />
      </section>
    </>
  )
}
