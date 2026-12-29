import type { MetadataRoute } from 'next'

import { announcedProjects, homes } from '@/lib/content'
import { posts } from '@/lib/posts'
import { constructionOf } from '@/lib/construction'
import { languagesOf } from '@/lib/journal-languages'
import { SITE, alternates } from '@/lib/seo'
import { stegaTwin } from '@/lib/stega'
import { tourOf } from '@/lib/tour'

export const dynamic = 'force-static'

/** /sitemap.xml: every page a buyer can land on. Sample journal entries stay out; a 3D page is listed only once it shows Stega's twin, not the stand-in. */
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (path: string, priority: number, changeFrequency: 'weekly' | 'monthly' | 'yearly' = 'monthly') => ({
    url: SITE + path,
    priority,
    changeFrequency,
  })
  const pages: MetadataRoute.Sitemap = [
    u('/', 1, 'weekly'),
    u('/projects/', 0.8),
    ...announcedProjects.map((p) => u(`/projects/${p.slug}/`, 0.9, 'weekly')),
    ...announcedProjects.filter((p) => constructionOf(p.slug)).map((p) => u(`/projects/${p.slug}/construction/`, 0.7, 'weekly')),
    ...announcedProjects.filter((p) => stegaTwin(p.slug)).map((p) => u(`/projects/${p.slug}/explore/`, 0.7)),
    ...announcedProjects.flatMap((p) => tourOf(p.slug) ?? []).map((x) => u(x.path, 0.7)),
    ...(homes.length ? [u('/residences/', 0.9, 'weekly')] : []),
    ...homes.map((h) => u(`/residences/${h.id}/`, 0.7, 'weekly')),
    u('/about/', 0.6),
    u('/living-in-limassol/', 0.6),
    u('/buying-in-cyprus/', 0.7),
    ...(posts.some((p) => !p.sample) ? [u('/journal/', 0.5, 'weekly')] : []),
    ...posts.filter((p) => !p.sample).map((p) => ({ ...u(`/journal/${p.slug}/`, 0.5), lastModified: p.checked ?? p.date })),
    u('/contact/', 0.6),
    u('/privacy/', 0.2, 'yearly'),
  ]
  // every page once per language, each naming the others
  return pages.flatMap((x) => {
    const path = x.url.slice(SITE.length)
    const post = path.match(/^\/journal\/(.+)\/$/)?.[1]
    const languages = alternates(path, post ? languagesOf(post) : undefined)
    if (!languages) return [x]
    const { 'x-default': _, ...own } = languages as Record<string, string>
    return Object.values(own).map((url) => ({ ...x, url, alternates: { languages } }))
  })
}
