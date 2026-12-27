import type { CSSProperties } from 'react'
import type { Residence } from '@/lib/content'

// A home's own front door: the brand's frame (four wide, band one, opening two, a true half circle on top) in the
// home's colours, one line inside the band with a dot at each foot, and the home's one thing standing on the sill.
// The thing may step over the frame. These colours appear only on that home's card and page; decoration only.
export function HomeDoor({ door, className = '' }: { door?: Residence['door'] | null; className?: string }) {
  if (!door) return null
  const style = { '--hw': `var(--d-${door.window})`, '--hf': `var(--d-${door.frame})`, '--hl': `var(--d-${door.line})` } as CSSProperties
  return (
    <span className={`hd ${className}`} data-thing={door.thing} style={style} aria-hidden="true">
      <svg viewBox="0 0 100 150" focusable="false">
        <path className="hd-f" d="M0 150V50A50 50 0 0 1 100 50V150H75V50A25 25 0 0 0 25 50V150Z" />
        <path className="hd-i" d="M12.5 139.5V50A37.5 37.5 0 0 1 87.5 50V139.5" />
        <circle className="hd-k" cx="12.5" cy="139.5" r="2.64" />
        <circle className="hd-k" cx="87.5" cy="139.5" r="2.64" />
        <path className="hd-w" d="M25 150V50A25 25 0 0 1 75 50V150Z" />
      </svg>
      {door.thing ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="hd-t" src={`/media/doors/${door.thing}.webp`} alt="" loading="lazy" decoding="async" />
      ) : null}
    </span>
  )
}
