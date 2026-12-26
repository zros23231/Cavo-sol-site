import type { MetadataRoute } from 'next'

import { announcedProjects, homes, posts } from '@/lib/content'
import { SITE } from '@/lib/seo'
import { stegaTwin } from '@/lib/stega'

export const dynamic = 'force-static'

/** /sitemap.xml: every page a buyer can land on. Sample journal entries stay out; a 3D page is listed once it shows the real building. */
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (path: string, priority: number, changeFrequency: 'weekly' | 'monthly' | 'yearly' = 'monthly') => ({
    url: SITE + path,
    priority,
    changeFrequency,
  })
  return [
    u('/', 1, 'weekly'),
    u('/projects/', 0.8),
    ...announcedProjects.map((p) => u(`/projects/${p.slug}/`, 0.9, 'weekly')),
    ...announcedProjects.filter((p) => p.twin?.enabled && (p.twin.model || stegaTwin(p.slug))).map((p) => u(`/projects/${p.slug}/explore/`, 0.7)),
    ...(homes.length ? [u('/residences/', 0.9, 'weekly')] : []),
    ...homes.map((h) => u(`/residences/${h.id}/`, 0.7, 'weekly')),
    u('/about/', 0.6),
    u('/living-in-limassol/', 0.6),
    u('/buying-in-cyprus/', 0.7),
    ...(posts.some((p) => !p.sample) ? [u('/journal/', 0.5, 'weekly')] : []),
    ...posts.filter((p) => !p.sample).map((p) => ({ ...u(`/journal/${p.slug}/`, 0.5), lastModified: p.date })),
    u('/contact/', 0.6),
    u('/privacy/', 0.2, 'yearly'),
  ]
}
