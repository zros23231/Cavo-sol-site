'use client'

// Stega buyer services (lawyers, professionals, buying safely, residency, money) and the
// "Verified by Stega" mark. Both ask the worker at run time and show nothing until Stega
// actually serves the page or has verified the plot, so they stay invisible while off.
// Never shows a Land Registry number, title or parcel data.

import { useEffect, useState } from 'react'

import { Icon, type IconName } from './icons'
import { StegaLogo } from './StegaMark'
import { longDate } from '@/lib/content'
import { t } from '@/lib/i18n'

type Link = { key: string; label: string; url: string }

const ICON: Record<string, IconName> = {
  lawyers: 'legal',
  services: 'key',
  'buying-safely': 'shield',
  residency: 'plane',
  money: 'payment',
}
const SAFE = /^https:\/\/[a-z0-9.-]+(:\d{1,5})?\/[A-Za-z0-9/_?&=.-]*$/

export function StegaServices({ compact = false }: { compact?: boolean }) {
  const [links, setLinks] = useState<Link[]>([])
  useEffect(() => {
    let off = false
    fetch('/api/stega/links')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { links?: Link[] } | null) => {
        if (off || !d || !Array.isArray(d.links)) return
        setLinks(d.links.filter((l) => l && typeof l.label === 'string' && typeof l.key === 'string' && SAFE.test(l.url)))
      })
      .catch(() => {})
    return () => {
      off = true
    }
  }, [])
  if (!links.length) return null
  return (
    <aside className={`ssv${compact ? ' ssv--c' : ''}`} aria-label={t('Buyer services with Stega')}>
      <p className="cap ssv-h">
        <span>{t('Buyer services with our technology partner')}</span>
        <StegaLogo height={13} />
      </p>
      <ul>
        {links.map((l) => (
          <li key={l.key}>
            <a href={l.url} target="_blank" rel="noopener">
              <Icon name={ICON[l.key] ?? 'arch'} />
              <span>{t(l.label)}</span>
              <Icon name="arrow-up-right" className="ext" />
              <span className="sr">{t('(opens Stega in a new tab)')}</span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export function StegaVerified({ project }: { project: string }) {
  const [asOf, setAsOf] = useState<string | null>(null)
  useEffect(() => {
    let off = false
    fetch(`/api/stega/verification?project=${encodeURIComponent(project)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { verified?: boolean; asOf?: string } | null) => {
        if (!off && d && d.verified === true) setAsOf(typeof d.asOf === 'string' ? d.asOf : '')
      })
      .catch(() => {})
    return () => {
      off = true
    }
  }, [project])
  if (asOf === null) return null
  const d = asOf ? new Date(asOf) : null
  const when = d && !Number.isNaN(d.getTime()) ? longDate(d.toISOString()) : ''
  return (
    <p className="ssv-ver">
      <Icon name="shield" />
      <span>{t('Verified by')}</span>
      <StegaLogo height={12} />
      {when ? <span className="soft">· {when}</span> : null}
    </p>
  )
}
