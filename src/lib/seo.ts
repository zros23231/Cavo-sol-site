import type { Metadata } from 'next'

import { settings } from './content'

/** The live address. Canonical links, the sitemap and share pictures are built on it. */
export const SITE = 'https://cavosol.com.cy'

/** Search engines may list the site only once settings.indexing is true (switch it on at launch). */
export const indexing = settings.indexing === true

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
}: {
  path: string
  title?: string
  description?: string
  card?: string
  /** keep this page out of search results even when indexing is on (sample entries, stand-in pages) */
  hide?: boolean
}): Metadata {
  const image = { url: `/og/${card}.jpg`, width: 1200, height: 630, alt: title ? `${title}, Cavo Sol` : 'Cavo Sol, Limassol' }
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: { canonical: path },
    openGraph: {
      siteName: 'Cavo Sol',
      type: 'website',
      locale: 'en_GB',
      url: path,
      title: title ? `${title} · Cavo Sol` : 'Cavo Sol · Residences on the Limassol coast',
      ...(description ? { description } : {}),
      images: [image],
    },
    twitter: { card: 'summary_large_image', images: [image.url] },
    ...(hide ? { robots: { index: false, follow: true } } : {}),
  }
}
