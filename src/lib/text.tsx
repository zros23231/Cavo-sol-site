import { Fragment, type ReactNode } from 'react'

import { Emblem } from '@/components/marks'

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
