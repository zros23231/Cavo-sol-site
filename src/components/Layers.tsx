import type { CSSProperties, ReactNode } from 'react'
import { Ph } from '@/components/bits'
import { FULL, onPhone, upright } from '@/lib/img'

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
          <Ph src={image} tall={upright(image)} tallAt="(max-aspect-ratio: 3/4)" alt={alt} sizes={FULL} />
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
              <div className={`chs-pic${it.plan ? ' chs-pic--plan' : ''}${i === 0 ? ' on' : ''}`} key={i} style={{ '--k': i + 1 } as CSSProperties}>
                <Ph src={it.image} sizes="(max-width: 700px) 50vw, 24vw" />
              </div>
            ))}
          </div>
          <ol className="chs-list">
            {items.map((it, i) => (
              <li className={`chs-i${i === 0 ? ' on' : ''}`} key={i} style={{ '--k': i + 1 } as CSSProperties}>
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

export type Fact = { k: string; v: number; unit?: string; note?: string }

/** A full picture held on screen while an arch-topped card rises from the ground into it with the key
 *  facts; each figure counts up as its line draws. After Gifford Hill's card that rises into a picture. */
export function Glance({
  name,
  title,
  image,
  tall,
  alt = '',
  note,
  facts,
  children,
}: {
  name: string
  title: ReactNode
  image: string
  /** the same view upright, for a window that is taller than it is wide */
  tall?: string
  alt?: string
  /** label over the picture, for a render */
  note?: string
  facts: Fact[]
  children?: ReactNode
}) {
  return (
    <section className="gla" data-bg="dark" aria-labelledby="gla-h">
      <div className="gla-st">
        <div className="gla-pic">
          {/* on a phone it is as high as the window, and wider than it */}
          <Ph src={image} tall={tall} alt={alt} sizes={tall ? FULL : '(max-width: 700px) and (orientation: portrait) 142vh, 100vw'} />
        </div>
        <div className="gla-head">
          <p className="gla-name" aria-hidden="true">
            {name}
          </p>
          {note ? <p className="gla-note">{note}</p> : null}
        </div>
        <div className="gla-card">
          <h2 className="gla-t" id="gla-h">
            {title}
          </h2>
          <dl className="gla-l">
            {facts.map((f) => (
              <div className="gla-r" key={f.k}>
                <span className="gla-ln" aria-hidden="true" />
                <dt>
                  {f.k}
                  {f.note ? <span>{f.note}</span> : null}
                </dt>
                <dd>
                  <b data-gv={f.v} aria-hidden="true">
                    {f.v}
                  </b>
                  {f.unit ? <i aria-hidden="true">{f.unit}</i> : null}
                  <span className="sr">{`${f.v}${f.unit ? ' ' + f.unit : ''}`}</span>
                </dd>
              </div>
            ))}
          </dl>
          {children ? <div className="gla-go">{children}</div> : null}
        </div>
      </div>
    </section>
  )
}

/** A wall of arches at different heights: each outline draws itself, then its picture fills it from the
 *  ground up. After Nabil Issa's hairline capsules that draw and then fill with photographs. */
export function ArchWall({
  label,
  title,
  items,
}: {
  label: string
  title: ReactNode
  items: { image: string; caption: string }[]
}) {
  return (
    <section className="awl" data-bg="light" aria-labelledby="awl-h">
      <Dapple at="awl" flip />
      <div className="g awl-in">
        <div className="awl-head">
          <p className="cap">{label}</p>
          <h2 className="bigt bigt-s" id="awl-h">
            {title}
          </h2>
        </div>
        <ul className="awl-row">
          {items.map((it, i) => (
            <li className="awl-i" key={it.image} style={{ '--i': i } as CSSProperties}>
              <div className="awl-a">
                <Ph src={it.image} alt="" sizes="(max-width: 700px) 46vw, 18vw" />
                <svg className="awl-s" viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M.5 160V50a49.5 49.5 0 0 1 99 0v110" pathLength={1} />
                </svg>
              </div>
              <p className="cap">{it.caption}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** A project shown through its own mark: the emblem draws itself in the middle of the sand, its scene
 *  gives way to the project's picture, and the arch grows into a window as wide as the screen while
 *  the name parts around it; the facts and the way in rise at the end. One per announced project. */
export function ProjectDoor({
  n,
  name,
  place,
  stage,
  mark,
  markVb,
  image,
  tall,
  caption,
  facts,
  children,
}: {
  n: number
  name: string
  place: string
  stage: string
  mark: string
  markVb: string
  image: string
  /** the same view upright, for a phone */
  tall?: string | null
  caption: string
  facts: { k: string; v: string }[]
  children?: ReactNode
}) {
  const [first, ...rest] = name.split(' ')
  return (
    <section className="pdr" data-bg="sand" aria-label={`N°${n} ${name}`}>
      <div className="pdr-st">
        <div className="pdr-pic">
          <Ph src={image} tall={tall} sizes={FULL} />
        </div>
        <svg className="pdr-mk" viewBox={markVb} aria-hidden="true" dangerouslySetInnerHTML={{ __html: mark }} />
        <span className="pdr-rim" aria-hidden="true" />
        <p className="pdr-n" aria-hidden="true">
          <span>N°{n}</span>
          <span>{place}</span>
          <span>{stage}</span>
        </p>
        <h2 className="pdr-name">
          <span className="pdr-a">{first}</span> <span className="pdr-b">{rest.join(' ')}</span>
        </h2>
        <div className="pdr-info">
          <p className="pdr-where">
            N°{n} <i className="odot" aria-hidden="true" /> {place} <i className="odot" aria-hidden="true" /> {stage}
          </p>
          <dl className="pdr-facts">
            {facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <div className="pdr-go">{children}</div>
          <p className="pdr-cap">{caption}</p>
        </div>
      </div>
    </section>
  )
}

const THINGS = {
  surfboard: { w: 420, h: 1500, s: 240 },
  sunglasses: { w: 1000, h: 364, s: 520 },
  fig: { w: 600, h: 831, s: 320 },
  flipflops: { w: 850, h: 1000, s: 560 },
  orange: { w: 800, h: 810, s: 400 },
  chapel: { w: 1200, h: 1223, s: 640 },
  mosque: { w: 1300, h: 1438, s: 640 },
} as const

/** How wide a thing of the packing list lies on the page, on a phone and on anything wider: .pk-i--<art> in more.css. */
const LIES: Record<string, [number, string]> = { surfboard: [21, '13vw'], sunglasses: [50, '30vw'], fig: [22, '10vw'], flipflops: [34, '16vw'] }

/** A cut-out object from public/media/objects (transparent, with a half-size copy). Decorative: the words carry it. */
function Thing({ art, sizes }: { art: keyof typeof THINGS; sizes: string }) {
  const t = THINGS[art]
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/media/objects/${art}.webp`}
      srcSet={`/media/objects/${art}-s.webp ${t.s}w, /media/objects/${art}.webp ${t.w}w`}
      sizes={sizes}
      width={t.w}
      height={t.h}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  )
}

/** A packing list laid out like a still life: the things slide out from the middle to their places as you
 *  scroll, and half an orange rolls in along the title to become its full stop. Placement: .pk-i--<art>. */
export function Pack({
  title,
  line,
  items,
  children,
}: {
  title: ReactNode
  line: string
  items: { art: string; name: string; note: string }[]
  children?: ReactNode
}) {
  return (
    <section className="pk" data-bg="light" aria-labelledby="pk-h">
      <div className="pk-st">
        <div className="pk-h">
          <h2 className="pk-t" id="pk-h">
            {title}
          </h2>
          <span className="pk-o" aria-hidden="true">
            <Thing art="orange" sizes="12vw" />
          </span>
        </div>
        <ul className="pk-l">
          {items.map((it) => {
            const art = it.art as keyof typeof THINGS
            const [phone, wide] = LIES[art] ?? [50, '28vw']
            return (
              <li className={`pk-i pk-i--${art}`} key={art}>
                <span className="pk-m">
                  <Thing art={art} sizes={`${onPhone(phone, THINGS[art].s)}, ${wide}`} />
                </span>
                <p>
                  <b>{it.name}</b>
                  <span>{it.note}</span>
                </p>
              </li>
            )
          })}
        </ul>
        <div className="pk-end">
          <p>{line}</p>
          {children}
        </div>
      </div>
    </section>
  )
}

/** Two old arches standing on one ground line, a chapel and a mosque; a sun-coloured line traces each doorway. */
export function Arches({ label, title, text, left, right }: { label: string; title: ReactNode; text: string; left: string; right: string }) {
  return (
    <section className="acs sandb" data-bg="sand" aria-labelledby="acs-h">
      <Dapple at="acs" />
      <div className="acs-in g">
        <figure className="acs-f acs-f--l">
          <div>
            <Thing art="chapel" sizes="(max-width: 700px) 46vw, 30vw" />
            <svg viewBox="0 0 1482 1510" aria-hidden="true">
              <path pathLength={1} d="M500 1492V1104A223 223 0 0 1 946 1104V1492" />
            </svg>
          </div>
          <figcaption className="cap">{left}</figcaption>
        </figure>
        <div className="acs-c">
          <p className="cap">{label}</p>
          <h2 className="bigt" id="acs-h">
            {title}
          </h2>
          <p className="soft" data-r="p">
            {text}
          </p>
        </div>
        <figure className="acs-f acs-f--r">
          <div>
            <Thing art="mosque" sizes="(max-width: 700px) 50vw, 34vw" />
            <svg viewBox="0 0 1720 1902" aria-hidden="true">
              <path pathLength={1} d="M618 1881V1530C618 1370 720 1262 886 1208C1052 1262 1158 1370 1158 1530V1881" />
            </svg>
          </div>
          <figcaption className="cap">{right}</figcaption>
        </figure>
        <span className="acs-g" aria-hidden="true" />
      </div>
    </section>
  )
}
