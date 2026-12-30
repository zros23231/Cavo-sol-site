import type React from 'react'

import { EMB_VB, EMBLEM, SEAL_R, SEAL_TEXT, WORD, WORD_VB } from './brand'
import { MARK_VB, SPRITE } from './sprite'
import { t, u } from '@/lib/i18n'

export const markId = (emblem: string) => (emblem === 'cs' || emblem === 'sm' ? `emb-${emblem}` : `fam-${emblem}`)

export function Sprite() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute' }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: SPRITE }}
    />
  )
}

export function Mark({ emblem = 'cs', className }: { emblem?: string; className?: string }) {
  // Cavo Sol itself has the sun-on-sea emblem; the arches belong to the projects
  if (emblem === 'cs') return <Emblem uid={`qm${className?.replace(/\W/g, '') ?? ''}`} className={className} />
  return (
    <svg aria-hidden="true" className={className} viewBox={MARK_VB}>
      <use href={`#${markId(emblem)}`} />
    </svg>
  )
}

/** The Cavo Sol emblem: the sun and its rays over flowing waves, in a circle. Drawn inline so every line can draw in,
 *  the sun can rise from the waterline and the rays can fan out. One fine line at any size (vector-effect). */
export function Emblem({ uid, className = '', id }: { uid: string; className?: string; id?: string }) {
  return <svg id={id} className={`emb ${className}`} viewBox={EMB_VB} aria-hidden="true" dangerouslySetInnerHTML={{ __html: EMBLEM.replaceAll('__ID__', uid) }} />
}

/** The seal from the logo pack: the emblem, CAVO SOL above and DEVELOPMENTS · CYPRUS below, an outer ring. The
 *  lettering ring (.sl-turn) turns with the header's seal; the emblem stays upright. */
export function Seal({ uid, className = '', id }: { uid: string; className?: string; id?: string }) {
  return (
    <svg
      id={id}
      className={`seal-l ${className}`}
      viewBox="-80 -80 160 160"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: `<g class="sl-turn"><circle class="sl-ring" r="${SEAL_R}"/>${SEAL_TEXT}</g><g class="e-g">${EMBLEM.replaceAll('__ID__', uid)}</g>` }}
    />
  )
}

/** The wordmark: thin CAVO in ink and the script Sol in sun orange, as drawn in the logo pack. */
export function Wordmark({ className = '', label = 'Cavo Sol', id }: { className?: string; label?: string | null; id?: string }) {
  return (
    <svg
      id={id}
      className={`wmk ${className}`}
      viewBox={WORD_VB}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      dangerouslySetInnerHTML={{ __html: WORD }}
    />
  )
}

/** The turning seal: a ring of words around a centre (the emblem, or an arrow). */
export function Badge({ uid = 'bcirc', children }: { uid?: string; children?: React.ReactNode }) {
  return (
    <span className="badge" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="badge-ring">
        <defs>
          <path id={uid} d="M50 50 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0" />
        </defs>
        <text>
          <textPath href={`#${uid}`}>{`${t('CAVO SOL · DEVELOPMENTS · CYPRUS ·')}\u00a0`}</textPath>
        </text>
      </svg>
      {children ?? <Emblem uid={`${uid}e`} className="badge-mark" />}
    </span>
  )
}

export function Brand({ href = '/', label = t('Cavo Sol home') }: { href?: string | null; label?: string }) {
  const inner = (
    <>
      <Emblem uid="qbr" />
      <Wordmark label={null} />
    </>
  )
  return href ? (
    <a className="brand" href={u(href)} aria-label={label}>
      {inner}
    </a>
  ) : (
    <span className="brand">{inner}</span>
  )
}

export function Lockup({
  emblem,
  name,
  sub,
  by,
  size,
  dim,
}: {
  emblem: string
  name: string
  sub: string
  /** who builds it, after the line's dot; on a phone on a line of its own */
  by?: string
  size?: 'sm'
  dim?: boolean
}) {
  return (
    <span className={`lockup${size ? ' ' + size : ''}`} aria-label={[name, sub, by].filter(Boolean).join(' ')}>
      <Mark emblem={emblem} />
      <span>
        <span className={`t5${dim ? ' soft' : ''}`}>{name}</span>
        <span className="t5s">
          {sub}
          {by ? (
            <>
              <span className="t5s-dot"> · </span>
              <span className="t5s-by">{by}</span>
            </>
          ) : null}
        </span>
      </span>
    </span>
  )
}

/** The big wordmark (home hero, footer): the logo's own outlines, CAVO's letters and Sol's rise and write in. */
export function Giant({ className = 'giant', label = 'Cavo Sol' }: { className?: string; label?: string | null }) {
  return (
    <div className={`gj ${className}`}>
      <Wordmark label={label} />
    </div>
  )
}
