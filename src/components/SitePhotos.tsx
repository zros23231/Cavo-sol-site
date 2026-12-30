'use client'

import { useState } from 'react'

import { t } from '@/lib/i18n'
import { Viewer } from './Viewer'

/** The photos of one day on the site: the first one, and a press opens them all large. Beside a film they lie in a small row. */
export function SitePhotos({ images, title, strip }: { images: string[]; title: string; strip?: boolean }) {
  const [open, setOpen] = useState<number | null>(null)
  const shown = strip ? images : images.slice(0, 1)
  const pics = shown.map((src, i) => (
    <button key={src} type="button" onClick={() => setOpen(i)} aria-haspopup="dialog" aria-label={t('{title}, picture {i} of {n}', { title, i: i + 1, n: images.length })} data-cur={t('Zoom')}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" loading="lazy" decoding="async" />
      {!strip && images.length > 1 ? <span className="su-n">{t('{n} photos', { n: images.length })}</span> : null}
    </button>
  ))
  return (
    <>
      {strip ? <div className="su-strip">{pics}</div> : pics}
      {open !== null ? <Viewer shots={images.map((src) => ({ src, title, alt: title }))} start={open} onClose={() => setOpen(null)} /> : null}
    </>
  )
}
