'use client'

// Stega's 3D digital twin for one project, through Stega's embed loader
// (<stega origin>/v1/loader.js -> iframe <stega origin>/e/<embedId>).
//
// Renders nothing unless content/stega.json switches the project to 'stega' and
// gives an embed id and Stega's origin (see stegaTwin()); callers keep showing the
// site's own stand-in when it returns null, so the twin stays hidden until the
// owner clears the model and Stega switches its embed on.
//
// Privacy: nothing is fetched from Stega until the visitor presses the button
// (data-consent="required"): loading the frame sends their address to Stega.
// Prices never appear in the frame (Stega's rule); the frame only reports ids.
//
// Sync with the page: pass `unit` (a residence code) to open that home; the frame
// tells us which home the visitor picked through onSelect(code). The loader
// accepts ids only, so codes are mapped to Stega unit ids via content/stega.json.

import { useEffect, useRef } from 'react'

import { codeForStegaUnit, stegaTwin, stegaUnitId } from '@/lib/stega'

import { StegaMark } from './StegaMark'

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

export function StegaTwin({ project, unit, view, height = 640, onSelect, onViewingRequested, loadLabel = 'Explore the building in 3D' }: Props) {
  const twin = stegaTwin(project)
  const box = useRef<HTMLDivElement>(null)
  const cb = useRef({ onSelect, onViewingRequested })
  useEffect(() => {
    cb.current = { onSelect, onViewingRequested }
  }, [onSelect, onViewingRequested])

  // load Stega's loader once per page; it scans for [data-embed] boxes itself
  useEffect(() => {
    if (!twin) return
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
  }, [twin])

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
  }, [project, twin])

  // the page chose a home: tell the frame (only works once the frame is loaded)
  useEffect(() => {
    const el = box.current
    const id = unit ? stegaUnitId(project, unit) : null
    if (el && id && window.StegaEmbed) window.StegaEmbed.send(el, 'route', view ? { unit: id, view } : { unit: id })
  }, [project, unit, view])

  if (!twin) return null
  const firstUnit = unit ? stegaUnitId(project, unit) : null
  return (
    <figure className="stega-twin">
      <div
        ref={box}
        className="stega-twin__box"
        data-embed={twin.embedId}
        data-consent="required"
        data-height={String(height)}
        data-title="Interactive 3D view of the building"
        data-load-label={loadLabel}
        {...(firstUnit ? { 'data-unit': firstUnit } : {})}
        {...(view ? { 'data-view': view } : {})}
        style={{ minHeight: height }}
      />
      <figcaption className="stega-twin__credit">
        <StegaMark label="3D digital twin powered by" />
      </figcaption>
    </figure>
  )
}
