import type React from 'react'

import { LOADER_MARK, SPRITE } from './sprite'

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
  return (
    <svg aria-hidden="true" className={className} viewBox="-2 -2 104 154">
      <use href={`#${markId(emblem)}`} />
    </svg>
  )
}

/** The arch mark drawn inline, so its lines can draw in and its sun can set and rise. */
export function ArchMark({ uid, className = '' }: { uid: string; className?: string }) {
  return (
    <svg
      className={`amark ${className}`}
      viewBox="-2 -2 104 154"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: LOADER_MARK.replaceAll('qT5L', uid) }}
    />
  )
}

/** The seal: a slowly turning ring of words around a centre (the arch, or an arrow). */
export function Badge({ uid = 'bcirc', children }: { uid?: string; children?: React.ReactNode }) {
  return (
    <span className="badge" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="badge-ring">
        <defs>
          <path id={uid} d="M50 50 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0" />
        </defs>
        <text>
          <textPath href={`#${uid}`} textLength="248" lengthAdjust="spacing">
            CAVO SOL · LIMASSOL · CYPRUS ·
          </textPath>
        </text>
      </svg>
      {children ?? (
        <svg viewBox="-2 -2 104 154" className="badge-mark">
          <use href="#emb-cs" />
        </svg>
      )}
    </span>
  )
}

export function Brand({ href = '/', label = 'Cavo Sol home' }: { href?: string | null; label?: string }) {
  const inner = (
    <>
      <Mark />
      <span className="t5">Cavo Sol</span>
    </>
  )
  return href ? (
    <a className="brand" href={href} aria-label={label}>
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
  size,
  dim,
}: {
  emblem: string
  name: string
  sub: string
  size?: 'sm'
  dim?: boolean
}) {
  return (
    <span className={`lockup${size ? ' ' + size : ''}`} aria-label={`${name} ${sub}`}>
      <Mark emblem={emblem} />
      <span>
        <span className={`t5${dim ? ' soft' : ''}`}>{name}</span>
        <span className="t5s">{sub}</span>
      </span>
    </span>
  )
}

/** The giant spaced CAVO SOL wordmark, one span per letter for the rise animation. */
export function Giant({ className = 'giant' }: { className?: string }) {
  return (
    <div className={`gj ${className}`} aria-hidden="true">
      {'CAVO'.split('').map((c, i) => (
        <span className="ch" key={'a' + i}>
          {c}
        </span>
      ))}
      <span className="sp" />
      {'SOL'.split('').map((c, i) => (
        <span className="ch" key={'b' + i}>
          {c}
        </span>
      ))}
    </div>
  )
}
