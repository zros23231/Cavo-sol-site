'use client'

// What the visitor has already opened, so a second look at a list shows at a glance what is still new: "Seen" on the
// card of a home, and a postmark on the stamp of an article. Kept only in this browser (localStorage cs-seen, cs-read).

import { useEffect, useState } from 'react'
import { t } from '@/lib/i18n'
import { small, stampOf } from '@/lib/img'

type List = 'cs-seen' | 'cs-read'
const read = (list: List): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(list) ?? '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

function useSeen(id: string, list: List) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setSeen(read(list).includes(id)), 0)
    return () => clearTimeout(t)
  }, [id, list])
  return seen
}

/** On the page of a home or an article: remember that it has been opened. */
export function MarkSeen({ id, list = 'cs-seen' }: { id: string; list?: List }) {
  useEffect(() => {
    const all = read(list).filter((x) => x !== id)
    all.push(id)
    try {
      localStorage.setItem(list, JSON.stringify(all.slice(-80)))
    } catch {}
  }, [id, list])
  return null
}

/** On a card: the word, once the home has been opened before. */
export function SeenMark({ id }: { id: string }) {
  return useSeen(id, 'cs-seen') ? <span className="rc-seen">{t('Seen')}</span> : null
}

/** The stamp of an article: the picture at its head, on perforated paper. It is postmarked once the article has been
 *  opened. A cover that has no stamp yet shows as a small picture with a white edge. */
export function PostStamp({ slug, cover }: { slug: string; cover: string | null }) {
  const seen = useSeen(slug, 'cs-read')
  if (!cover) return <span className="jst" />
  const stamp = stampOf(cover)
  return (
    <span className="jst">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={stamp ? 'jst-s' : 'jst-s jst-s--plain'} src={stamp ?? small(cover) ?? cover} alt="" width={240} height={312} loading="lazy" />
      {seen && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="jst-r" src="/media/stamps/read.webp" alt="" width={240} height={240} />
          <span className="sr">{t('Seen')}</span>
        </>
      )}
    </span>
  )
}
