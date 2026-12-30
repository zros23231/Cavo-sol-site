'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'

import { t } from '@/lib/i18n'
import { onBack } from '@/lib/onBack'
import { opener, returnTo } from '@/lib/opener'
import { Italic } from '@/lib/text'

import { copyText } from './Details'
import { BOTH, IN, move, postmark, sealOf, still, wait } from './EnvelopeParts'
import { Door, Icon } from './icons'
import { Wordmark } from './marks'
import { NAME_LENGTH, nameOnly } from './NamePlate'

type Home = {
  code: string
  /** the home's page at its live address: the card carries a link to it */
  url: string
  title: string
  /** the lines under the name: floor and number, project, place */
  address: string[]
}

const lenis = () => (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis

/** "Send this home to someone": the home as a postcard, the same one that is printed. Its picture comes up, the card turns
 *  over, and its back is written like any postcard: a few words on the left, an address on the right. The address is the
 *  home's own, and only the name is missing.
 *  Nothing is sent from here and nothing is kept. WhatsApp, the mail program or the phone's own share sheet takes the words
 *  from the card, and the name travels at the end of the link: it lands on the plate beside that front door (NamePlate.tsx). */
export function SendHome(home: Home) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [words, setWords] = useState(() => t('What do you think of this one?'))
  return (
    <>
      <button type="button" className="sharebtn" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Icon name="share" />
        {t('Send this home to someone')}
      </button>
      {open ? createPortal(<Postcard {...home} name={name} words={words} onName={setName} onWords={setWords} onGone={() => setOpen(false)} />, document.body) : null}
    </>
  )
}

/** What whoever gets the card will see: the front door opens, and the name is written on its plate (NamePlate.tsx). */
const replay = (name: string) => dispatchEvent(new CustomEvent('cs:guest', { detail: name }))

