'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { HOME_THINGS } from '@/lib/homeThings'
import { t } from '@/lib/i18n'
import { onBack } from '@/lib/onBack'
import { opener, returnTo } from '@/lib/opener'
import { Italic } from '@/lib/text'

import { Enquire } from './Enquire'
import { BOTH, EnvelopeParts, flap, IN, LineDoor, move, NOBODY, postmark, press, sealOf, still, wait, type Posted } from './EnvelopeParts'

/* The enquiry as a letter. An envelope comes in, closed with the sun seal, or with a home's own stamp when the
   question is about that home. It opens, the brand's pattern is its lining, and the letter that rises out of it is
   the form. When the server has said yes, and only then, the letter goes back in, the envelope closes, turns over
   and is postmarked. Whoever asked for less movement gets the letter at once. */

const frame = () => new Promise((r) => requestAnimationFrame(() => r(0)))
const down = (y: number) => ({ transform: `translateY(${y}px)` })

export function EnquireModal({ email, replyTime }: { email: string; replyTime: string }) {
  const root = useRef<HTMLDivElement>(null)
  const post = useRef<(p: Posted) => Promise<void>>(async () => {})
  // the home the letter is about: its stamp closes the envelope
  const [home, setHome] = useState('')
  const [who, setWho] = useState(NOBODY)
  // the lining is a large picture: it is fetched when someone reaches for an enquiry link, not with the page
  const [lined, setLined] = useState(false)
  const onHome = useCallback((code: string) => setHome(HOME_THINGS[code] ? code : ''), [])

  useEffect(() => {
    const el = root.current!
    const $ = <T extends HTMLElement = HTMLElement>(q: string) => el.querySelector<T>(q)!
    const scene = $('.ev-scene')
    const env = $('.ev-env')
    const letter = $('.ev-let')
    const seal = $('.ev-seal')
    const fin = $('.ev-fin')
    const fout = $('.ev-fout')
    const front = $('.ev-front')
    const mark = $('.ev-pm')
    const ty = $('.ev-ty')
    const lenis = () => (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis
    let state: 'shut' | 'opening' | 'open' | 'posting' | 'sent' | 'leaving' = 'shut'
    let turn = 0
    let back: HTMLElement | null = null
    // eh: the envelope's height; top: where its top edge is while the letter is out; tuck: how far the letter goes
    // down to be inside; mid: how far the envelope moves to stand in the middle of the window
    const m = { eh: 0, top: 0, tuck: 0, mid: 0 }

    const measure = () => {
      m.eh = env.offsetHeight
      const h = letter.offsetHeight
      const head = innerWidth < 641 ? 62 : 56
      m.top = head + h - m.eh * 0.92
      m.tuck = h - m.eh * 0.5
      m.mid = Math.max(m.eh * 0.7, (innerHeight - m.eh) / 2) - m.top
      env.style.top = `${m.top}px`
      if (state !== 'sent') scene.style.height = `${m.top + m.eh + 34}px`
    }
    const closed = () => {
      front.hidden = ty.hidden = true
      letter.inert = true
      fin.style.visibility = 'hidden'
      fout.style.visibility = seal.style.visibility = ''
      fout.style.transform = 'rotateX(0)'
      Object.assign(seal.style, { opacity: '1', transform: 'none' })
      env.style.transform = `translateY(${m.mid}px)`
      letter.style.transform = `translateY(${m.tuck}px)`
    }
    /** The letter goes in, the flap closes, the seal is pressed on. */
    const pack = async () => {
      const me = turn
      letter.inert = true
      el.scrollTo({ top: 0, behavior: 'instant' })
      move(env, down(0), down(m.mid), 760, BOTH)
      await move(letter, down(0), down(m.tuck), 760, BOTH)
      if (me !== turn) return
      await flap(fin, fout, false, 300)
      if (me !== turn) return
      await press(seal)
    }

    // Back closes the letter too, only not while it is being posted
    let offBack = () => {}
    const listen = () => (offBack = onBack(() => (state === 'posting' ? listen() : hide())))

    const show = async () => {
      if (state !== 'shut') return
      const me = ++turn
      state = 'opening'
      back = opener()
      listen()
      setLined(true)
      el.hidden = false
      el.scrollTop = 0
      lenis()?.stop()
      document.documentElement.classList.add('locked')
      $('.ev-x').focus({ preventScroll: true })
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: still() ? 0 : 300 })
      // the form fills in what is already known (the home, a message, the kept draft) before it is measured
      env.style.visibility = 'hidden'
      await frame()
      await frame()
      if (me !== turn) return
      measure()
      closed()
      env.style.visibility = ''
      if (still()) {
        Object.assign(seal.style, { opacity: '0' })
        fout.style.visibility = 'hidden'
        fin.style.visibility = ''
        fin.style.transform = 'rotateX(0)'
        env.style.transform = letter.style.transform = 'none'
      } else {
        await Promise.all([$<HTMLImageElement>('.ev-seal img').decode().catch(() => 0), move(env, down(m.mid + innerHeight * 0.6), down(m.mid), 520)])
        if (me !== turn) return
        await move(seal, { transform: 'none', opacity: 1 }, { transform: 'translateY(-46px) rotate(9deg) scale(1.12)', opacity: 0 }, 240, IN, 60)
        if (me !== turn) return
        const turning = flap(fin, fout, true, 320)
        await wait(330)
        if (me !== turn) return
        move(env, down(m.mid), down(0), 820, BOTH)
        await move(letter, down(m.tuck), down(0), 820, BOTH)
        await turning
        if (me !== turn) return
      }
      letter.inert = false
      state = 'open'
      measure()
      if (matchMedia('(hover:hover)').matches) $<HTMLInputElement>('input[name=name]').focus({ preventScroll: true })
    }

    const hide = async () => {
      if (state === 'shut' || state === 'posting' || state === 'leaving') return
      const was = state
      const me = ++turn
      state = 'leaving'
      offBack()
      el.getAnimations({ subtree: true }).forEach((a) => a.effect?.getTiming().iterations === 1 && a.finish())
      if (!still()) {
        if (was === 'open') await pack()
        if (me !== turn) return
        move(env, { transform: env.style.transform }, down(m.mid + innerHeight), 460, IN)
        await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 460, easing: IN }).finished.catch(() => 0)
      }
      if (me !== turn) return
      el.hidden = true
      state = 'shut'
      lenis()?.start()
      document.documentElement.classList.remove('locked')
      returnTo(back)
    }

    // called by the form once the enquiry is accepted; the form is cleared after the letter is out of sight
    post.current = async (p) => {
      if (state !== 'open') return
      state = 'posting'
      const me = ++turn
      setWho(p)
      await pack()
      if (me !== turn) return
      const mid = `translateY(${m.mid}px) `
      await move(env, { transform: `${mid}rotateY(0)` }, { transform: `${mid}rotateY(90deg)` }, 240, IN, 140)
      front.hidden = false
      mark.style.opacity = '0'
      const up = Math.max(66, m.eh * 0.24) - m.top
      await move(env, { transform: `${mid}rotateY(-90deg)` }, { transform: `translateY(${up}px) rotateY(0)` }, 620)
      if (me !== turn) return
      await postmark(env, mark)
      ty.hidden = false
      ty.style.top = `${m.top + up + m.eh + 34}px`
      state = 'sent'
      scene.style.height = `${m.top + up + m.eh + 34 + ty.offsetHeight + 40}px`
      move(ty, { opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }, 620)
      $('.ev-done').focus({ preventScroll: true })
    }

    const onKey = (e: KeyboardEvent) => {
      if (el.hidden) return
      if (e.key === 'Escape') hide()
      if (e.key !== 'Tab') return
      const fs = [...el.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([tabindex="-1"]),select,textarea')].filter((x) => x.offsetParent && !x.closest('[inert]'))
      const i = fs.indexOf(document.activeElement as HTMLElement)
      if (e.shiftKey ? i <= 0 : i === fs.length - 1) {
        e.preventDefault()
        fs[e.shiftKey ? fs.length - 1 : 0]?.focus()
      }
    }
    // the letter grows with its message and its complaints; the envelope keeps its place under it
    const again = () => state === 'open' && measure()
    const ro = new ResizeObserver(again)
    ro.observe(letter)
    // someone is reaching for an enquiry link: fetch the lining now, so it is there when the flap turns
    const near = (e: Event) => (e.target as Element | null)?.closest?.('a[href="#enquire"]') && setLined(true)

    addEventListener('cs:open-enquire', show)
    addEventListener('cs:close-enquire', hide)
    addEventListener('keydown', onKey)
    addEventListener('resize', again)
    for (const k of ['pointerover', 'touchstart', 'focusin']) addEventListener(k, near, { passive: true })
    return () => {
      ro.disconnect()
      removeEventListener('cs:open-enquire', show)
      removeEventListener('cs:close-enquire', hide)
      removeEventListener('keydown', onKey)
      removeEventListener('resize', again)
      for (const k of ['pointerover', 'touchstart', 'focusin']) removeEventListener(k, near)
    }
  }, [])

  const close = () => dispatchEvent(new CustomEvent('cs:close-enquire'))
  const load = lined ? 'eager' : 'lazy'
  return (
    <div className={`ev${lined ? ' lined' : ''}`} id="emod" ref={root} hidden role="dialog" aria-modal="true" aria-labelledby="emod-t" data-lenis-prevent="">
      <button type="button" className="ev-x" onClick={close} data-roll="">
        <span className="lt">{t('Close')}</span>
      </button>
      <div className="ev-scene">
        <div className="ev-env">
          <EnvelopeParts home={home} load={load} who={who.name}>
            <div className="ev-let">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ev-own" src={sealOf(home)} alt="" loading={load} />
              <h2 id="emod-t">
                <Italic text={home ? t('About *No. {code}.*', { code: home }) : t('Talk to *us.*')} />
              </h2>
              <p className="soft">{replyTime}</p>
              <Enquire email={email} replyTime={replyTime} modal onHome={onHome} onPosted={(p) => post.current(p)} />
              <LineDoor className="ev-foot" />
            </div>
          </EnvelopeParts>
        </div>
        <div className="ev-ty" role="status" hidden>
          <h3 id="emod-ty">{who.first ? t('Thank you, {name}. We have your message.', { name: who.first }) : t('Thank you. We have your message.')}</h3>
          <ol className="ty-next">
            <li>{replyTime}</li>
            <li>{t('We send you the plans and the payment terms.')}</li>
            <li>{t('We arrange a viewing on site, at our office or by video call.')}</li>
          </ol>
          <button type="button" className="lnk ev-done" aria-describedby="emod-ty" onClick={close}>
            <span className="lt">{t('Back to the page')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
