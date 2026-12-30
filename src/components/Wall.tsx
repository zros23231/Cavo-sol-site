import type { CSSProperties, ReactNode } from 'react'

import type { Residence } from '@/lib/content'
import { onPhone } from '@/lib/img'

import { DoorWay } from './FrontDoor'
import { Knocker } from './Knocker'

// The site fence, on the page. Everything on the packing list has arrived and hangs on it at the size of a
// building, one thing to a board, and between the things stand a front door, its knocker and the sunglasses that
// have just seen two more. The boards are 3 by 4 like a post, so a phone shows one at a time and a computer
// three. A board of the pattern stands at either end. The title
// stands behind the boards, the cat sleeps on top, and the taxi drives along the kerb with you. era.ts puts the
// boards up and moves the wall; without script or with reduced motion it is a strip to swipe.

/** Where a thing lies on its panel, in the units of the picture as posted: 1080 wide, 1440 high. */
type Lay = {
  src: string
  /** intrinsic size of the file */
  size: readonly [number, number]
  w: number
  x: number
  y: number
  r?: number
  /** half-size copy, for phones, and how wide it is */
  s?: readonly [string, number]
  /** stands in front of the board instead of being printed on it */
  out?: boolean
  shade?: boolean
}
type Panel = { id: string; ground: string; things?: Lay[] }

const O = '/media/objects/'
const thing = (art: string, [width, height, small]: [number, number, number], w: number, x: number, y: number, more: Partial<Lay> = {}): Lay => ({
  src: `${O}${art}.webp`,
  s: [`${O}${art}-s.webp`, small],
  size: [width, height],
  w,
  x,
  y,
  shade: true,
  ...more,
})
const branch = (art: string, size: [number, number], w: number, x: number, y: number, r = 0): Lay => ({
  src: `/media/cutouts/${art}-1200.webp`,
  s: [`/media/cutouts/${art}-640.webp`, 640],
  size,
  w,
  x,
  y,
  r,
  out: true,
})

const PANELS: Panel[] = [
  { id: 'orange', ground: 'orange', things: [thing('orange', [800, 810, 400], 1560, -190, 250, { r: 9 })] },
  { id: 'flipflops', ground: 'pink', things: [thing('flipflops', [850, 1000, 560], 1010, 35, 150, { r: -8 })] },
  { id: 'fig', ground: 'lemon', things: [thing('fig', [600, 831, 320], 800, 140, 165)] },
  { id: 'door', ground: 'shell' },
  { id: 'surfboard', ground: 'leaf', things: [thing('surfboard', [420, 1500, 240], 700, 190, -530, { r: 24 })] },
  { id: 'sunglasses', ground: 'orange', things: [thing('sunglasses-doors', [1400, 510, 700], 1230, -75, 480, { out: true, r: -4 })] },
  { id: 'judas', ground: 'pine', things: [branch('judas-rise', [1200, 1247], 1290, -90, -30)] },
  { id: 'knock', ground: 'pink' },
  {
    id: 'plan',
    ground: 'shell',
    things: [
      { src: `${O}home.webp`, size: [873, 1644], w: 690, x: 180, y: 70 },
      thing('flipflops', [850, 1000, 560], 104, 255, 1215, { r: 14 }),
      thing('orange', [800, 810, 400], 84, 612, 900),
      thing('sunglasses', [1000, 364, 520], 120, 305, 890, { r: -24 }),
      thing('surfboard', [420, 1500, 240], 78, 520, 1120, { r: 82 }),
    ],
  },
]
/** the words hang after this panel */
const WORDS_AFTER = 'surfboard'

function Picture({ t }: { t: Lay }) {
  const [small, s] = t.s ?? []
  // a board is 76 hundredths of a phone's window wide; on anything wider it is 43 hundredths of the window's height
  const phone = (t.w / 1080) * 76
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`wl-i${t.shade ? ' wl-i--sh' : ''}`}
      src={t.src}
      srcSet={small && `${small} ${s}w, ${t.src} ${t.size[0]}w`}
      sizes={`${s ? onPhone(phone, s) : `(max-width: 700px) ${Math.round(phone)}vw`}, ${Math.round((t.w / 1080) * 43)}vh`}
      width={t.size[0]}
      height={t.size[1]}
      style={{ '--w': t.w, '--x': t.x, '--y': t.y, '--r': `${t.r ?? 0}deg` } as CSSProperties}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  )
}

/** The pattern on a board as wide as it is high: four turns by four, so that its first row reads C, A, V, O. */
const Pattern = ({ art }: { art: 'doors' | 'things' }) => (
  <div className="wl-p wl-p--pat" aria-hidden="true">
    <span className="wl-in">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/media/pattern/board-${art}.webp`} srcSet={`/media/pattern/board-${art}-s.webp 600w, /media/pattern/board-${art}.webp 1200w`} sizes="57vh" width={1200} height={1200} alt="" loading="lazy" decoding="async" draggable={false} />
    </span>
  </div>
)

export function Wall({ title, words, line, home, children }: { title: ReactNode; words: ReactNode; line: string; /** whose front door stands on the wall */ home?: Residence; children?: ReactNode }) {
  // two boards carry something that is built, not a picture that is laid
  const built: Record<string, ReactNode> = {
    door: home ? <DoorWay className="wl-dw" code={home.code} door={home.door} phone={58} sizes="33vh" /> : null,
    knock: <Knocker className="wl-kn" large />,
  }
  return (
    <section className="wl" data-bg="wall" aria-labelledby="wl-h">
      <div className="wl-st">
        <div className="wl-sky">
          <h2 className="wl-t" id="wl-h">
            {title}
          </h2>
        </div>
        <div className="wl-view" tabIndex={0} role="group" aria-labelledby="wl-h">
          <div className="wl-row">
            <Pattern art="doors" />
            {PANELS.map((p) => (
              <div className="wl-pp" key={p.id}>
                <div className={`wl-p wl-p--${p.id}`} data-ground={p.ground} aria-hidden="true">
                  <span className="wl-in">
                    {p.things?.filter((t) => !t.out).map((t, i) => (
                      <Picture t={t} key={i} />
                    ))}
                  </span>
                  {p.things?.filter((t) => t.out).map((t, i) => (
                    <Picture t={t} key={i} />
                  ))}
                  {built[p.id]}
                </div>
                {p.id === WORDS_AFTER ? (
                  <div className="wl-p wl-p--words" data-ground="shell">
                    <p className="wl-in">{words}</p>
                  </div>
                ) : null}
              </div>
            ))}
            <Pattern art="things" />
            <div className="wl-end">
              <p className="wl-line">{line}</p>
              {children}
            </div>
            <span className="wl-cat" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${O}cat.webp`} srcSet={`${O}cat-s.webp 538w, ${O}cat.webp 1076w`} sizes="(max-width: 700px) 40vw, 29vh" width={1076} height={486} alt="" loading="lazy" decoding="async" draggable={false} />
            </span>
          </div>
        </div>
        <span className="wl-kerb" aria-hidden="true" />
        <span className="wl-car" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${O}taxi.webp`} width={1078} height={376} alt="" loading="lazy" decoding="async" draggable={false} />
          <i className="wl-wh wl-wh--b" />
          <i className="wl-wh wl-wh--f" />
        </span>
      </div>
    </section>
  )
}
