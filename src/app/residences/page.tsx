import type { Metadata } from 'next'

import { Prefill } from '@/components/Client'
import { Crumb } from '@/components/bits'
import { ResidenceGrid, type Card, type Story } from '@/components/Residences'
import { featuredProject, floorName, homes, inWords, priceText } from '@/lib/content'
import { Ar } from '@/components/icons'
import { seo } from '@/lib/seo'
import { t, u } from '@/lib/i18n'
import { Italic } from '@/lib/text'

export const metadata: Metadata = seo({
  path: '/residences/',
  title: t('Two-bedroom apartments for sale in Limassol'),
  description: t('Every Cavo Sol residence for sale, with its plan, floor and size. Filter, save the ones you like and request a viewing.'),
  card: 'residences',
})

const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase())

export default function Residences() {
  const cards: Card[] = homes.map((h) => ({
    id: h.id,
    code: h.code,
    project: h.project,
    projectName: h.p.name,
    floor: h.floor,
    floorName: floorName(h.floor),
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
    door: h.door ?? null,
  }))
  const p = featuredProject
  const pay = p.payment
  const stories: Story[] = [
    ...(pay
      ? [
          {
            kind: 'sun' as const,
            big: `${pay.deposit}%`,
            title: t('to reserve, then the balance over {months} months.', { months: inWords(pay.months), n: pay.months }),
            href: u(`/projects/${p.slug}/#plan`),
            link: t('See the payment plan'),
          },
        ]
      : []),
    {
      kind: 'pic',
      image: '/media/mood/17-limassol-sea.webp',
      title: t('About 1.2 km from the sea'),
      text: t('Agios Ioannis is west of the old town, a short drive from the marina.'),
      href: u('/living-in-limassol/'),
      link: t('Living in Limassol'),
    },
    {
      kind: 'line',
      // swallows come from abroad every spring and move in
      art: { src: '/media/things/swallow.webp', w: 574, h: 620 },
      title: t('Buying from abroad?'),
      text: t('Residency, VAT, and what happens at each step until you have the keys.'),
      href: u('/buying-in-cyprus/'),
      link: t('Buying in Cyprus'),
    },
  ]
  const projectsCount = new Set(cards.map((c) => c.project)).size
  return (
    <>
      <section className="phero g rhead" data-bg="light">
        <Crumb items={[['Cavo Sol', '/'], [t('Residences')]]} />
        <h1 className="ptitle"><Italic text={t('Choose a *residence*')} /></h1>
        <div className="rhead-row">
          <p className="lede soft" data-r="p">{projectsCount > 1
              ? t('{count} homes across {projects} Cavo Sol projects. Every plan is here. For a price, contact us.', { count: cap(inWords(cards.length)), projects: inWords(projectsCount), n: cards.length })
              : t('{count} homes at {name}, {place}. Every plan is here. For a price, contact us.', { count: cap(inWords(cards.length)), name: p.name, place: p.location, n: cards.length })}</p>
          <p className="rhead-n" aria-hidden="true">
            <span>{String(cards.length).padStart(2, '0')}</span>
            <small>{t('residences')}</small>
          </p>
        </div>
      </section>
      <section className="rsec" data-bg="light" aria-label={t('Residences')}>
        <ResidenceGrid
          cards={cards}
          stories={stories}
          contact={
            <Prefill msg={t("I'm looking for a residence. Here is what I need:")}>
              <span className="lt">{t('Tell us what you need')}</span> <Ar />
            </Prefill>
          }
        />
      </section>
    </>
  )
}
