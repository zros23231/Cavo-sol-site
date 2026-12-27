// Addresses of Stega's public pages for a Cavo Sol project and its homes. Each is shown only
// while the project's stegaShow switch for it is on (content/projects.json), so nothing links to
// a Stega page that is not yet published. Stega's origin comes from content/stega.json.

import type { Project } from '@/lib/content'
import { t } from '@/lib/i18n'
import { stegaOrigin } from '@/lib/stega'

export type StegaLink = { key: string; label: string; url: string; icon: 'payment' | 'cube' | 'brochure' | 'home' | 'pin' | 'arch' }

const SLUG = /^[a-z0-9-]+$/
const CODE = /^[A-Za-z0-9-]+$/

function base(p: Project): string | null {
  const o = stegaOrigin()
  return o && SLUG.test(p.slug) ? `${o}/listings/${p.slug}` : null
}

/** Stega links for one home, in the order a buyer uses them. Reserve shows only while the home is available. */
export function stegaHomeLinks(p: Project, code: string): StegaLink[] {
  const s = p.stegaShow
  const b = base(p)
  if (!s || !b || !CODE.test(code)) return []
  const u = `${b}/units/${encodeURIComponent(code)}`
  const out: StegaLink[] = []
  if (s.reserve) out.push({ key: 'reserve', label: t('Reserve this home'), url: `${u}/reserve`, icon: 'payment' })
  if (s.tours) out.push({ key: 'tour', label: t('Walk through it in 3D'), url: `${u}/tour`, icon: 'cube' })
  if (s.finishes) out.push({ key: 'finishes', label: t('Choose your finishes'), url: `${u}/configure`, icon: 'brochure' })
  if (s.homePages) out.push({ key: 'unit', label: t('This home on Stega'), url: u, icon: 'home' })
  return out
}

/** The project on Stega: its live map (exact location, the building in 3D on the map) and nearby places. */
export function stegaPlaceLinks(p: Project): StegaLink[] {
  const s = p.stegaShow
  const b = base(p)
  const o = stegaOrigin()
  if (!s || !b || !o) return []
  const out: StegaLink[] = []
  if (s.map) {
    out.push({ key: 'map', label: t('The exact location on the live map, with the building in 3D'), url: `${o}/listings?view=map&project=${p.slug}`, icon: 'pin' })
    out.push({ key: 'nearby', label: t('Schools, shops, beaches and clinics nearby'), url: `${b}#pj-nearby`, icon: 'arch' })
  }
  if (s.page) out.push({ key: 'page', label: t('{name} on Stega', { name: p.name }), url: b, icon: 'home' })
  return out
}
