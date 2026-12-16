import type { MetadataRoute } from 'next'

import { SITE, indexing } from '@/lib/seo'

export const dynamic = 'force-static'

/**
 * /robots.txt. Crawling stays open even in preview: link previews (WhatsApp, LinkedIn, X) need it,
 * and the noindex on every page is what keeps the preview out of search results.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/'] },
    ...(indexing ? { sitemap: `${SITE}/sitemap.xml` } : {}),
  }
}
