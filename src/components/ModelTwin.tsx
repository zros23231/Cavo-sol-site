'use client'

// The project's own 3D model with the real homes beside it (projects[].twin.model). Loaded only on this
// page and only in the browser; until it is ready, or if 3D cannot start, a still of the same view stands
// in and the list works on its own. The chosen home is kept in the address (?r=101).

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { HomeList, type TwinHome } from './HomeList'
import type { SolScene } from './twin/sol'

const still = () => () => {}
const readR = () => new URLSearchParams(location.search).get('r')
const noR = () => null

export function ModelTwin({ slug, name, src, note, homes }: { slug: string; name: string; src: string; note: string; homes: TwinHome[] }) {
  // undefined = nothing pressed yet, so the address decides; null = the whole building
  const [picked, setPicked] = useState<string | null | undefined>(undefined)
  const [inside, setInside] = useState(false)
  const [evening, setEvening] = useState(false)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const fromUrl = useSyncExternalStore(still, readR, noR)
  const unit = picked === undefined ? (fromUrl && homes.some((h) => h.code === fromUrl) ? fromUrl : null) : picked
  const home = homes.find((h) => h.code === unit)

  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const tip = useRef<HTMLSpanElement>(null)
  const scene = useRef<SolScene | null>(null)

  const pick = (code: string | null) => {
    setPicked(code)
    if (!code) setInside(false)
    const q = new URLSearchParams(location.search)
    if (code) q.set('r', code)
    else q.delete('r')
    const s = q.toString()
    history.replaceState(history.state, '', s ? `?${s}` : location.pathname)
  }
  // on a phone the list sits under the building, so bring the building back into view
  const fromList = (code: string) => {
    pick(code)
    const r = stage.current?.getBoundingClientRect()
    if (r && r.bottom < innerHeight * 0.45) stage.current?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' })
  }

  useEffect(() => {
    let dead = false
    ;(async () => {
      try {
        const [T, { GLTFLoader }, { MeshoptDecoder }, { createSol }] = await Promise.all([
          import('three'),
          import('three/addons/loaders/GLTFLoader.js'),
          import('three/addons/libs/meshopt_decoder.module.js'),
          import('./twin/sol'),
        ])
        if (dead || !canvas.current || !stage.current) return
        const s = await createSol(T, GLTFLoader, MeshoptDecoder, {
          canvas: canvas.current,
          stage: stage.current,
          src,
          reduce: matchMedia('(prefers-reduced-motion:reduce)').matches,
          onPick: pick,
          onHover: (code, x, y) => {
            const t = tip.current
            if (!t) return
            t.classList.toggle('on', !!code)
            stage.current?.classList.toggle('hot', !!code)
            if (code) {
              t.textContent = `No. ${code}`
              t.style.transform = `translate(${x}px,${y}px)`
            }
          },
        })
        if (dead) return s.dispose()
        scene.current = s
        setState('ready')
      } catch (e) {
        console.warn(e)
        if (!dead) setState('failed')
      }
    })()
    return () => {
      dead = true
      scene.current?.dispose()
      scene.current = null
    }
  }, [src])

  useEffect(() => scene.current?.show(unit, inside), [unit, inside, state])
  useEffect(() => scene.current?.evening(evening), [evening, state])

  return (
    <div className="tws">
      <div className="tws-frame">
        <div className={`mtw ${state}`} ref={stage}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mtw-still" src={`${src}/still.webp`} alt="" width={1600} height={1100} />
          <canvas ref={canvas} tabIndex={state === 'ready' ? 0 : -1} role="img" aria-label={`${name} in 3D. Drag or use the arrow keys to turn it, press a home to choose it.`} />
          <span className="mtw-tip" ref={tip} aria-hidden="true" />
          <p className="mtw-state" role="status">
            {state === 'loading' ? 'Loading the building' : state === 'failed' ? 'The 3D view could not start in this browser. The homes are all in the list.' : ''}
          </p>
          {state === 'ready' ? (
            <>
              {home ? (
                <div className="mtw-card">
                  <b>No. {home.code}</b>
                  <span>
                    {home.floor} · {home.size}
                  </span>
                  <a href={home.href}>Open this home</a>
                </div>
              ) : (
                <p className="mtw-hint">Drag to turn. Press a home to choose it.</p>
              )}
              <div className="mtw-bar">
                {home ? (
                  <>
                    <button type="button" aria-pressed={inside} onClick={() => setInside(!inside)}>
                      Look inside
                    </button>
                    <button type="button" onClick={() => pick(null)}>
                      Whole building
                    </button>
                  </>
                ) : null}
                <button type="button" aria-pressed={evening} onClick={() => setEvening(!evening)}>
                  Evening
                </button>
                <button type="button" className="sq" aria-label="Closer" onClick={() => scene.current?.zoomBy(0.8)}>
                  +
                </button>
                <button type="button" className="sq" aria-label="Further away" onClick={() => scene.current?.zoomBy(1.25)}>
                  −
                </button>
              </div>
            </>
          ) : null}
        </div>
        <p className="cgi">{note}</p>
      </div>
      <HomeList slug={slug} homes={homes} unit={unit} onPick={fromList} />
    </div>
  )
}
