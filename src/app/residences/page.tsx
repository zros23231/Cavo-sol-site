import type { Metadata } from 'next'

import { Prefill } from '@/components/Client'
import { Crumb } from '@/components/bits'
import { ResidenceGrid, type Card, type Story } from '@/components/Residences'
import { featuredProject, floorWord, homes, inWords, priceText } from '@/lib/content'
import { Ar } from '@/components/icons'
import { seo } from '@/lib/seo'

export const metadata: Metadata = seo({
  path: '/residences/',
  title: 'Choose a residence',
  description: 'Every Cavo Sol residence for sale, with its plan, floor and size. Filter, save the ones you like and request a viewing.',
  card: 'residences',
})

export default function Residences() {
  const cards: Card[] = homes.map((h) => ({
    id: h.id,
    code: h.code,
    project: h.project,
    projectName: h.p.name,
    floor: h.floor,
    floorName: floorWord(h.floor),
    beds: h.l.beds,
    baths: h.l.baths,
    area: h.l.area,
    balcony: h.l.balcony,
    layout: h.layout,
    layoutName: h.l.name,
    status: h.status,
    price: priceText(h),
    plan: h.l.plan,
    mood: h.l.mood ?? null,
  }))
  const p = featuredProject
  const pay = p.payment
  const stories: Story[] = [
    ...(pay
      ? [
          {
            kind: 'sun' as const,
            big: `${pay.deposit}%`,
            title: `on reservation, then the balance over ${inWords(pay.months)} months.`,
            href: `/projects/${p.slug}/#plan`,
            link: 'See the payment plan',
          },
        ]
      : []),
    {
      kind: 'pic',
      image: '/media/mood/17-limassol-sea.webp',
      title: 'About 1.2 km from the sea',
      text: 'Agios Ioannis sits between the old town and the long Limassol seafront.',
      href: '/living-in-limassol/',
      link: 'Living in Limassol',
    },
    {
      kind: 'line',
      title: 'Buying from abroad?',
      text: 'Residency, taxes, title deeds and how a purchase works from start to keys.',
      href: '/buying-in-cyprus/',
      link: 'Buying in Cyprus',
    },
  ]
  const projectsCount = new Set(cards.map((c) => c.project)).size
  return (
    <>
      <section className="phero g rhead" data-bg="light">
        <Crumb items={[['Cavo Sol', '/'], ['Residences']]} />
        <h1 className="ptitle">
          Choose a <em>residence</em>
        </h1>
        <div className="rhead-row">
          <p className="lede soft" data-r="p">
            {projectsCount > 1
              ? `${inWords(cards.length)} homes across ${inWords(projectsCount)} Cavo Sol projects.`
              : `${cards.length === 8 ? 'Eight' : cards.length} homes at ${p.name}, ${p.location}.`}{' '}
            Plans come from the architect&apos;s proposal. Prices on request.
          </p>
          <p className="rhead-n" aria-hidden="true">
            <span>{String(cards.length).padStart(2, '0')}</span>
            <small>residences</small>
          </p>
        </div>
      </section>
      <section className="rsec" data-bg="light" aria-label="Residences">
        <ResidenceGrid
          cards={cards}
          stories={stories}
          contact={
            <Prefill msg="I'm looking for a residence. Here is what I need:">
              <span className="lt">Tell us what you need</span> <Ar />
            </Prefill>
          }
        />
      </section>
    </>
  )
}
