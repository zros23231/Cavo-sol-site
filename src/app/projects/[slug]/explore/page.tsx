import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ModelTwin } from '@/components/ModelTwin'
import { PageHead } from '@/components/bits'
import { TwinStega } from '@/components/TwinStega'
import { STATUS, announcedProjects, floorWord, getProject, homesOf } from '@/lib/content'
import { stegaTwin } from '@/lib/stega'
import { seo } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => announcedProjects.filter((p) => p.twin?.enabled && (p.twin.model || stegaTwin(p.slug))).map((p) => ({ slug: p.slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug)
  return p
    ? seo({ path: `/projects/${p.slug}/explore/`, title: `Choose a residence at ${p.name}`, description: `Turn ${p.name} in 3D, look inside each floor, and choose a residence.`, card: `project-${p.slug}` })
    : {}
}

export default async function ExplorePage({ params }: Props) {
  const p = getProject((await params).slug)
  if (!p?.twin?.enabled) notFound()
  const homes = homesOf(p.slug)
    .sort((a, b) => a.floor - b.floor || a.code.localeCompare(b.code))
    .map((h) => ({ code: h.code, href: `/residences/${h.id}/`, floor: `${floorWord(h.floor)} floor`, size: `${h.l.beds} bed, about ${h.l.area} m²`, status: h.status, statusText: STATUS[h.status] }))
  // Stega's twin once Stega switches its embed on; the project's own model until then
  const stega = stegaTwin(p.slug)
  return (
    <>
      <PageHead
        crumb={`${p.name} in 3D`}
        title={`${p.name} in 3D`}
        lede={stega ? 'Turn the building, open a home, and book a viewing from inside the model.' : 'Turn the building, choose a home, and lift the floors above it to look inside.'}
      />
      <section className="g" style={{ paddingBottom: 'clamp(72px,10vw,140px)' }} data-bg="light">
        {stega ? <TwinStega slug={p.slug} name={p.name} homes={homes} /> : p.twin.model ? <ModelTwin slug={p.slug} name={p.name} src={p.twin.model} note={p.twin.note} homes={homes} /> : null}
      </section>
    </>
  )
}
