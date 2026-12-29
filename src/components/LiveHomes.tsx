'use client'

// Live availability from Stega (GET /api/homes?project=slug). Until Stega is switched
// on the endpoint answers 404 and the statuses written into the pages stay as they are.
// Server-rendered cards and rows carry data-home="project:code" and a [data-st-text]
// child; the residences grid listens for the cs:homes event instead.
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

import { t } from '@/lib/i18n'

type Live = Record<string, { status: 'available' | 'reserved' | 'sold' }>
const LABEL: Record<string, string> = { available: t('Available'), reserved: t('Reserved'), sold: t('Sold') }
const cache = new Map<string, Promise<Live | null>>()

export function fetchHomes(project: string) {
  if (!cache.has(project)) {
    cache.set(
      project,
      fetch(`/api/homes?project=${encodeURIComponent(project)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => (j && typeof j.homes === 'object' ? (j.homes as Live) : null))
        .catch(() => null),
    )
    setTimeout(() => cache.delete(project), 60_000)
  }
  return cache.get(project)!
}

export function LiveHomes() {
  const path = usePathname()
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('[data-home]')]
    const projects = new Set([
      ...els.map((e) => e.dataset.home!.split(':')[0]),
      ...(path.startsWith('/residences')
        ? [...document.querySelectorAll<HTMLElement>('[data-live-project]')].map(
            (e) => e.dataset.liveProject!,
          )
        : []),
    ])
    for (const p of projects) {
      fetchHomes(p).then((homes) => {
        if (!homes) return
        for (const el of els) {
          const [proj, code] = el.dataset.home!.split(':')
          const st = proj === p ? homes[code]?.status : undefined
          if (!st || !LABEL[st]) continue
          el.dataset.st = st
          const tx = el.querySelector('[data-st-text]')
          if (tx) tx.textContent = LABEL[st]
        }
        dispatchEvent(new CustomEvent('cs:homes', { detail: { project: p, homes } }))
      })
    }
  }, [path])
  return null
}
