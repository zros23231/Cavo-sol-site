import { Fragment, type ReactNode } from 'react'

/** "Homes that face *the sun.*" → Homes that face <em>the sun.</em> */
export function Italic({ text }: { text: string }): ReactNode {
  const parts = text.split('*')
  return parts.map((p, i) => (i % 2 ? <em key={i}>{p}</em> : <Fragment key={i}>{p}</Fragment>))
}

/** Plain text for titles and metadata. */
export const plain = (text: string) => text.replaceAll('*', '')

/** Replaces {sun} with the small orange disc. */
export function WithSun({ text }: { text: string }): ReactNode {
  const parts = text.split('{sun}')
  return parts.map((p, i) => (
    <Fragment key={i}>
      {i > 0 && <span className="disc" aria-hidden="true" />}
      {p}
    </Fragment>
  ))
}
