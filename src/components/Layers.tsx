import type { CSSProperties, ReactNode } from 'react'
import { Ph } from '@/components/bits'

// Layers drawn from the studio behind Era (Lenval, Gifford Hill, Nabil Issa, Horizonte), redrawn for Cavo Sol:
// sun through leaves on the walls, an arch window that opens onto the whole picture, and a pinned
// chapter story whose words light up as you read. era.ts moves them; without script or with reduced
// motion they sit still and read top to bottom.

/** Sun through a branch: a soft leaf shadow drifting on a wall, with a patch of warm light.
 *  Decorative only. Placement per section: .dap--<at>. */
export function Dapple({ at, art = 'olive', flip = false }: { at: string; art?: 'olive'; flip?: boolean }) {
  return (
    <div className={`dap dap--${at}${flip ? ' dap--flip' : ''}`} aria-hidden="true">
      <span className="dap-sun" />
      <span className="dap-m">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="dap-i" src={`/media/light/${art}-shade.webp`} alt="" loading="lazy" decoding="async" />
      </span>
    </div>
  )
}

/** An arch window that opens onto the whole picture while the words part across it. */
export function ArchOpen({
  words,
  image,
  alt = '',
  place,
  line,
  children,
}: {
  words: string[]
  image: string
  alt?: string
  place: string
  line: string
  children?: ReactNode
}) {
  return (
    <section className="aop" data-bg="sand" aria-labelledby="aop-h">
      <div className="aop-st">
        <div className="aop-pic">
          <Ph src={image} alt={alt} sizes="100vw" />
        </div>
        <span className="aop-arch" aria-hidden="true" />
        <h2 className="aop-w" id="aop-h">
          {words.map((w, i) => (
            <span className={`aop-w${i}`} key={i}>
              {i === 1 ? <em>{w}</em> : w}
              {i < words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h2>
        <div className="aop-cap g">
          <p className="cap">{place}</p>
          <p className="aop-line">{line}</p>
          {children}
        </div>
      </div>
    </section>
  )
}

export type Chapter = { name: string; title: string; text: string; image: string; plan?: boolean; link?: ReactNode }

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']

/** A pinned story in a few chapters: the line lights up letter by letter, the bar below fills,
 *  the picture in the arch changes with each chapter. */
export function Chapters({ id, label, items }: { id: string; label: string; items: Chapter[] }) {
  return (
    <section className="chs sandb" data-bg="sand" aria-labelledby={`${id}-h`} style={{ '--n': items.length } as CSSProperties}>
      <Dapple at="chs" flip />
      <div className="chs-st">
        <div className="chs-top g">
          <h2 className="cap" id={`${id}-h`}>
            {label}
          </h2>
          <span className="chs-n" aria-hidden="true">
            {ROMAN[0]} / {ROMAN[items.length - 1]}
          </span>
        </div>
        <div className="chs-mid g">
          <div className="chs-pics" aria-hidden="true">
            {items.map((it, i) => (
              <div className={`chs-pic${it.plan ? ' chs-pic--plan' : ''}${i === 0 ? ' on' : ''}`} key={i}>
                <Ph src={it.image} sizes="(max-width: 700px) 50vw, 24vw" />
              </div>
            ))}
          </div>
          <ol className="chs-list">
            {items.map((it, i) => (
              <li className={`chs-i${i === 0 ? ' on' : ''}`} key={i}>
                <p className="chs-k cap">
                  <span aria-hidden="true">{ROMAN[i]}.</span> {it.name}
                </p>
                <h3 className="chs-t">{it.title}</h3>
                <p className="chs-p">{it.text}</p>
                {it.link ? <div className="chs-l">{it.link}</div> : null}
              </li>
            ))}
          </ol>
        </div>
        <div className="chs-bar g" aria-hidden="true">
          {items.map((it, i) => (
            <button type="button" className="chs-b" key={i} tabIndex={-1}>
              <span>
                {ROMAN[i]}. {it.name}
              </span>
              <i>
                <b />
              </i>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
