'use client'

// Music on the seal: hover (or tap the small sound button) to open a short list of
// Cypriot tracks. Nothing plays until you choose; choosing the playing track again,
// or the sound button, mutes it. The last choice is remembered between visits.
import gsap from 'gsap'
import { useEffect, useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react'

import type { Track } from '@/lib/content'

const KEY = 'cs-sound'

export function Sound({ label, tracks, children }: { label: string; tracks: Track[]; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [cur, setCur] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const audio = useRef<HTMLAudioElement | null>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const t = useRef<ReturnType<typeof setTimeout>>(undefined)
  const anyAudio = tracks.some((x) => x.src)

  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null')
      if (v && typeof v.i === 'number' && tracks[v.i]?.src) setCur(v.i)
    } catch {}
    const a = new Audio()
    a.loop = true
    a.preload = 'none'
    audio.current = a
    return () => {
      a.pause()
      a.src = ''
    }
  }, [tracks])

  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        wrap.current?.querySelector<HTMLElement>('.snd-btn')?.focus()
      }
    }
    const out = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false)
    addEventListener('keydown', key)
    addEventListener('pointerdown', out)
    return () => {
      removeEventListener('keydown', key)
      removeEventListener('pointerdown', out)
    }
  }, [open])

  const fadeTo = (v: number, then?: () => void) => {
    const a = audio.current!
    gsap.to(a, { volume: v, duration: v ? 0.8 : 0.4, ease: 'none', overwrite: true, onComplete: then })
  }
  const play = (i: number) => {
    const a = audio.current
    const tr = tracks[i]
    if (!a || !tr?.src) return
    if (cur === i && playing) {
      fadeTo(0, () => a.pause())
      setPlaying(false)
      localStorage.setItem(KEY, JSON.stringify({ i, on: false }))
      return
    }
    if (cur !== i || !a.src.endsWith(tr.src)) a.src = tr.src
    a.volume = 0
    a.play()
      .then(() => fadeTo(0.7))
      .catch(() => setPlaying(false))
    setCur(i)
    setPlaying(true)
    localStorage.setItem(KEY, JSON.stringify({ i, on: true }))
  }
  // the small button: mute or resume what was playing, otherwise open the list
  const quick = () => {
    if (playing && cur !== null) return play(cur)
    if (!playing && cur !== null && tracks[cur]?.src && !open) return play(cur)
    setOpen((o) => !o)
  }
  // hover opens and closes the list for a mouse only; touch uses the button
  const hoverOpen = (e: RPE) => {
    if (e.pointerType !== 'mouse') return
    clearTimeout(t.current)
    setOpen(true)
  }
  const hoverClose = (e: RPE) => {
    if (e.pointerType !== 'mouse') return
    clearTimeout(t.current)
    t.current = setTimeout(() => setOpen(false), 380)
  }

  return (
    <div className={`snd${open ? ' open' : ''}${playing ? ' on' : ''}`} ref={wrap} onPointerEnter={hoverOpen} onPointerLeave={hoverClose}>
      {children}
      <button
        type="button"
        className="snd-btn"
        aria-expanded={open}
        aria-controls="snd-list"
        aria-label={playing && cur !== null ? `Mute ${tracks[cur].title}` : `${label}: choose music`}
        onClick={quick}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setOpen(true)
            setTimeout(() => wrap.current?.querySelector<HTMLElement>('.snd-t')?.focus(), 30)
          }
        }}
      >
        <span className="snd-bars" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
      </button>
      <div className="snd-panel" id="snd-list" role="group" aria-label={label} hidden={!open}>
        <p className="snd-h">
          <span>{label}</span>
          {playing && cur !== null ? <span className="snd-now">Playing</span> : null}
        </p>
        <ol>
          {tracks.map((tr, i) => (
            <li key={tr.title}>
              <button type="button" className={`snd-t${cur === i && playing ? ' is-on' : ''}`} aria-pressed={cur === i && playing} disabled={!tr.src} onClick={() => play(i)}>
                <span className="snd-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="snd-x">
                  <b>{tr.title}</b>
                  <small>{tr.src ? (tr.credit ?? tr.note) : `${tr.note ? tr.note + '. ' : ''}Recording to come`}</small>
                </span>
                <span className="snd-s" aria-hidden="true">
                  {cur === i && playing ? (
                    <span className="snd-bars sm">
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : tr.src ? (
                    '▶'
                  ) : null}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className="snd-f">{anyAudio ? 'Music plays only when you choose it. Choose it again to mute.' : 'Recordings are being licensed and arrive soon.'}</p>
      </div>
    </div>
  )
}
