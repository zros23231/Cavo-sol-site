import type { ReactNode } from 'react'

import { LANGUAGE, LOCALE, t } from '@/lib/i18n'

/* The envelope itself, drawn once: the paper, the way it moves and what is written on it. It is used by the letter
   that opens over the page (Envelope.tsx) and by the envelope beside the form at the foot of a page (EnvelopeBeside.tsx). */

export const OUT = 'cubic-bezier(.25,1,.5,1)'
export const BOTH = 'cubic-bezier(.76,0,.24,1)'
export const IN = 'cubic-bezier(.5,0,.75,0)'
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const wait = (ms: number) => new Promise((r) => setTimeout(r, still() ? 0 : ms))

export type Posted = { name: string; first: string }
export const NOBODY: Posted = { name: '', first: '' }

/** Moves a part and leaves it there. A movement that is cut short jumps to its end, so no part is ever left half way. */
export function move(el: HTMLElement, from: Record<string, string | number>, to: Record<string, string | number>, ms: number, easing = OUT, delay = 0) {
  el.getAnimations().forEach((a) => a.cancel())
  Object.assign(el.style, to)
  if (still() || !ms) return Promise.resolve()
  return el.animate([from, to] as Keyframe[], { duration: ms, easing, delay, fill: 'backwards' }).finished.then(
    () => undefined,
    () => undefined,
  )
}

/** Two halves of one turn: the outside of the flap up to its edge, the lining from the edge. */
export async function flap(fin: HTMLElement, fout: HTMLElement, open: boolean, ms: number) {
  const [a, b] = open ? [fout, fin] : [fin, fout]
  await move(a, { transform: 'rotateX(0)' }, { transform: `rotateX(${open ? 90 : -90}deg)` }, ms * 0.5, IN)
  a.style.visibility = 'hidden'
  b.style.visibility = ''
  await move(b, { transform: `rotateX(${open ? -90 : 90}deg)` }, { transform: 'rotateX(0)' }, ms, OUT)
}

/** The seal is pressed on. */
export const press = (seal: HTMLElement) => move(seal, { transform: 'translateY(-40px) scale(1.5) rotate(7deg)', opacity: 0 }, { transform: 'none', opacity: 1 }, 300, IN)

/** The postmark comes down, and the paper gives a little. */
export async function postmark(env: HTMLElement, mark: HTMLElement) {
  await move(mark, { opacity: 0, transform: 'scale(1.7) rotate(-12deg)' }, { opacity: 1, transform: 'none' }, 260, IN)
  if (!still()) env.animate([{ translate: '0 0' }, { translate: '0 5px' }, { translate: '0 0' }], { duration: 220, easing: 'ease-out' })
}

/** The sun seal, or the stamp of the home the letter is about. */
export const sealOf = (home: string) => `/media/envelope/${home ? `stamp-${home}` : 'seal-full'}.webp`

/** The paper: seen from its back with the letter in it (`children`), and its front once it is on its way. */
export function EnvelopeParts({ home, load, who, children }: { home: string; load: 'eager' | 'lazy'; who: string; children: ReactNode }) {
  const seal = sealOf(home)
  const day = who ? new Intl.DateTimeFormat(LANGUAGE[LOCALE].og.replace('_', '-'), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()) : ''
  return (
    <>
      <div className="ev-back" aria-hidden="true" />
      <div className="ev-fin" aria-hidden="true" />
      <div className="ev-slot">{children}</div>
      <svg className="ev-pocket" viewBox="0 0 220 110" aria-hidden="true">
        <path className="p" d="M0 0L110 62L220 0V110H0Z" />
        <path className="f" d="M0 110L88 49.600M220 110L132 49.600" />
      </svg>
      <svg className="ev-fout" viewBox="0 0 220 70.400" aria-hidden="true">
        <path className="p" d="M0 0L103 66.900Q110 71.400 117 66.900L220 0Z" />
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className={`ev-seal${home ? ' ev-seal--home' : ''}`} aria-hidden="true"><img src={seal} alt="" loading={load} /></div>
      <div className="ev-front" hidden aria-hidden="true">
        <p className="ev-from">
          {who}
          <br />
          {day}
        </p>
        <div className="ev-to">
          <span>Cavo Sol</span>
          <span>{t('Cyprus')}</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ev-ps" src={seal} alt="" loading={load} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ev-pm" src="/media/envelope/sent.webp" alt="" loading="lazy" />
      </div>
    </>
  )
}

/** Our door in one line, the mark on our letters. */
export const LineDoor = ({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 34 51" aria-hidden="true">
    <path d="M1.500 49V17A15.500 15.500 0 0 1 32.500 17V49" />
    <circle cx="1.500" cy="49" r="1.500" />
    <circle cx="32.500" cy="49" r="1.500" />
  </svg>
)
