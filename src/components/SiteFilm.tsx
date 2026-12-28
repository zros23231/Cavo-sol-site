'use client'

import { useState } from 'react'

import { t } from '@/lib/i18n'

/** A film from the site: the still first, and nothing is fetched from YouTube until someone presses play. */
export function SiteFilm({ image, title, video, youtube }: { image: string; title: string; video?: string; youtube?: string }) {
  const [on, setOn] = useState(false)
  if (on && youtube)
    return <iframe src={`https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
  if (on && video) return <video src={video} poster={image} controls autoPlay playsInline />
  return (
    <button type="button" onClick={() => setOn(true)} aria-label={t('Play the film: {title}', { title })}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" loading="lazy" decoding="async" />
      <span className="su-play" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M8 5.5v13l10-6.5z" />
        </svg>
      </span>
    </button>
  )
}
