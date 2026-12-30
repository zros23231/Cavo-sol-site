import { HOME_THINGS } from '@/lib/homeThings'
import { onPhone } from '@/lib/img'

/** The home's own thing, cut out on nothing. Where it stands is up to the place it is used in: .<cls>--<art>.
 *  `phone` and `sizes` say how wide the door or the card is that it stands `at`, in hundredths of the window: on a phone
 *  and on anything wider. The thing's own share of that is worked out here.
 *  Decorative: the home's number and floor carry the meaning. */
export function HomeThing({ code, cls, at, phone, sizes }: { code: string; cls: string; at?: 'door' | 'card'; phone?: number; sizes: string }) {
  const t = HOME_THINGS[code]
  if (!t) return null
  const share = at ? t[at] : 1
  const wide = sizes.replace(/([\d.]+)(v[wh])/g, (_, n, unit) => `${Math.ceil(n * share)}${unit}`)
  return (
    <span className={`${cls} ${cls}--${t.art}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={t.src}
        srcSet={`${t.small} ${t.s}w, ${t.src} ${t.w}w`}
        sizes={phone ? `${onPhone(phone * share, t.s)}, ${wide}` : wide}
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
