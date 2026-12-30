import { SITE } from '@/lib/seo'
import { LOCALE, source, t, u } from '@/lib/i18n'
import { settings, type Home, type Post, type Project } from '@/lib/content'

/** Structured data (schema.org JSON-LD): helps search engines read who we are and what each home is. */
export function Ld({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c') }}
    />
  )
}

const ORG = `${SITE}/#org`

/** The office address from settings ("street lines…", "<street>, <postcode> <town>", "Cyprus"), as schema.org wants it. */
function office() {
  const lines = source(settings.address ?? '').split('\n').map((l) => l.trim()).filter(Boolean)
  if (lines.length && /^cyprus$/i.test(lines[lines.length - 1])) lines.pop()
  const last = lines.pop() ?? ''
  const m = last.match(/^(.*?),?\s*(\d{4})\s+(.+)$/)
  return {
    '@type': 'PostalAddress',
    streetAddress: [...lines, m ? m[1] : last].filter(Boolean).join(', '),
    ...(m ? { postalCode: m[2], addressLocality: m[3] } : {}),
    addressCountry: 'CY',
  }
}

export const siteLd = () => ({
  '@graph': [
    {
      '@type': 'Organization',
      '@id': ORG,
      name: settings.company,
      alternateName: settings.legalName.replace(/\s+(LTD|Ltd|Limited)\.?$/, ''),
      legalName: settings.legalName,
      url: `${SITE}/`,
      logo: `${SITE}/logo.png`,
      email: settings.email,
      // the office; projects carry their own place
      address: office(),
      areaServed: { '@type': 'Country', name: 'Cyprus' },
      ...(settings.socials?.length ? { sameAs: settings.socials.map((x) => x.url) } : {}),
    },
    // name and alternateName are what Google shows as the site's name in results
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#site`,
      url: SITE + u('/'),
      name: settings.company,
      alternateName: [settings.legalName.replace(/\s+(LTD|Ltd|Limited)\.?$/, ''), SITE.replace(/^https?:\/\//, '')],
      inLanguage: LOCALE,
      publisher: { '@id': ORG },
    },
  ],
})

/** A project: a residential building. No street, parcel or map coordinates, only the area. */
export const projectLd = (p: Project, units: number) => ({
  '@type': 'ApartmentComplex',
  '@id': `${SITE}/projects/${p.slug}/#place`,
  name: p.name,
  url: SITE + u(`/projects/${p.slug}/`),
  description: p.summary,
  image: `${SITE}/og/project-${p.slug}.jpg`,
  ...(units ? { numberOfAccommodationUnits: units } : {}),
  address: { '@type': 'PostalAddress', addressLocality: 'Limassol', addressCountry: 'CY' },
  brand: { '@id': ORG },
})

/** One home. Price stays out while it is on request. */
export const homeLd = (h: Home) => ({
  '@type': 'Apartment',
  name: t('Residence No. {code}, {name}', { code: h.code, name: h.p.name }),
  url: SITE + u(`/residences/${h.id}/`),
  image: `${SITE}/og/residence-${h.project}-${h.code}.jpg`,
  numberOfBedrooms: h.l.beds,
  numberOfBathroomsTotal: h.l.baths,
  floorSize: { '@type': 'QuantitativeValue', value: h.l.area, unitCode: 'MTK' },
  floorLevel: String(h.floor),
  containedInPlace: { '@id': `${SITE}/projects/${h.p.slug}/#place`, '@type': 'ApartmentComplex', name: h.p.name },
})

/** The trail above a page's title, so results show "Cavo Sol › Projects › Sol Marina" instead of the address. */
export const crumbLd = (items: [string, string?, string?][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([label, href, name = label], i) => ({ '@type': 'ListItem', position: i + 1, name, ...(href ? { item: SITE + u(href) } : {}) })),
})

/** One journal entry. dateModified follows the day its facts were last checked. */
export const postLd = (p: Post) => ({
  '@type': 'BlogPosting',
  headline: p.title,
  description: p.excerpt,
  image: `${SITE}/og/journal-${p.slug}.jpg`,
  datePublished: p.date,
  dateModified: p.checked ?? p.date,
  inLanguage: p.lang,
  mainEntityOfPage: SITE + (p.lang === 'en' ? '' : `/${p.lang}`) + `/journal/${p.slug}/`,
  author: { '@id': ORG },
  publisher: { '@id': ORG },
})
