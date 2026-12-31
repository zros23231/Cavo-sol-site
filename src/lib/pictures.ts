// The cleared pictures of a project (`renders` in content/projects.json) as a row of pictures shows them (Pictures.tsx).
import type { Picture } from '@/components/Pictures'
import { CGI, homesOf, type Home, type Render } from './content'
import { t, u } from './i18n'
import type { Tour } from './tour'

const OUTSIDE = { ai: t('Outside: AI picture, not the real view'), model: t('Outside: modelled, not a photo') }

/** The small print of a picture that stands by itself: a view outside that was made with AI is said to be one there too. */
export const smallPrint = (r?: Render): string => (r?.outside === 'ai' ? `${CGI}. ${OUTSIDE.ai}.` : CGI)

/** Each with its name, its small print and, where the 3D tour stands in the same place, the way there. */
export const picturesOf = (renders: Render[], tour?: Tour): Picture[] =>
  renders.map((r) => {
    const label = t('{caption} (CGI)', { caption: r.caption })
    const line = r.outside && OUTSIDE[r.outside]
    return {
      src: r.image,
      title: r.caption,
      label,
      alt: label,
      size: r.size,
      line,
      note: [CGI, line].filter(Boolean).join('. ') + '.',
      tour: tour?.rooms.some((x) => x.id === r.tour) ? `${u(tour.path)}?room=${r.tour}` : undefined,
    }
  })

/** What a home's page says when its pictures show another home of the building: one with the same plan, or its mirror image.
 *  `own`: the first of them shows this very home. */
export function picturesNote(h: Home, own = false): string {
  const code = h.p.rendersHome
  const shown = homesOf(h.project).find((x) => x.code === code)
  if (!code || !shown || shown.id === h.id) return ''
  if (own)
    return h.layout === shown.layout
      ? t('The first picture shows this home. The others show No. {code}, which has the same plan.', { code })
      : t('The first picture shows this home. The others show No. {code}, its mirror image.', { code })
  return h.layout === shown.layout
    ? t('The pictures show No. {code}, which has the same plan.', { code })
    : t('The pictures show No. {code}, the mirror image of this home.', { code })
}
