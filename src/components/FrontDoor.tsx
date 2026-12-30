import type { CSSProperties, ReactNode } from 'react'

import type { Residence } from '@/lib/content'

import { HomeThing } from './HomeThing'
import { Knocker } from './Knocker'

type DoorData = Residence['door'] | null

/** Cavo Sol's own front door, as it stands in the pattern: where no particular home is meant. */
export const HOUSE_DOOR: NonNullable<DoorData> = { window: 'lemon', frame: 'leaf', line: 'pine', leaf: 'pink' }

/** Five spokes at 30, 60, 90, 120 and 150 degrees, from the middle of the transom to the opening's arch. */
const SPOKES = [30, 60, 90, 120, 150]
  .map((d) => {
    const a = (d * Math.PI) / 180
    return `M100 100L${(100 + Math.cos(a) * 100).toFixed(1)} ${(100 - Math.sin(a) * 100).toFixed(1)}`
  })
  .join('')

const Leaf = ({ side, knocker = false, children }: { side: 'a' | 'b' | 'h'; knocker?: boolean; children?: ReactNode }) => (
  <span className={`dr-l dr-l--${side}`}>
    <i />
    {side === 'h' ? null : <i />}
    {knocker ? <Knocker className="dr-kn" /> : null}
    <b />
    {children}
  </span>
)

/** These two stand in front of the right-hand leaf, so the knocker hangs on the other one. */
const RIGHT_TAKEN = ['surfboard', 'judas']

/** A home's front door, built to the brand's measures: the frame is four units wide (band one, opening two) under a
 *  true half circle, with one line in the band that ends in a dot at each foot. It is as wide as the place it stands
 *  in and its legs take the height that is left, so the same door fits a card, a page and a landing. Without `leaves`
 *  it stands open, and `children` (a plan, a picture) are what one sees through it. `hung` hangs on the knob of the
 *  left leaf and turns with it.
 *  Decoration only: the words beside it say which home it is. */
export function FrontDoor({ door, leaves = false, className = '', hung, children }: { door?: DoorData; leaves?: boolean; className?: string; hung?: ReactNode; children?: ReactNode }) {
  if (!door) return null
  const style = {
    '--hw': `var(--d-${door.window})`,
    '--hf': `var(--d-${door.frame})`,
    '--hl': `var(--d-${door.line})`,
    '--hd': `var(--d-${door.leaf ?? 'sun'})`,
    '--hk': door.leaf === 'sun' ? 'var(--d-lemon)' : 'var(--d-sun)',
    // the glass when the lamps are lit; in a lemon frame it has to stay lighter than the frame
    '--hn': door.frame === 'lemon' ? 'var(--d-shell)' : 'var(--d-lemon)',
  } as CSSProperties
  const half = door.stand === 'half'
  const left = RIGHT_TAKEN.includes(door.thing ?? '')
  return (
    <span className={`dr ${leaves ? `dr--${door.stand ?? 'two'}` : ''} ${className}`} style={style} aria-hidden="true">
      <span className="dr-in">{children}</span>
      {leaves ? (
        <span className="dr-ls">
          {half ? (
            <Leaf side="h" />
          ) : (
            <>
              <Leaf side="a" knocker={left}>
                {hung}
              </Leaf>
              <Leaf side="b" knocker={!left} />
            </>
          )}
        </span>
      ) : null}
      {leaves && !half ? (
        <svg className="dr-fan" viewBox="0 0 200 104" focusable="false">
          <path className="dr-gl" d="M0 100A100 100 0 0 1 200 100Z" />
          <path className="dr-sp" d={SPOKES} />
          <path className="dr-hub" d="M64 100A36 36 0 0 1 136 100ZM0 97.600H200V103H0Z" />
        </svg>
      ) : null}
      <span className="dr-f" />
      <span className="dr-ln" />
    </span>
  )
}

/** The door with the home's own thing in front of it, and `children` seen through it. The place it stands in sets --dw, the door's width;
 *  `phone` and `sizes` say the same in hundredths of the window, on a phone and on anything wider. */
export function DoorWay({ code, door, phone, sizes, className = '', children }: { code: string; door?: DoorData; phone: number; sizes: string; className?: string; children?: ReactNode }) {
  if (!door) return null
  return (
    <span className={`dw ${className}`} data-stand={door.stand} aria-hidden="true">
      <FrontDoor door={door} leaves>{children}</FrontDoor>
      <HomeThing code={code} cls="dw-th" at="door" phone={phone} sizes={sizes} />
    </span>
  )
}
