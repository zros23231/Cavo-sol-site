import { Fragment, type ReactNode } from 'react'

import { Emblem } from '@/components/marks'
import { u } from '@/lib/i18n'

/** "Homes that face *the sun.*" → Homes that face <em>the sun.</em> */
export function Italic({ text }: { text: string }): ReactNode {
  const parts = text.split('*')
  return parts.map((p, i) => (i % 2 ? <em key={i}>{p}</em> : <Fragment key={i}>{p}</Fragment>))
}

/** Plain text for titles and metadata. */
export const plain = (text: string) => text.replaceAll('*', '')

/** Replaces {sun} with our emblem, set in the line like a word (it draws itself as the sentence lights up). */
export function WithSun({ text }: { text: string }): ReactNode {
  const parts = text.split('{sun}')
  return parts.map((p, i) => (
    <Fragment key={i}>
      {i > 0 && <Emblem uid={`tsun${i}`} className="disc-m" />}
      {p}
    </Fragment>
  ))
}

/** Running text with links written as [words](address). Links to other sites open in a new tab. */
export function Linked({ text }: { text: string }): ReactNode {
  return text.split(/(\[[^\]]+\]\([^)\s]+\))/).map((p, i) => {
    const m = i % 2 ? p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/) : null
    if (!m) return <Fragment key={i}>{p}</Fragment>
    const out = /^https?:/.test(m[2])
    return (
      <a key={i} href={u(m[2])} {...(out ? { target: '_blank', rel: 'noopener' } : {})}>
        {m[1]}
      </a>
    )
  })
}
