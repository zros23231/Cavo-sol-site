'use client'

// Stega's 3D digital twin for one project, through Stega's embed loader
// (<stega origin>/v1/loader.js -> iframe <stega origin>/e/<embedId>).
//
// Renders nothing unless content/stega.json switches the project to 'stega' and
// gives an embed id and Stega's origin (see stegaTwin()); callers keep showing the
// site's own stand-in when it returns null, so the twin stays hidden until the
// owner clears the model and Stega switches its embed on.
//
// Privacy: nothing is fetched from Stega, not even its loader script, until the visitor
// presses our own cover button: loading anything from Stega sends their address to it.
// The cover is drawn here, so the box never sits empty if Stega is slow or down.
// Prices never appear in the frame (Stega's rule); the frame only reports ids.
//
// Sync with the page: pass `unit` (a residence code) to open that home; the frame
// tells us which home the visitor picked through onSelect(code). The loader
// accepts ids only, so codes are mapped to Stega unit ids via content/stega.json.

import { useEffect, useRef, useState } from 'react'

import { codeForStegaUnit, stegaTwin, stegaUnitId } from '@/lib/stega'

import { StegaMark } from './StegaMark'
import { Door, Icon } from './icons'
import { t } from '@/lib/i18n'

type StegaEvent = { type: string; payload: Record<string, unknown> }
type StegaEmbedApi = { scan(): void; consent(granted: boolean): void; send(el: Element, type: string, payload: Record<string, unknown>): boolean }
declare global {
  interface Window {
    StegaEmbed?: StegaEmbedApi
  }
}

type Props = {
  project: string
  unit?: string | null
  view?: 'building' | 'plan' | 'inside'
  height?: number
  onSelect?: (code: string) => void
  onViewingRequested?: (code: string) => void
  loadLabel?: string
}

export function StegaTwin({ project, unit, view, height = 640, onSelect, onViewingRequested, loadLabel = t('Explore the building in 3D') }: Props) {
  const twin = stegaTwin(project)
  const box = useRef<HTMLDivElement>(null)
  const cb = useRef({ onSelect, onViewingRequested })
  useEffect(() => {
    cb.current = { onSelect, onViewingRequested }
  }, [onSelect, onViewingRequested])

  // the visitor pressed the cover: the frame's height then, so a phone gets a frame that fits its screen
  const [frameH, setFrameH] = useState<number | null>(null)

  // load Stega's loader only after the press; it scans for [data-embed] boxes itself
  useEffect(() => {
    if (!twin || frameH === null) return
    const src = `${twin.origin}/v1/loader.js`
    if (window.StegaEmbed) {
      window.StegaEmbed.scan()
      return
    }
    if (document.querySelector(`script[src="${src}"]`)) return
    const s = document.createElement('script')
    s.src = src
    s.async = true
    document.head.appendChild(s)
  }, [twin, frameH])

  // the frame's events (ids only) back to residence codes
  useEffect(() => {
    const el = box.current
    if (!el || !twin) return
    const on = (e: Event) => {
      const d = (e as CustomEvent<StegaEvent>).detail
      const id = typeof d?.payload?.unit === 'string' ? d.payload.unit : null
      const code = id ? codeForStegaUnit(project, id) : null
      if (!code) return
      if (d.type === 'unit_selected' || d.type === 'unit_viewed') cb.current.onSelect?.(code)
      if (d.type === 'viewing_requested') cb.current.onViewingRequested?.(code)
    }
    el.addEventListener('stega:event', on)
    return () => el.removeEventListener('stega:event', on)
  }, [project, twin, frameH])

  // the page chose a home: tell the frame (only works once the frame is loaded)
  useEffect(() => {
    const el = box.current
    const id = unit ? stegaUnitId(project, unit) : null
    if (el && id && window.StegaEmbed) window.StegaEmbed.send(el, 'route', view ? { unit: id, view } : { unit: id })
  }, [project, unit, view])

  if (!twin) return null
  const firstUnit = unit ? stegaUnitId(project, unit) : null
  const open = () => setFrameH(Math.max(420, Math.min(height, Math.round(window.innerHeight * 0.78))))
  return (
    <figure className="stega-twin" style={{ ['--twh' as string]: `${height}px` }}>
      {frameH === null ? (
        <div className="stega-twin__box stega-twin__cover">
          <svg className="stega-twin__arch" viewBox="0 0 100 160" aria-hidden="true">
            <path d="M.5 160V50a49.5 49.5 0 0 1 99 0v110" />
            <path d="M20 160V96l30-22 30 22v64M20 118h60M20 140h60M50 74v86" />
          </svg>
          <p className="stega-twin__t">{loadLabel}</p>
          <p className="stega-twin__l">{t('Turn the building, open any home and see where it sits on the map.')}</p>
          <button type="button" className="ab ab--ink" onClick={open}>
            <span className="ab-fill" aria-hidden="true" />
            <span className="ab-t">{t('Open the 3D view')}</span>
            <Door name="cube" />
          </button>
          <p className="stega-twin__n">
            <Icon name="info" />{t('The 3D view opens right here on this page. Your device connects to our partner Stega only when you press.')}</p>
        </div>
      ) : (
        <div
          ref={box}
          className="stega-twin__box"
          data-embed={twin.embedId}
          data-consent="granted"
          data-height={String(frameH)}
          data-title="Interactive 3D view of the building"
          data-load-label={loadLabel}
          {...(firstUnit ? { 'data-unit': firstUnit } : {})}
          {...(view ? { 'data-view': view } : {})}
          style={{ minHeight: frameH }}
        />
      )}
      <figcaption className="stega-twin__credit">
        <StegaMark label={t('3D digital twin powered by')} />
      </figcaption>
    </figure>
  )
}
