'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

import type { BuildStage, BuildStep } from '@/lib/construction'
import { t } from '@/lib/i18n'
import { onPhone } from '@/lib/img'

/** What hangs on the crane, as [left, top, width] in % of the drawing. It turns about the point where the rope starts. */
const LOADS: Record<string, [number, number, number]> = {
  foundations: [41.176, 11.084, 9.118],
  'floor-1': [51.765, 11.084, 9.118],
  'floor-2': [51.765, 11.084, 9.118],
  'floor-3': [51.765, 11.084, 9.118],
  'floor-4': [48.235, 11.084, 9.118],
  roof: [51.382, 11.084, 2.824],
  walls: [51.471, 11.084, 2.647],
  pipes: [48.235, 11.084, 9.118],
}
const DIR = '/media/construction/steps/'

const ALT: Record<string, string> = {
  fence: t('Drawing: an empty plot with a digger. Two people put up the fence and a third takes the weeds away. The outline of the building is dotted in.'),
  corners: t('Drawing: an empty plot with a digger, a site cabin and three people measuring. The outline of the building is dotted in.'),
  dig: t('Drawing: a digger in a wide pit, and a pickup full of earth at its edge. The outline of the building is dotted in.'),
  foundations: t('Drawing: a pit with steel cages, a concrete truck at its edge and a crane above.'),
  'floor-1': t('Drawing: the columns of the parking with props between them, and people pouring the first floor.'),
  'floor-2': t('Drawing: the first floor stands on its columns, and people pour the second floor above it.'),
  'floor-3': t('Drawing: three bare concrete floors with props and scaffolding, and people pouring the next floor.'),
  'floor-4': t('Drawing: three concrete floors with scaffolding on both sides, and people pouring the fourth floor.'),
  roof: t('Drawing: four concrete floors, and people pouring the top slab from a skip on the crane.'),
  walls: t('Drawing: bricklayers build the walls floor by floor, and the crane lifts a pallet of bricks.'),
  pipes: t('Drawing: people fit pipes and cables between brick walls, and the lower floors are being plastered.'),
  windows: t('Drawing: people carry tall windows through the rooms. On the lower floors they are already in.'),
  facade: t('Drawing: people on the scaffolding plaster and paint the outside of the building.'),
  floors: t('Drawing: people lay tiles room by room, and more tiles wait on the ground floor.'),
  kitchens: t('Drawing: the scaffolding comes down while people paint, fit kitchens and carry in a wardrobe.'),
  outside: t('Drawing: the flats are finished. People paint the parking lines and carry a hot tub and plants onto the roof.'),
  checks: t('Drawing: the finished building, still empty. People with clipboards check every floor.'),
  delivery: t('Drawing: the finished building seen from the side street, between houses and palm trees. A family arrives with its keys, people are at home on every floor, and friends sit in a jacuzzi on the roof.'),
}

/** The drawing of one step, with its load on the crane. Every step has the same frame, so they lie on each other. */
export function StepPicture({ step, sizes, on = true, eager, onLoad }: { step: string; sizes: string; on?: boolean; eager?: boolean; onLoad?: () => void }) {
  const load = LOADS[step]
  const img = useRef<HTMLImageElement>(null)
  // a picture that came with the page may be there before React is
  useEffect(() => {
    if (img.current?.complete) onLoad?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <span className="bs-pic" data-on={on ? '' : undefined} aria-hidden={on ? undefined : true}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={img}
        src={`${DIR}${step}.webp`}
        srcSet={`${DIR}${step}-s.webp 1400w, ${DIR}${step}.webp 2800w`}
        sizes={sizes}
        width={2800}
        height={2355}
        alt={ALT[step] ?? ''}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={onLoad}
      />
      {load ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="bs-load" src={`${DIR}${step}-load.webp`} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" style={{ '--x': `${load[0]}%`, '--y': `${load[1]}%`, '--w': `${load[2]}%` } as CSSProperties} />
      ) : null}
    </span>
  )
}

type Stated<T> = T & { /** "Not started yet", "We are at this step now", "Finished 14 Mar 2027" */ state: string }

