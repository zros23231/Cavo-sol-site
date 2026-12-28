import sizes from './img-sizes.json'

type Entry = { w: number; v: [string, number][]; s?: string }
const table = sizes as unknown as Record<string, Entry>

/** srcset for a mood picture that has smaller copies (scripts/img-variants.py), else undefined. */
export function srcSet(src?: string | null): string | undefined {
  const e = src ? table[src] : undefined
  if (!e) return undefined
  return [...e.v.map(([p, w]) => `${p} ${w}w`), `${src} ${e.w}w`].join(', ')
}

/** The smallest copy of a mood picture (for small frames such as the menu window), else the picture itself. */
export const small = (src?: string | null) => (src ? (table[src]?.v[0]?.[0] ?? src) : src)

/** The stamp drawn from a journal cover (scripts/journal-covers.py), if it has one. */
export const stampOf = (src: string) => table[src]?.s
