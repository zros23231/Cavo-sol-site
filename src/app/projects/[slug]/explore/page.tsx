import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import Explorer from '@/components/Explorer'
import { announcedProjects, getProject, twinSampleOf } from '@/lib/content'
import { seo } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => announcedProjects.filter((p) => p.twin?.enabled).map((p) => ({ slug: p.slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug)
  return p
    ? seo({ path: `/projects/${p.slug}/explore/`, title: `Choose a residence at ${p.name}`, description: `Turn ${p.name} in 3D, see the light by hour and season, and choose a residence.`, card: `project-${p.slug}`, hide: true })
    : {}
}

export default async function ExplorePage({ params }: Props) {
  const p = getProject((await params).slug)
  if (!p?.twin?.enabled) notFound()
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
