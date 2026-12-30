'use client'

// Music on the seal: hover (or tap the small sound button) to open a short list of
// Cypriot songs. Nothing loads or plays until a song is chosen; choosing the playing
// song again, or the sound button, pauses it. The last song is remembered between
// visits but never starts by itself.
//
// Songs with a Spotify link play through Spotify's official embed (iFrame API), which
// only loads on that first choice, so no Spotify code or cookies reach a visitor who
// never picks a song. Spotify plays full songs to signed-in listeners and a preview to
// everyone else. A track with src plays a licensed file of our own instead.
import gsap from 'gsap'
import { t } from '@/lib/i18n'
import { onBack } from '@/lib/onBack'
import { useCallback, useEffect, useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react'

import type { Track } from '@/lib/content'

const KEY = 'cs-sound'
const SP_API = 'https://open.spotify.com/embed/iframe-api/v1'

type SpUpdate = { playingURI?: string; isPaused: boolean; isBuffering: boolean; duration: number; position: number }
type SpCtrl = {
  loadUri(uri: string): void
  play(): void
  pause(): void
  resume(): void
  destroy(): void
  addListener(ev: 'ready' | 'playback_update', fn: (e: { data: SpUpdate }) => void): void
}
type SpApi = { createController(el: HTMLElement, o: { uri: string; width?: string | number; height?: string | number }, cb: (c: SpCtrl) => void): void }

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpApi) => void
  }
}

let spApi: Promise<SpApi> | null = null
function loadSpotify() {
  spApi ??= new Promise<SpApi>((res, rej) => {
    window.onSpotifyIframeApiReady = res
    const s = document.createElement('script')
    s.src = SP_API
    s.async = true
    s.onerror = () => {
      spApi = null
      s.remove()
      rej(new Error('Spotify did not load'))
    }
    document.body.appendChild(s)
  })
  return spApi
}

/** "https://open.spotify.com/intl-de/track/ID?si=…" or "spotify:track:ID" → "spotify:track:ID" */
function spotifyUri(v?: string | null) {
  const m = v?.match(/(track|album|playlist|episode)[/:]([A-Za-z0-9]{22})/)
  return m ? `spotify:${m[1]}:${m[2]}` : null
}

type State = 'idle' | 'loading' | 'playing' | 'paused' | 'blocked' | 'error'