/** The six stages as six doors, and one drawing for each step in them. A finished stage has its door open. */
export function BuildStages({ stages, steps, start }: { stages: Stated<BuildStage>[]; steps: Stated<BuildStep>[]; start: number }) {
  const [at, setAt] = useState(start)
  const [seen, setSeen] = useState<number[]>([start])
  const [ready, setReady] = useState<number[]>([])
  const [playing, setPlaying] = useState(false)
  const view = useRef<HTMLDivElement>(null)
  const film = useRef<HTMLButtonElement>(null)
  const step = steps[at]

  // while it plays, the next three are fetched ahead
  const show = (i: number, ahead = 0) => {
    setSeen((v) => [...new Set([...v, ...steps.map((_, k) => k).slice(i, i + 1 + ahead)])])
    setAt(i)
  }
  const pick = (i: number) => {
    setPlaying(false)
    show(i)
  }
  // a door, an arrow or the film can be pressed where less than `part` of the drawing is in the window: the page goes back
  // to it. The way is measured from the top of the block, because a phone on its side holds the drawing in the window while
  // the words move. The arrows and the film's button come into the window too, above the bar at a phone's foot
  const look = (part: number) => {
    const v = view.current?.getBoundingClientRect()
    if (!v || Math.min(v.bottom, innerHeight) - Math.max(v.top, 0) > v.height * part) return
    const start = view.current!.parentElement!.getBoundingClientRect().top
    const free = innerHeight - Math.max(v.height, (film.current?.getBoundingClientRect().bottom ?? 0) - start)
    const top = scrollY + start - Math.min(Math.max(free - 80, Math.min(8, free - 12)), 84)
    const lenis = (window as unknown as { __lenis?: { scrollTo(y: number, o: object): void } }).__lenis
    if (lenis) lenis.scrollTo(top, { duration: 0.9 })
    // without it the visitor has movement switched off
    else scrollTo({ top, behavior: 'instant' })
  }
  const go = (i: number) => {
    if (i < 0 || i === steps.length) return
    pick(i)
    look(0.6)
  }
  // a door opens on the step we are at, on the last step of a finished stage, on the first of one still to come
  const enter = (stage: number) => {
    const own = steps.map((_, i) => i).filter((i) => steps[i].stage === stage)
    pick(own.includes(start) ? start : stages[stage].status === 'done' ? own[own.length - 1] : own[0])
    look(0.9)
  }

  // on a phone the drawing is wider than the screen: start in the middle of the building
  useEffect(() => {
    const v = view.current
    if (v) v.scrollLeft = (v.scrollWidth - v.clientWidth) * 0.42
  }, [])

  // from the empty plot to the keys; the next picture waits until it has arrived
  const last = at === steps.length - 1
  const running = playing && !last
  const here = ready.includes(at)
  useEffect(() => {
    if (!running || !here) return
    const id = setTimeout(() => show(at + 1, 3), 1300)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, here, at])

  const play = () => {
    if (running) return setPlaying(false)
    show(0, 3)
    setPlaying(true)
    look(0.9)
  }
  // the last picture that has arrived stays until the new one is there
  const [front, setFront] = useState(start)
  if (here && front !== at) setFront(at)

  return (
    <div className="bs g">
      <div className="bs-side">
        <ol className="bs-doors">
          {stages.map((x, i) => (
            <li key={x.key}>
              <button type="button" aria-current={i === step.stage ? 'step' : undefined} data-st={x.status} onClick={() => enter(i)}>
                <span className="bs-d" aria-hidden="true">
                  <i />
                </span>
                <b aria-hidden="true">{i + 1}</b>
                <span className="bs-name">{x.name}</span>
                <span className="sr">{x.state}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="bs-say">
          {/* the words of all six stages lie in one place: the longest keeps the room, so nothing moves from step to step */}
          <div className="bs-what">
            {stages.map((x, i) => (
              <div key={x.key} data-on={i === step.stage ? '' : undefined}>
                <h2>{x.name}</h2>
                <p>{x.text}</p>
              </div>
            ))}
          </div>
          <div className="bs-step">
            <button type="button" className="bs-go" aria-label={t('Previous step')} aria-disabled={at === 0} onClick={() => go(at - 1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m14.5 6-6 6 6 6" />
              </svg>
            </button>
            <p aria-live={running ? 'off' : 'polite'}>
              <span className="cap">{t('Step {n} of {all}', { n: at + 1, all: steps.length })}</span>
              <b>{step.name}</b>
              <span className="cap bs-state" data-st={step.status}>
                {step.state}
              </span>
            </p>
            <button type="button" className="bs-go" aria-label={t('Next step')} aria-disabled={last} onClick={() => go(at + 1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9.5 6 6 6-6 6" />
              </svg>
            </button>
          </div>
          <button type="button" className="bs-play" ref={film} onClick={play}>
            {running ? t('Stop') : t('Watch it being built')}
          </button>
        </div>
      </div>
      {/* the street does not turn round in Arabic */}
      <div className="bs-view" ref={view} dir="ltr">
        <div className="bs-stack">
          {steps.map((x, i) =>
            seen.includes(i) ? (
              <StepPicture key={x.key} step={x.key} on={i === front} eager={i !== start} sizes={`${onPhone(150, 1400, 500)}, (max-width: 900px) 150vw, 72vw`} onLoad={() => setReady((v) => (v.includes(i) ? v : [...v, i]))} />
            ) : null,
          )}
        </div>
      </div>
    </div>
  )
}
