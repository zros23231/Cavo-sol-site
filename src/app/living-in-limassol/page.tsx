import type { Metadata } from 'next'

import { Note, PageHead, Ph } from '@/components/bits'
import { Mark } from '@/components/marks'
import { pages } from '@/lib/content'
import { Italic } from '@/lib/text'

const L = pages.limassol
export const metadata: Metadata = { title: 'Living in Limassol', description: L.lede }

export default function Limassol() {
  const stops = [...L.distances].sort((a, b) => a.x - b.x)
  return (
    <>
      <PageHead crumb="Living in Limassol" title={<Italic text={L.title} />} lede={L.lede} />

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
            <p className="cap">Five chapters</p>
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

      <section className="sec g" data-bg="light">
        <p className="cap" style={{ marginBottom: 20 }}>
          Getting here
        </p>
        <div className="route" aria-hidden="true">
          <svg viewBox="0 0 1000 220" preserveAspectRatio="none" className="route-svg">
            <path className="coast" d="M0 150 C 70 140 110 175 170 168 S 300 120 360 150 S 450 200 500 178 S 620 120 690 150 S 820 196 880 160 S 960 130 1000 140" />
          </svg>
          {stops.map((d) => (
            <div className={`stop${d.inland ? ' in' : ''}`} style={{ left: `${d.x}%` }} key={d.place}>
              <i />
              <span className="cap">{d.place}</span>
              <b>{d.time}</b>
            </div>
          ))}
          <div className="stop home" style={{ left: '50%' }}>
            <Mark emblem="cs" />
            <span className="cap">Limassol</span>
          </div>
        </div>
        <div className="idx dist">
          {L.distances.map((d) => (
            <div key={d.place}>
              <span className="t">{d.place}</span>
              <b>{d.time}</b>
            </div>
          ))}
        </div>
        <Note>{L.distancesNote}</Note>
      </section>
    </>
  )
}