export function Sound({ label, note, tracks, children }: { label: string; note?: string; tracks: Track[]; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [cur, setCur] = useState<number | null>(null)
  const [st, setSt] = useState<State>('idle')
  const [spOn, setSpOn] = useState(false)
  const audio = useRef<HTMLAudioElement | null>(null)
  const sp = useRef<SpCtrl | null>(null)
  const spBox = useRef<HTMLDivElement>(null)
  const want = useRef<string | null>(null) // Spotify URI we asked to play and have not heard start yet
  const pos = useRef({ p: 0, d: 0 }) // last Spotify position and length, to tell an ending from a pause
  const curRef = useRef<number | null>(null)
  const next = useRef<() => void>(() => {})
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined)
  const last = useRef<number | null>(null) // the song chosen on an earlier visit
  const wrap = useRef<HTMLDivElement>(null)
  const shut = useRef<ReturnType<typeof setTimeout>>(undefined)
  const playing = st === 'playing' || st === 'loading'
  const anySp = tracks.some((x) => x.spotify && !x.src)

  const save = useCallback((i: number, on: boolean) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ t: tracks[i]?.title, on }))
    } catch {}
  }, [tracks])

  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null')
      const i = v ? tracks.findIndex((x) => x.title === v.t) : -1
      if (i >= 0) last.current = i
    } catch {}
    const a = new Audio()
    a.preload = 'none'
    a.addEventListener('ended', () => next.current())
    audio.current = a
    return () => {
      a.pause()
      a.src = ''
    }
  }, [tracks])

  useEffect(() => () => sp.current?.destroy(), [])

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
    const offBack = onBack(() => setOpen(false))
    return () => {
      offBack()
      removeEventListener('keydown', key)
      removeEventListener('pointerdown', out)
    }
  }, [open])

  const fadeTo = (v: number, then?: () => void) => {
    const a = audio.current!
    gsap.to(a, { volume: v, duration: v ? 0.8 : 0.4, ease: 'none', overwrite: true, onComplete: then })
  }
  const stopAudio = () => {
    const a = audio.current
    if (a && !a.paused) fadeTo(0, () => a.pause())
  }

  // If the browser will not let Spotify start on its own, say so and leave its own play button to the visitor.
  const watch = () => {
    clearTimeout(wait.current)
    wait.current = setTimeout(() => {
      if (want.current) setSt('blocked')
    }, 6000)
  }

  const spPlay = (i: number, uri: string) => {
    want.current = uri
    setSt('loading')
    setSpOn(true)
    watch()
    const c = sp.current
    if (c) {
      if (cur === i) c.resume()
      else {
        c.loadUri(uri)
        c.play()
      }
      return
    }
    loadSpotify()
      .then((api) => {
        const host = document.createElement('div')
        spBox.current?.replaceChildren(host)
        api.createController(host, { uri, width: '100%', height: 80 }, (ctrl) => {
          sp.current = ctrl
          ctrl.addListener('ready', () => {
            if (want.current) ctrl.play()
          })
          ctrl.addListener('playback_update', ({ data }) => {
            if (data.isBuffering) return
            if (!data.isPaused) {
              want.current = null
              clearTimeout(wait.current)
              pos.current = { p: data.position, d: data.duration }
              setSt('playing')
              return
            }
            if (want.current) return
            // A song (or Spotify's preview of it) that ran to its end: go on to the next one,
            // so the music keeps playing until the visitor pauses it.
            const end = (d: number, p: number) => d > 0 && p >= d - 1500
            if (end(data.duration, data.position) || (data.position === 0 && end(pos.current.d, pos.current.p))) {
              pos.current = { p: 0, d: 0 }
              next.current()
              return
            }
            pos.current = { p: data.position, d: data.duration }
            setSt('paused')
          })
        })
      })
      .catch(() => {
        want.current = null
        setSt('error')
      })
  }

  useEffect(() => {
    curRef.current = cur
  })
  useEffect(() => {
    next.current = () => {
      const c = curRef.current
      if (c === null || tracks.length === 0) return
      const n = (c + 1) % tracks.length
      const tr = tracks[n]
      setCur(n)
      save(n, true)
      if (tr.src) {
        sp.current?.pause()
        const a = audio.current!
        a.src = tr.src
        a.volume = 0.7
        a.play().catch(() => setSt('blocked'))
        setSt('playing')
        return
      }
      const uri = spotifyUri(tr.spotify)
      const c2 = sp.current
      if (!uri || !c2) return
      audio.current?.pause()
      want.current = uri
      setSt('loading')
      watch()
      c2.loadUri(uri)
      c2.play()
    }
  })

  const play = (i: number) => {
    const tr = tracks[i]
    if (!tr) return
    // the playing song again: pause it
    if (cur === i && playing) {
      want.current = null
      if (tr.src) fadeTo(0, () => audio.current?.pause())
      else sp.current?.pause()
      setSt('paused')
      save(i, false)
      return
    }
    setCur(i)
    save(i, true)
    if (tr.src) {
      sp.current?.pause()
      const a = audio.current!
      if (!a.src.endsWith(tr.src)) a.src = tr.src
      a.volume = 0
      setSt('playing')
      a.play()
        .then(() => fadeTo(0.7))
        .catch(() => setSt('blocked'))
      return
    }
    const uri = spotifyUri(tr.spotify)
    if (!uri) return
    stopAudio()
    spPlay(i, uri)
  }

  // The small button. With a mouse the list already opens on hover, so a click pauses or
  // resumes the chosen song. On touch and from the keyboard it opens and closes the list.
  const ptr = useRef('')
  const quick = () => {
    const mouse = ptr.current === 'mouse'
    ptr.current = ''
    if (mouse && cur !== null && (playing || st === 'paused')) return play(cur)
    if (mouse && cur === null && last.current !== null) return play(last.current)
    setOpen((o) => !o)
  }
  // hover opens and closes the list for a mouse only; touch uses the button
  const hoverOpen = (e: RPE) => {
    if (e.pointerType !== 'mouse') return
    clearTimeout(shut.current)
    setOpen(true)
  }
  const hoverClose = (e: RPE) => {
    if (e.pointerType !== 'mouse') return
    clearTimeout(shut.current)
    // the pointer may only have moved onto the Spotify player, which is still inside
    shut.current = setTimeout(() => !wrap.current?.matches(':hover') && setOpen(false), 380)
  }

  const now = cur !== null ? tracks[cur] : null
  const status = st === 'loading' ? t('Loading') : st === 'playing' ? t('Playing') : st === 'paused' && now ? t('Paused') : null
  const foot =
    st === 'blocked'
      ? t('Your browser held the song back. Press play on the player above.')
      : st === 'error'
        ? t("Spotify isn't answering. Try again in a moment.")
        : anySp
          ? t('Pick a song and Spotify plays the list until you pause it. You get full songs if you are signed in to Spotify, and short previews if not. Spotify may set its own cookies.')
          : t('Pick a song and the list plays until you pause it.')

  return (
    <div className={`snd${open ? ' open' : ''}${playing ? ' on' : ''}`} ref={wrap} onPointerEnter={hoverOpen} onPointerLeave={hoverClose}>
      {children}
      <button
        type="button"
        className="snd-btn"
        aria-expanded={open}
        aria-controls="snd-list"
        aria-label={playing && now ? t('Pause {title}', { title: now.title }) : t('{label}: choose a song', { label })}
        onPointerDown={(e) => (ptr.current = e.pointerType)}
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
      <div className={`snd-panel${open ? ' is-open' : ''}`} id="snd-list" role="group" aria-label={label} aria-hidden={!open} inert={!open}>
        <p className="snd-h">
          <span>{label}</span>
          {status ? (
            <span className="snd-now" aria-live="polite">
              {status}
            </span>
          ) : null}
        </p>
        {note ? <p className="snd-sub">{note}</p> : null}
        <ol>
          {tracks.map((tr, i) => {
            const on = cur === i && playing
            return (
              <li key={tr.title}>
                <button type="button" className={`snd-t${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => play(i)}>
                  <span className="snd-n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="snd-x">
                    <b>{tr.title}</b>
                    <small>{[tr.artist, tr.year].filter(Boolean).join(' · ') || tr.credit || tr.note}</small>
                  </span>
                  <span className="snd-s" aria-hidden="true">
                    {on ? (
                      <span className="snd-bars sm">
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                    ) : (
                      '▶'
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <div className="snd-sp" ref={spBox} hidden={!spOn} />
        <p className="snd-f">{foot}</p>
      </div>
    </div>
  )
}
