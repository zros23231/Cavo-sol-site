import type { CSSProperties, ReactNode } from 'react'

import { FrontDoor, HOUSE_DOOR } from './FrontDoor'
import { Knocker } from './Knocker'
import { Arrow } from './bits'
import { Emblem } from './marks'

// Where the pattern comes from, shown rather than told. A front door stands on the page. Its arch tips over and is
// a C, stands and is an A, somersaults and is a V; the sun from the seal comes up as the O. The cloth with the same
// four turns goes up behind them, and the door they came from opens. era.ts moves it with the scroll; without
// script or with reduced motion the same things stand under one another, with the door open.

/** One turn in the brand's measures: 232 units across, the band a quarter of it wide, one line in the band. */
const BAND = 'M0 232.9V116a116 116 0 0 1 232 0v116.9h-58V116a58 58 0 0 0-116 0v116.9Z'
const Line = () => (
  <>
    <path className="tn-ln" d="M29 207.6V116a87 87 0 0 1 174 0v91.6" />
    <circle className="tn-dt" cx="29" cy="207.6" r="5.6" />
    <circle className="tn-dt" cx="203" cy="207.6" r="5.6" />
  </>
)

const Glyph = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 232 232" aria-hidden="true" focusable="false">
    {children}
  </svg>
)

/** The space between the letters of a line in the band. Firefox does not know textLength on a path, so it is given as well. */
const space = (px: number) => ({ '--sp': `${px}px` }) as CSSProperties

/** On its left side: the line of the pattern's small print runs round the band. */
const C = () => (
  <Glyph>
    <g transform="rotate(270 116 116)">
      <path className="tn-bd" d={BAND} />
      <path id="tn-p1" d="M116 29a87 87 0 0 1 87 87v91.6" fill="none" />
      <path id="tn-p2" d="M116 29a87 87 0 0 0-87 87v91.6" fill="none" />
      <text className="tn-tx" style={space(2.67)}>
        <textPath href="#tn-p1" startOffset="11.6" textLength="211.5" lengthAdjust="spacing">
          NEW HOMES IN CYPRUS
        </textPath>
      </text>
      <text className="tn-tx" style={space(4.16)}>
        <textPath href="#tn-p2" startOffset="11.6" textLength="213" lengthAdjust="spacing">
          CAVO SOL · NICOSIA
        </textPath>
      </text>
    </g>
  </Glyph>
)

/** Upright, with the pink door and its fanlight. */
const A = () => {
  const spokes = [30, 60, 90, 120, 150]
    .map((d) => `M116 116L${(116 + 58 * Math.cos((d * Math.PI) / 180)).toFixed(1)} ${(116 - 58 * Math.sin((d * Math.PI) / 180)).toFixed(1)}`)
    .join('')
  return (
    <Glyph>
      <path className="tn-gl" d="M58 232V116a58 58 0 0 1 116 0v116Z" />
      <path className="tn-sp" d={spokes} />
      <path className="tn-bd" d="M95.1 116a20.9 20.9 0 0 1 41.8 0Z" />
      <path className="tn-lf" d="M58 116h116v116H58Z" />
      <path className="tn-bd" d="M58 114.6h116v2.8H58ZM114.6 116h2.8v116h-2.8Z" />
      <path className="tn-pn" d="M69.6 127.6h34.8v44.1H69.6ZM69.6 181h34.8v39.4H69.6ZM127.6 127.6h34.8v44.1h-34.8ZM127.6 181h34.8v39.4h-34.8Z" />
      <circle className="tn-kn" cx="107.1" cy="174" r="4.7" />
      <circle className="tn-kn" cx="124.9" cy="174" r="4.7" />
      <path className="tn-bd" d={BAND} />
      <Line />
    </Glyph>
  )
}

const V = () => (
  <Glyph>
    <g transform="rotate(180 116 116)">
      <path className="tn-bd" d={BAND} />
      <Line />
    </g>
  </Glyph>
)

export type TurnsWords = { label: string; words: string[]; c: string; a: string; v: string; o: string; note: string; link: string }

export function Turns({ words, end }: { words: TurnsWords; end: ReactNode }) {
  const row = [
    { k: 'c', art: <C />, cap: words.c },
    { k: 'a', art: <span className="tn-up"><A /><Knocker /></span>, cap: words.a },
    { k: 'v', art: <V />, cap: words.v },
    { k: 'o', art: <Emblem uid="tns" className="tn-sun" />, cap: words.o },
  ]
  return (
    <section className="tn" data-bg="light" aria-labelledby="tn-h">
      <div className="tn-st">
        <p className="cap tn-lb">{words.label}</p>
        <h2 className="tn-h" id="tn-h">
          {words.words.map((w, i) => (
            <span className="tn-w" key={i}>
              <span>{i ? <em>{w}</em> : w}</span>
              {i < words.words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h2>
        <span className="tn-g" aria-hidden="true" />
        <ol className="tn-row" dir="ltr">
          {row.map((l) => (
            <li className={`tn-l tn-l--${l.k}`} key={l.k}>
              <span className="tn-a">{l.art}</span>
              <span className="tn-cap" dir="auto">
                <b className="sr">{l.k.toUpperCase()}: </b>
                {l.cap}
              </span>
            </li>
          ))}
        </ol>
        <div className="tn-win">
          <span className="tn-cloth" aria-hidden="true" />
          <div className="tn-door">
            <FrontDoor door={HOUSE_DOOR} leaves />
            <div className="tn-say">
              <p>{end}</p>
              <span>{words.note}</span>
              <Arrow href="#enquire">{words.link}</Arrow>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
