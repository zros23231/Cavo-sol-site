// Languages. The site is built once per language (scripts/build.mjs): NEXT_PUBLIC_LOCALE picks the
// language and '@dict' (next.config.ts) points at that language's dictionary, so a visitor only
// downloads their own words. English lives at /, the others at /el/, /ru/ and /ar/.
//
// The English text is the key: t('Book a viewing') looks the sentence up in content/i18n/<language>.json
// and falls back to the English when it is missing. `pnpm i18n:check` lists what is still untranslated.

import dict from '@dict'

export const LOCALES = ['en', 'el', 'ru', 'ar'] as const
export type Locale = (typeof LOCALES)[number]

export const LOCALE = (process.env.NEXT_PUBLIC_LOCALE || 'en') as Locale
export const RTL = LOCALE === 'ar'
/** 1, or -1 where the page reads right to left: multiplies sideways movement. */
export const DIR = RTL ? -1 : 1
/** Between two things in a row, where no sentence of the dictionary holds them together. Arabic has its own comma. */
export const COMMA = RTL ? '، ' : ', '
/** '' for English, '/el' and so on for the others. */
export const BASE = LOCALE === 'en' ? '' : `/${LOCALE}`

/** Each language as its own readers write it, with its short form for the header. */
export const LANGUAGE: Record<Locale, { name: string; short: string; og: string; /** offered, in that language, to a visitor whose browser speaks it */ offer: string }> = {
  en: { name: 'English', short: 'EN', og: 'en_GB', offer: 'This site is also in English.' },
  el: { name: 'Ελληνικά', short: 'ΕΛ', og: 'el_GR', offer: 'Η ιστοσελίδα υπάρχει και στα ελληνικά.' },
  ru: { name: 'Русский', short: 'RU', og: 'ru_RU', offer: 'Сайт есть и на русском.' },
  ar: { name: 'العربية', short: 'ع', og: 'ar_EG', offer: 'الموقع متاح بالعربية أيضًا.' },
}

// a number with its own word forms: {"one": "...", "few": "...", "many": "...", "other": "..."}
type Forms = Partial<Record<Intl.LDMLPluralRule, string>>
const words = dict as Record<string, string | Forms>
const plural = new Intl.PluralRules(LOCALE)

type Vars = Record<string, string | number>

// a number, or the {place} of one, keeps its unit beside it at the end of a line: 1.2 km, 15 m², 18 months
const UNIT = /([\d}]) (?=km|m²|min|month|cm|χλμ|λεπτά|μήνες|км|м²|мин|месяц|см|كم|م²|دقيقة|شهر|سم)/g
const beside = (s: string) => s.replace(UNIT, '$1\u00a0')

/** The sentence in this page's language. {name} is filled from vars; vars.n picks the plural form. */
export function t(en: string, vars?: Vars): string {
  const w = Object.prototype.hasOwnProperty.call(words, en) ? words[en] : undefined
  const s = w === undefined ? en : typeof w === 'string' ? w : (w[plural.select(Number(vars?.n ?? 0))] ?? w.other ?? en)
  return beside(vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s)
}

let back: Map<string, string> | undefined
/** The English a translated content text came from (for code that reads meaning from words, such as icons). */
export function source(text: string): string {
  back ??= new Map(Object.entries(words).flatMap(([en, w]) => (typeof w === 'string' ? [[beside(w), en] as [string, string]] : [])))
  return back.get(beside(text)) ?? text
}

// fields that are codes, addresses or file paths, never words
const CODES = new Set(['slug', 'emblem', 'icon', 'kind', 'stage', 'milestone', 'status', 'key', 'art', 'side', 'category', 'date', 'code', 'layout', 'project', 'email', 'url', 'href', 'mapLink', 'languages', 'legalName', 'company', 'door', 'walk', 'fromStairs', 'youtube', 'id', 'folder', 'walks', 'pic', 'on', 'tour', 'outside'])

/** Content (JSON) with every text in this page's language. */
export function localize<T>(v: T, key = ''): T {
  if (CODES.has(key) || key.startsWith('_')) return v
  if (typeof v === 'string') return t(v) as T
  if (Array.isArray(v)) return v.map((x) => localize(x, key)) as T
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, localize(x, k)])) as T
  return v
}

/** An address inside the site, in this page's language: u('/contact/') is '/el/contact/' on a Greek page. */
export function u(href: string): string {
  return BASE && href.startsWith('/') && !href.startsWith('//') && href !== BASE && !href.startsWith(`${BASE}/`) ? BASE + href : href
}

/** An address without its language, as the router and usePathname() know it. */
export function bare(path: string): string {
  return BASE && (path === BASE || path.startsWith(`${BASE}/`)) ? path.slice(BASE.length) || '/' : path
}

/** The language an address on this site is in. */
export const localeOf = (path: string): Locale => LOCALES.find((l) => l !== 'en' && (path === `/${l}` || path.startsWith(`/${l}/`))) ?? 'en'

/** The same page in another language. `path` has no language in it. */
export const inLocale = (l: Locale, path: string) => (l === 'en' ? path : `/${l}${path}`)
