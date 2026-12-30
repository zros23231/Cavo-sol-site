import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import parking from '../../../../../content/parking.json'

import { Tour } from '@/components/Tour'
import { Arrow, PageHead } from '@/components/bits'
import { HOUSE_DOOR } from '@/components/FrontDoor'
import { announcedProjects, bedsArea, floorName, getProject, homesOf, inWords, onFloor, sqm, type Home } from '@/lib/content'
import { LOCALE, t, u } from '@/lib/i18n'
import { seo } from '@/lib/seo'
import { tourOf } from '@/lib/tour'

import '../../../tour.css'

export const dynamicParams = false
// a project without a tour, or with its tour switched off, keeps the address: it leads to the project page
export const generateStaticParams = () => announcedProjects.map((p) => ({ slug: p.slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const x = tourOf((await params).slug)
  if (!x) return {}
  const { code, p } = x.home
  return seo({
    path: x.path,
    title: t('3D tour of an apartment in Limassol, {name} No. {code}', { code, name: p.name }),
    description: t('Look around the rooms of No. {code} at {name}, {place}. Every picture is computer-generated.', { code, name: p.name, place: p.location }),
    card: `tour-${p.slug}`,
  })
}

const colour = (name: string) => `var(--d-${name})`
/** "6.00", or "6,00" where one writes it so */
const metres = (n: number) => n.toFixed(2).replace('.', LOCALE === 'el' || LOCALE === 'ru' ? ',' : '.')
const gates = parking.homes as Record<string, { gate: string }>
/** A home as the parking card takes it: its door's three colours and one sentence. */
const parkingOf = (h: Home) => {
  const { code } = h
  const door = h.door ?? HOUSE_DOOR
  return {
    no: code,
    name: t('No. {code}', { code }),
    floor: floorName(h.floor),
    win: colour(door.window),
    frame: colour(door.frame),
    line: colour(door.line),
    ink: door.window === 'pine' ? colour('shell') : 'var(--ink)',
    fact:
      gates[code].gate === 'side'
        ? t('The space of No. {code}. In and out by the side gate.', { code })
        : t('The space of No. {code}. In and out by the front gate.', { code }),
    alt: t('Plan of the ground floor. The space of No. {code} is marked.', { code }),
  }
}

export default async function TourPage({ params }: Props) {
  const p = getProject((await params).slug)
  if (!p) notFound()
  const x = tourOf(p.slug)
  if (!x) redirect(`/projects/${p.slug}/`) // Next puts the language in front itself
  const { home: h } = x
  const { l, code } = h
  const door = h.door ?? HOUSE_DOOR
  const about = t('{beds} and {baths} {floor}, the {side} home of two.', {
    beds: t('{count} bedrooms', { count: inWords(l.beds), n: l.beds }).replace(/^./, (c) => c.toUpperCase()),
    baths: t('{count} bathrooms', { count: inWords(l.baths), n: l.baths }),
    floor: onFloor(h.floor),
    side: l.side === 'right' ? t('right-hand') : t('left-hand'),
  })
  const back = u(`/residences/${h.id}/`)
  const fine = [t('Computer-generated image'), t('Outside: modelled, not a photo')]
  const size = new Map(l.rooms)
  return (
    <>
      <div className="tour3d-text">
        <PageHead under={[[t('Projects'), '/projects/'], [p.name, `/projects/${p.slug}/`]]} crumb={t('3D tour')} title={t('Look around No. {code}', { code })} lede={about} />
        <section className="g tour3d-list" data-bg="light">
          <ul>
            {x.rooms.map((r) => (
              <li key={r.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.small} alt="" width={1024} height={512} loading="lazy" />
                <b>{r.room}</b>
                {size.has(r.room) ? <span className="soft">{sqm(size.get(r.room)!)}</span> : null}
              </li>
            ))}
          </ul>
          <p className="cgi">
            {t('Computer-generated images. What you see outside is modelled or made with AI, it is not the real view.')} {x.credit}
          </p>
          <Arrow href={back}>{t('See No. {code}', { code })}</Arrow>
        </section>
      </div>
      <Tour
        ask={{ project: p.name, residence: code, msg: t("I'd like to view residence No. {code} at {name}.", { code, name: p.name }) }}
        cfg={{
          project: p.name,
          floors: x.floors,
          credit: x.credit,
          rooms: x.rooms,
          back,
          fine,
          book: { href: '#enquire', text: t('Book a viewing') },
          parking: x.parking ? { homes: homesOf(p.slug).map(parkingOf) } : undefined,
          home: {
            no: code,
            floor: floorName(h.floor),
            facts: bedsArea(l.beds, l.area),
            about,
            frame: colour(door.frame),
            win: colour(door.window),
            line: colour(door.line),
            ...(door.thing && x.thingAt ? { thing: `/media/doors/${door.thing}.webp`, thingAt: x.thingAt } : {}),
          },
          words: {
            no: t('No. {code}', { code }),
            noShort: t('No.'),
            step: t('Step *inside*').split('*').slice(0, 2),
            open: t('Open the door'),
            view: t('The room as you see it from the middle. Drag, or press the arrow keys, to look around.'),
            drag: t('Drag to look around'),
            swipe: t('Swipe to look around'),
            prev: t('Previous room'),
            next: t('Next room'),
            plan: t('Plan'),
            floorPlan: t('Floor plan'),
            closePlan: t('Close the plan'),
            full: t('Full screen'),
            closer: t('Zoom in'),
            further: t('Zoom out'),
            close: t('Close'),
            leave: t('Leave the tour'),
            slow: t('The picture is taking longer than usual.'),
            lost: t('The picture *did not load*').split('*').slice(0, 2),
            lostWhy: t('Check your connection, then try again.'),
            again: t('Try again'),
            back: t('Go back'),
            parking: t('Parking'),
            ground: t('Ground floor'),
            choose: t('Choose a home'),
            wayIn: t('Coming in'),
            wayOut: t('Going out'),
            drive: t('The way in'),
            backOut: t('Backing out first, then driving off'),
            circle: t('Turning radius, {outer} m outside and {inner} m inside', { outer: metres(parking.radii[0]), inner: metres(parking.radii[1]) }),
            radii: parking.radii.map(metres),
            planned: t("From the architect's drawings. It may change in the final design."),
            stairs: t('Stairs'),
            bins: t('Bins'),
          },
        }}
      />
    </>
  )
}
