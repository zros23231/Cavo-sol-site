'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

import type { BuildStage } from '@/lib/construction'
import { t } from '@/lib/i18n'

/** What hangs on the crane, as [left, top, width] in % of the drawing. It turns about the point where the rope starts. */
const LOADS: Record<string, [number, number, number]> = { groundworks: [41.235, 11.084, 9], frame: [51.824, 11.084, 9], walls: [51.441, 11.084, 2.706] }
const DIR = '/media/construction/'

const ALT: Record<string, string> = {
  plot: t('Drawing: an empty plot with a digger, a site cabin and three people measuring. The outline of the building is dotted in.'),
  groundworks: t('Drawing: a pit with steel cages, a concrete truck at its edge and a crane above.'),
  frame: t('Drawing: three bare concrete floors with props and scaffolding, and people pouring the next floor.'),
  walls: t('Drawing: the whole building in scaffolding, with bricklayers, plumbers and painters on every floor and a crane lifting a skip.'),
  finishes: t('Drawing: the scaffolding comes down while people paint, fit kitchens and carry in a wardrobe.'),
  keys: t('Drawing: the finished building with its side wall taken off and people living on every floor.'),
}

/** One stage of the drawing, with its load on the crane. Every stage has the same frame, so they lie on each other. */
export function StagePicture({ stage, sizes, on = true, eager, onLoad }: { stage: string; sizes: string; on?: boolean; eager?: boolean; onLoad?: () => void }) {
  const load = LOADS[stage]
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
        src={`${DIR}${stage}.webp`}
        srcSet={`${DIR}${stage}-s.webp 1400w, ${DIR}${stage}.webp 2800w`}
        sizes={sizes}
        width={2800}
        height={2355}
        alt={ALT[stage] ?? ''}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={onLoad}
      />
      {load ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="bs-load" src={`${DIR}${stage}-load.webp`} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" style={{ '--x': `${load[0]}%`, '--y': `${load[1]}%`, '--w': `${load[2]}%` } as CSSProperties} />
      ) : null}
    </span>
  )
}

type Shown = BuildStage & { /** "Not started yet", "We are at this stage now", "Finished 14 Mar 2027" */ state: string }

/** The six stages as six doors over one drawing. A finished stage has its door open. */
export function BuildStages({ stages, start }: { stages: Shown[]; start: number }) {
  const [at, setAt] = useState(start)
  const [seen, setSeen] = useState<number[]>([start])
  const [ready, setReady] = useState<number[]>([])
  const [playing, setPlaying] = useState(false)
  const view = useRef<HTMLDivElement>(null)
  const s = stages[at]

  const show = (i: number) => {
    setSeen((v) => [...new Set([...v, i])])
    setAt(i)
  }

  // on a phone the drawing is wider than the screen: start in the middle of the building
  useEffect(() => {
    const v = view.current
    if (v) v.scrollLeft = (v.scrollWidth - v.clientWidth) * 0.42
  }, [])

  // from the empty plot to the keys; the next picture waits until it has arrived
  const last = at === stages.length - 1
  const running = playing && !last
  const here = ready.includes(at)
  useEffect(() => {
    if (!running || !here) return
    const id = setTimeout(() => {
      setSeen((v) => [...new Set([...v, at + 1])])
      setAt(at + 1)
    }, 1900)
    return () => clearTimeout(id)
  }, [running, here, at])

  const play = () => {
    if (running) return setPlaying(false)
    setSeen(stages.map((_, i) => i))
    setAt(0)
    setPlaying(true)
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
              <button
                type="button"
                aria-current={i === at ? 'step' : undefined}
                data-st={x.status}
                onClick={() => {
                  setPlaying(false)
                  show(i)
                }}
              >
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
          <div aria-live={running ? 'off' : 'polite'}>
            <h2>{s.name}</h2>
            <p>{s.text}</p>
            <p className="cap bs-state" data-st={s.status}>
              {s.state}
            </p>
          </div>
          <button type="button" className="bs-play" onClick={play}>
            {running ? t('Stop') : t('Watch it being built')}
          </button>
        </div>
      </div>
      {/* the street does not turn round in Arabic */}
      <div className="bs-view" ref={view} dir="ltr">
        <div className="bs-stack">
          {stages.map((x, i) =>
            seen.includes(i) ? (
              <StagePicture key={x.key} stage={x.key} on={i === front} eager={i !== start} sizes="(max-width: 900px) 150vw, 72vw" onLoad={() => setReady((v) => (v.includes(i) ? v : [...v, i]))} />
            ) : null,
          )}
        </div>
      </div>
    </div>
  )
}
