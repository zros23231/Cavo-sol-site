import { HOME_THINGS } from '@/lib/homeThings'

/** The home's own thing, cut out on nothing. Where it stands is up to the place it is used in: .<cls>--<art>.
 *  Decorative: the home's number and floor carry the meaning. */
export function HomeThing({ code, cls, sizes }: { code: string; cls: string; sizes: string }) {
  const t = HOME_THINGS[code]
  if (!t) return null
  return (
    <span className={`${cls} ${cls}--${t.art}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={t.src}
        srcSet={`${t.small} ${Math.floor(t.w / 2)}w, ${t.src} ${t.w}w`}
        sizes={sizes}
        width={t.w}
        height={t.h}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    </span>
  )
}
