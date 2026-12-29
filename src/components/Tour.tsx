'use client'

import { useEffect, useRef } from 'react'

import parking from '../../content/parking.json'

import { createLayer } from '@/tour/layer'
import { startTour, type LayerConfig } from '@/tour/viewer'
import { EMB_VB, EMBLEM } from './brand'

type Ask = { project: string; residence: string; msg: string }

const emblem = `<svg class="emb" viewBox="${EMB_VB}" aria-hidden="true">${EMBLEM.replaceAll('__ID__', 'qTour')}</svg>`

/** The 3D tour of a home, over the whole page. The page under it holds the same rooms in words, for visitors without scripts. */
export function Tour({ cfg, ask }: { cfg: Omit<LayerConfig, 'emblem'>; ask: Ask }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = box.current!
    // The address names the room, so that a link can lead straight to it: "#kitchen", or "?room=kitchen" on a link inside the
    // site, whose router brings the part after # too late. "parking-201" opens the card of that home's space.
    let here = ''
    const name = (place: string) => {
      try {
        history.replaceState(null, '', `#${place}`)
      } catch {
        // a page inside another page may not change its address
      }
    }
    const asked = location.hash.slice(1) || new URLSearchParams(location.search).get('room') || ''
    const space = asked.startsWith('parking-') ? asked.slice(8) : ''
    const homes = cfg.parking?.homes ?? []
    const stop = startTour({
      root,
      layer: createLayer(),
      cfg: {
        ...cfg,
        emblem,
        parking: cfg.parking && { homes, data: parking, open: homes.some((h) => h.no === space) ? space : '', chosen: (no) => name(no ? `parking-${no}` : here) },
      },
      first: space ? 'parking' : asked,
      onRoom: (id) => name((here = id)),
    })
    // "Book a viewing" opens the envelope of the site (Motion.tsx), filled in for this home
    const book = (e: MouseEvent) => {
      if ((e.target as Element).closest('a[href="#enquire"]')) dispatchEvent(new CustomEvent('cs:prefill', { detail: ask }))
    }
    root.addEventListener('click', book)
    return () => {
      root.removeEventListener('click', book)
      stop()
    }
    // the tour starts once; its words and rooms do not change while it is open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <div ref={box} className="tour3d" data-lenis-prevent="" />
}
