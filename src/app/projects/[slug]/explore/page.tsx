import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import Explorer from '@/components/Explorer'
import { PageHead } from '@/components/bits'
import { TwinStega } from '@/components/TwinStega'
import { STATUS, announcedProjects, bedsArea, floorName, getProject, homesOf } from '@/lib/content'
import { twinSampleOf } from '@/lib/twinSample'
import { stegaTwin } from '@/lib/stega'
import { seo } from '@/lib/seo'
import { t, u } from '@/lib/i18n'

export const dynamicParams = false
// a project whose 3D is switched off keeps its address, which leads to the project page
export const generateStaticParams = () => announcedProjects.filter((p) => p.twin).map((p) => ({ slug: p.slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug)
  return p
    ? seo({ path: `/projects/${p.slug}/explore/`, title: t('Choose a residence at {name}', { name: p.name }), description: t('Turn {name} in 3D, see the light by hour and season, and choose a residence.', { name: p.name }), card: `project-${p.slug}`, hide: !stegaTwin(p.slug) })
    : {}
}

export default async function ExplorePage({ params }: Props) {
  const p = getProject((await params).slug)
  if (!p?.twin) notFound()
  if (!p.twin.enabled) redirect(`/projects/${p.slug}/`) // Next puts the language in front itself
  // Stega's real twin once the owner clears the model and Stega switches its embed on; the stand-in until then
  if (stegaTwin(p.slug)) {
    const homes = homesOf(p.slug)
      .sort((a, b) => a.floor - b.floor || a.code.localeCompare(b.code))
      .map((h) => ({ code: h.code, href: u(`/residences/${h.id}/`), floor: floorName(h.floor), size: bedsArea(h.l.beds, h.l.area), status: h.status, statusText: STATUS[h.status] }))
    return (
      <>
        <PageHead crumb={t('{name} in 3D', { name: p.name })} title={t('{name} in 3D', { name: p.name })} lede={t('Turn the building, open a home, and book a viewing from inside the model.')} />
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
