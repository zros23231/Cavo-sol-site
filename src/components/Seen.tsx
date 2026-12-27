'use client'

// "Seen" on the card of a home the visitor has already opened, so a second look at the list
// shows at a glance which ones are still new. Kept only in this browser (localStorage cs-seen).

import { useEffect, useState } from 'react'
import { t } from '@/lib/i18n'

const KEY = 'cs-seen'
const read = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

/** On a home's own page: remember that it has been opened. */
export function MarkSeen({ id }: { id: string }) {
  useEffect(() => {
    const list = read().filter((x) => x !== id)
    list.push(id)
    try {
      localStorage.setItem(KEY, JSON.stringify(list.slice(-80)))
    } catch {}
  }, [id])
  return null
}

/** On a card: the word, once the home has been opened before. */
export function SeenMark({ id }: { id: string }) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setSeen(read().includes(id)), 0)
    return () => clearTimeout(t)
  }, [id])
  return seen ? <span className="rc-seen">{t('Seen')}</span> : null
}
