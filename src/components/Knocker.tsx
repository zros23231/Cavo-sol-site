/* eslint-disable @next/next/no-img-element */

/** The brass hand that hangs on a front door. It is a photograph, so every drawn door carries one real thing.
 *  Two pictures laid on each other: the plates stay on the door, the hand swings from its hinge (`knock` in doors.css).
 *  `large` is the one that fills a board of the wall. Decoration: what it is fixed to says what happens. */
export function Knocker({ className = '', large = false }: { className?: string; large?: boolean }) {
  const file = (part: string) => `/media/doors/knocker-${part}${large ? '-large' : ''}.webp`
  const img = { ...(large ? { width: 598, height: 1347 } : { width: 224, height: 505 }), loading: 'lazy', decoding: 'async', draggable: false } as const
  return (
    <span className={`kn ${className}`} aria-hidden="true">
      <img src={file('plates')} alt="" {...img} />
      <img className="kn-h" src={file('hand')} alt="" {...img} />
    </span>
  )
}
