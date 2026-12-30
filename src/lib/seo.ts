import type { Metadata } from 'next'

import { settings } from './content'
import { COMMA, LANGUAGE, LOCALE, inLocale, t, u, type Locale } from './i18n'

/** The live address. Canonical links, the sitemap and share pictures are built on it. */
export const SITE = 'https://cavosol.com.cy'

/** Search engines may list the site only once settings.indexing is true (switch it on at launch). */
export const indexing = settings.indexing === true

/** The same page in every language it exists in, for search engines (hreflang). English is the default. */
export const alternates = (path: string, languages: Locale[] = settings.languages) =>
  languages.length > 1
    ? { ...Object.fromEntries(languages.map((l) => [l, SITE + inLocale(l, path)])), 'x-default': SITE + path }
    : undefined

/**
 * Metadata for one page: title, description, canonical link and the share card
 * (the picture link previews show, drawn by scripts/og-cards.cjs into public/og/).
 */
export function seo({
  path,
  title,
  description,
  card = 'home',
  hide = false,
  languages = settings.languages,
}: {
  path: string
  title?: string
  description?: string
  card?: string
  /** keep this page out of search results even when indexing is on (sample entries, stand-in pages) */
  hide?: boolean
  /** the languages the text exists in, when not all: the other copies point search engines to the English page */
  languages?: Locale[]
}): Metadata {
  const image = { url: `/og/${card}.jpg`, width: 1200, height: 630, alt: title ? `${title}${COMMA}Cavo Sol` : t('Cavo Sol, Cyprus') }
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: { canonical: SITE + (languages.includes(LOCALE) ? u(path) : path), languages: hide ? undefined : alternates(path, languages) },
    openGraph: {
      siteName: 'Cavo Sol',
      type: 'website',
      locale: LANGUAGE[LOCALE].og,
      url: SITE + u(path),
      title: title ? `${title} · Cavo Sol` : t('Cavo Sol · Residential developer in Cyprus'),
      ...(description ? { description } : {}),
      images: [image],
    },
    twitter: { card: 'summary_large_image', images: [image.url] },
    ...(hide ? { robots: { index: false, follow: true } } : {}),
  }
}
