import { SITE } from '@/lib/seo'
import { settings, type Home, type Project } from '@/lib/content'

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

export const siteLd = () => ({
  '@graph': [
    {
      '@type': 'Organization',
      '@id': ORG,
      name: settings.company,
      alternateName: settings.legalName.replace(/\s+(LTD|Ltd|Limited)\.?$/, ''),
      legalName: settings.legalName,
      url: `${SITE}/`,
      logo: `${SITE}/icon-512.png`,
      email: settings.email,
      address: { '@type': 'PostalAddress', addressLocality: 'Limassol', addressCountry: 'CY' },
      ...(settings.socials?.length ? { sameAs: settings.socials.map((x) => x.url) } : {}),
    },
    // name and alternateName are what Google shows as the site's name in results
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#site`,
      url: `${SITE}/`,
      name: settings.company,
      alternateName: [settings.legalName.replace(/\s+(LTD|Ltd|Limited)\.?$/, ''), SITE.replace(/^https?:\/\//, '')],
      inLanguage: 'en',
      publisher: { '@id': ORG },
    },
  ],
})

/** A project: a residential building. No street, parcel or map coordinates, only the area. */
export const projectLd = (p: Project, units: number) => ({
  '@type': 'ApartmentComplex',
  '@id': `${SITE}/projects/${p.slug}/#place`,
  name: p.name,
  url: `${SITE}/projects/${p.slug}/`,
  description: p.summary,
  image: `${SITE}/og/project-${p.slug}.jpg`,
  ...(units ? { numberOfAccommodationUnits: units } : {}),
  address: { '@type': 'PostalAddress', addressLocality: 'Limassol', addressCountry: 'CY' },
  brand: { '@id': ORG },
})

/** One home. Price stays out while it is on request. */
export const homeLd = (h: Home) => ({
  '@type': 'Apartment',
  name: `Residence No. ${h.code}, ${h.p.name}`,
  url: `${SITE}/residences/${h.id}/`,
  image: `${SITE}/og/residence-${h.project}-${h.code}.jpg`,
  numberOfBedrooms: h.l.beds,
  numberOfBathroomsTotal: h.l.baths,
  floorSize: { '@type': 'QuantitativeValue', value: h.l.area, unitCode: 'MTK' },
  floorLevel: String(h.floor),
  containedInPlace: { '@id': `${SITE}/projects/${h.p.slug}/#place`, '@type': 'ApartmentComplex', name: h.p.name },
})