function Postcard({ code, url, title, address, name, words, onName, onWords, onGone }: Home & { name: string; words: string; onName: (v: string) => void; onWords: (v: string) => void; onGone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const place = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const mark = useRef<HTMLImageElement>(null)
  const who = useRef<HTMLInputElement>(null)
  const send = useRef<HTMLButtonElement & HTMLAnchorElement>(null)
  // a card on the move is left alone until it lies still
  const moving = useRef(true)
  const leaving = useRef(false)
  const stamped = useRef(false)
  const [picture, setPicture] = useState(!still())
  const [posted, setPosted] = useState<'' | 'sent' | 'copied' | 'blocked'>('')
  // a phone has a share sheet of its own; where the page may not open it, WhatsApp takes its place
  const [phone, setPhone] = useState(() => matchMedia('(pointer:coarse)').matches && !!navigator.canShare?.({ title, url }))

  const to = name.trim()
  const link = to ? `${url}#to=${encodeURIComponent(to)}` : url
  const letter = encodeURIComponent([words.trim(), link].filter(Boolean).join('\n\n'))

  // The picture stands upright. Where the back lies on its side (a wide window) the card makes a quarter turn as it goes over
  const pose = (up: boolean, y = 0, lean = 0) => {
    const quarter = parseFloat(getComputedStyle(card.current!).getPropertyValue('--quarter')) || 0
    return { transform: `translateY(${y}px) rotateZ(${(up ? quarter : 0) + lean}deg) rotateY(${up ? 180 : 0}deg)` }
  }
  /** How far the card moves to stand in the middle of the window. */
  const middle = () => {
    const r = place.current!.getBoundingClientRect()
    return innerHeight / 2 - r.top - r.height / 2
  }
  const turn = async (up: boolean) => {
    const c = card.current!
    moving.current = true
    if (up) setPicture(true)
    await move(c, { transform: c.style.transform }, pose(up, up ? middle() : 0), 1050, BOTH)
    if (leaving.current || !card.current) return
    if (!up) setPicture(false)
    moving.current = false
  }
  const over = () => void (moving.current || turn(!picture))

  const close = async (then?: () => void) => {
    if (leaving.current) return
    leaving.current = moving.current = true
    const el = root.current!
    const c = card.current!
    if (!still()) {
      c.getAnimations().forEach((a) => a.finish())
      move(c, { transform: c.style.transform }, { transform: `translateY(${innerHeight}px) ${c.style.transform.replace(/^translateY\([^)]*\)/, '')} rotateZ(5deg)` }, 460, IN)
      await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 460, easing: IN, fill: 'forwards' }).finished.catch(() => 0)
    }
    then?.()
    onGone()
  }
  /** Our ring comes down on the stamp. It names the town it was posted in, not that it was sent: that only the sender knows. */
  const post = (how: 'sent' | 'copied' = 'sent') => {
    setPosted(how)
    if (stamped.current) return
    stamped.current = true
    void postmark(card.current!, mark.current!)
  }
  const copy = async (button: HTMLElement) => {
    const done = await copyText(link)
    // the older way of copying leaves the keyboard outside the card
    if (!root.current?.contains(document.activeElement)) button.focus({ preventScroll: true })
    if (done) post('copied')
    else setPosted('blocked')
  }

  useEffect(() => {
    const el = root.current!
    const c = card.current!
    const from = opener()
    let here = true
    lenis()?.stop()
    document.documentElement.classList.add('locked')
    el.querySelector<HTMLElement>('.pc-x')!.focus({ preventScroll: true })
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: still() ? 0 : 300 })
    const arrive = async () => {
      if (still()) {
        Object.assign(c.style, pose(false))
        moving.current = false
        return
      }
      const below = pose(true, middle() + innerHeight, -9)
      Object.assign(c.style, below)
      // the picture comes with the card; a slow line does not hold the card up for long
      await Promise.race([el.querySelector<HTMLImageElement>('.pc-front img')!.decode().catch(() => 0), wait(1200)])
      if (!here || leaving.current) return
      await move(c, below, pose(true, middle()), 720)
      await wait(560)
      if (here && !leaving.current) await turn(false)
    }
    void arrive()
    const offBack = onBack(() => void close())
    return () => {
      here = false
      offBack()
      lenis()?.start()
      document.documentElement.classList.remove('locked')
      returnTo(from)
    }
    // the card arrives once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // the back can be written on as soon as it lies still. A phone would push its keyboard up over the card, so there it waits for a tap
  useEffect(() => {
    if (!picture && matchMedia('(hover:hover)').matches) who.current?.focus({ preventScroll: true })
  }, [picture])

  // in a small window the line that says where the link goes comes up under the edge
  useEffect(() => {
    if (posted) root.current!.scrollTo({ top: root.current!.scrollHeight, behavior: still() ? 'instant' : 'smooth' })
  }, [posted])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') void close()
    if (e.key !== 'Tab') return
    const all = [...root.current!.querySelectorAll<HTMLElement>('a[href],button,input,textarea')].filter((x) => x.offsetParent && !x.closest('[inert]'))
    const i = all.indexOf(document.activeElement as HTMLElement)
    if (e.shiftKey ? i <= 0 : i === all.length - 1) {
      e.preventDefault()
      all[e.shiftKey ? all.length - 1 : 0]?.focus()
    }
  }
  const share = () =>
    navigator.share({ title, text: words.trim(), url: link }).then(
      () => post(),
      // whoever closes the share sheet has changed their mind: the card stays as it is
      (e: DOMException) => e.name === 'AbortError' || setPhone(false),
    )

  return (
    <div className={`pc${picture ? ' pc--up' : ''}`} ref={root} role="dialog" aria-modal="true" aria-labelledby="pc-t" data-lenis-prevent="" onKeyDown={onKeyDown}>
      <div className="pc-top">
        <button type="button" className="pc-x" data-roll="" onClick={over}>
          <span className="lt">{t('Turn it over')}</span>
        </button>
        <button type="button" className="pc-x" data-roll="" onClick={() => void close()}>
          <span className="lt">{t('Close')}</span>
        </button>
      </div>
      <div className="pc-place" ref={place}>
        <div className="pc-card" ref={card}>
          <div className="pc-back" inert={picture}>
            <Wordmark className="pc-logo" label={null} />
            <textarea className="pc-words" value={words} onChange={(e) => onWords(e.target.value)} maxLength={180} dir="auto" aria-label={t('Your words')} />
            <span className="pc-rule" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="pc-ps" src={sealOf(code)} alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="pc-pm" ref={mark} src="/media/envelope/nicosia.webp" alt="" />
            <div className="pc-to">
              <input
                ref={who}
                value={name}
                onChange={(e) => onName(nameOnly(e.target.value))}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return
                  e.preventDefault()
                  send.current?.focus()
                }}
                maxLength={NAME_LENGTH}
                dir="auto"
                autoComplete="off"
                autoCapitalize="words"
                spellCheck={false}
                enterKeyHint="done"
                placeholder={t('Who is it for?')}
                aria-label={t('The name of the person it is for')}
              />
              {address.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </div>
            <span className="pc-web" aria-hidden="true">
              cavosol.com.cy
            </span>
          </div>
          <div className="pc-front" onClick={over}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/media/postcards/${code}.webp`} width={1050} height={1480} alt="" />
          </div>
        </div>
      </div>
      <div className="pc-foot" inert={picture}>
        <h2 id="pc-t">
          <Italic text={to.length > 1 ? t('A card for *{name}*', { name: to }) : t('Send this home *to a friend.*')} />
        </h2>
        <div className="pc-acts">
          {phone ? (
            <button type="button" className="ab ab--ink" ref={send as RefObject<HTMLButtonElement>} onClick={share}>
              <span className="ab-fill" aria-hidden="true" />
              <span className="ab-t">{t('Send it')}</span>
              <Door name="share" />
            </button>
          ) : (
            <a className="ab ab--ink" ref={send as RefObject<HTMLAnchorElement>} href={`https://wa.me/?text=${letter}`} target="_blank" rel="noopener noreferrer" onClick={() => post()}>
              <span className="ab-fill" aria-hidden="true" />
              <span className="ab-t">{t('Send it on WhatsApp')}</span>
              <Door name="chat" />
            </a>
          )}
          <a className="lnk" href={`mailto:?subject=${encodeURIComponent(title)}&body=${letter.replaceAll('%0A', '%0D%0A')}`} onClick={() => post()}>
            <span className="lt">{t('Email it')}</span>
          </a>
          <button type="button" className="lnk" onClick={(e) => void copy(e.currentTarget)}>
            <span className="lt">{t('Copy the link')}</span>
          </button>
        </div>
        <div className="pc-sent" role="status">
          {posted === 'blocked' ? (
            <p>
              {t('Your browser blocked the copy. Select the text and copy it by hand.')} <span className="pc-link">{link}</span>
            </p>
          ) : posted ? (
            <>
              <p>
                {posted === 'copied' ? `${t('Copied')}. ` : ''}
                {to ? t('The link opens this page, with {name} written beside the front door.', { name: to }) : t('The link opens this page.')}
              </p>
              {to ? (
                <button type="button" className="lnk" onClick={() => void close(() => replay(to))}>
                  <span className="lt">{t('See what they will see')}</span>
                </button>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
