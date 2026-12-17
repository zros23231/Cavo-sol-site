import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import Explorer from '@/components/Explorer'
import { PageHead } from '@/components/bits'
import { TwinStega } from '@/components/TwinStega'
import { STATUS, announcedProjects, floorWord, getProject, homesOf, twinSampleOf } from '@/lib/content'
import { stegaTwin } from '@/lib/stega'
import { seo } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => announcedProjects.filter((p) => p.twin?.enabled).map((p) => ({ slug: p.slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug)
  return p
    ? seo({ path: `/projects/${p.slug}/explore/`, title: `Choose a residence at ${p.name}`, description: `Turn ${p.name} in 3D, see the light by hour and season, and choose a residence.`, card: `project-${p.slug}`, hide: !stegaTwin(p.slug) })
    : {}
}

export default async function ExplorePage({ params }: Props) {
  const p = getProject((await params).slug)
  if (!p?.twin?.enabled) notFound()
  // Stega's real twin once the owner clears the model and Stega switches its embed on; the stand-in until then
  if (stegaTwin(p.slug)) {
    const homes = homesOf(p.slug)
      .sort((a, b) => a.floor - b.floor || a.code.localeCompare(b.code))
      .map((h) => ({ code: h.code, href: `/residences/${h.id}/`, floor: `${floorWord(h.floor)} floor`, size: `${h.l.beds} bed, about ${h.l.area} m²`, status: h.status, statusText: STATUS[h.status] }))
    return (
      <>
        <PageHead crumb={`${p.name} in 3D`} title={`${p.name} in 3D`} lede="Turn the building, open a home, and book a viewing from inside the model." />
        <section className="g" style={{ paddingBottom: 'clamp(72px,10vw,140px)' }} data-bg="light">
          <TwinStega slug={p.slug} name={p.name} homes={homes} />
        </section>
      </>
    )
  }
  return (
    <Explorer
      slug={p.slug}
      name={p.name}
      twin={p.twin}
      residences={twinSampleOf(p.slug)}
      payment={{ deposit: p.payment?.deposit ?? 10, months: p.payment?.months ?? 18 }}
    />
  )
}
