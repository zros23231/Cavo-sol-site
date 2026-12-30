import sizes from './img-sizes.json'

type Entry = { w: number; v: [string, number][]; s?: string; t?: string }
const table = sizes as unknown as Record<string, Entry>

/** srcset for a mood picture that has smaller copies (scripts/img-variants.py), else undefined. */
export function srcSet(src?: string | null): string | undefined {
  const e = src ? table[src] : undefined
  if (!e) return undefined
  return [...e.v.map(([p, w]) => `${p} ${w}w`), `${src} ${e.w}w`].join(', ')
}

/** The phone's part of `sizes` for a picture that is `vw` hundredths of the window wide there and has a small copy of
 *  `s` dots. An iPhone asks for three dots per point, but two look the same: where the small copy has nearly two, the
 *  phone is told so little that it takes that one, and loads a third or a quarter of the large file. */
export const onPhone = (vw: number, s: number, to = 700) => `(max-width: ${to}px) ${Math.round(s / vw > 6.9 ? Math.min(vw, s / 13.5) : vw)}vw`

/** A small phone with two dots to each point (iPhone SE) would take the 720 copy of a picture that fills its window, and that
 *  one is too soft there, because the frame shows only a part of its width: it is told more, and takes the 1280 copy. */
export const SMALL = '(max-width: 700px) and (max-resolution: 2dppx) 150vw, '

/** A picture as wide as the window. A large iPhone (430 or 440 points wide, three dots to each) asks for a little more than
 *  the 1280 copy has and would load the original: 96 hundredths of the window keep it at the copy. */
export const FULL = `${SMALL}(max-width: 700px) 96vw, 100vw`

/** The upright cut from the middle of a wide picture (UPRIGHT in scripts/img-variants.py), if it has one: a phone that
 *  fills its window with a wide picture shows only that middle, and the cut has twice the dots for the same weight. */
export const upright = (src?: string | null) => (src ? table[src]?.t : undefined)

/** The smallest copy of a mood picture (for small frames such as the menu window), else the picture itself. */
export const small = (src?: string | null) => (src ? (table[src]?.v[0]?.[0] ?? src) : src)

/** The stamp drawn from a journal cover (scripts/journal-covers.py), if it has one. */
export const stampOf = (src: string) => table[src]?.s
