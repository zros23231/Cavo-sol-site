'use client'

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'

import { t } from '@/lib/i18n'

import { toast } from './Details'
import { still, wait } from './EnvelopeParts'

// the same draft the enquiry form keeps (Enquire.tsx): it lives in this tab only, until the letter is sent
const DRAFT = 'cs-draft'
const read = (): Record<string, string> => {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT) || '{}') || {}
  } catch {
    return {}
  }
}

/** The name a visitor has written on a plate, kept in step with every plate on the page and with the letter. */
function useWritten(me?: RefObject<HTMLInputElement | null>) {
  const [name, setName] = useState('')
  useEffect(() => {
    const load = () => setName(read().name?.slice(0, 40) ?? '')
    const heard = (e: Event) => (!me || (e as CustomEvent<Element>).detail !== me.current) && load()
    load()
    addEventListener('cs:name', heard)
    addEventListener('cs:close-enquire', load)
    addEventListener('cs:sent', load)
    return () => {
      removeEventListener('cs:name', heard)
      removeEventListener('cs:close-enquire', load)
      removeEventListener('cs:sent', load)
    }
  }, [me])
  return [name, setName] as const
}
export const useName = () => useWritten()[0]

/** What is left once everything that cannot stand in a name is gone. A name can come in with a link, and a link can be
 *  written by anyone. */
export const nameOnly = (v: string) => v.replace(/[^\p{L}\p{M} '’-]/gu, '').replace(/ {2,}/g, ' ').slice(0, NAME_LENGTH)
export const NAME_LENGTH = 24

/** Brings a front door into the window if its plate stands too low to be read. On a phone the door comes after the number,
 *  and the booking bar covers the lowest part of the screen. Nobody sees the page move: it still lies behind the opening,
 *  or behind the postcard that is being closed. */
function bring(plate: HTMLElement) {
  const at = plate.getBoundingClientRect()
  if (at.top > innerHeight * 0.1 && at.bottom < innerHeight * 0.7) return
  // the door stands right under the menu, or where the page begins if it shows from there as well
  const y = scrollY + (plate.closest('.rz-front')?.querySelector('.dr') ?? plate).getBoundingClientRect().top - 70
  const top = y < innerHeight * 0.15 ? 0 : y
  const lenis = (window as unknown as { __lenis?: { scrollTo(y: number, o: object): void } }).__lenis
  if (lenis) lenis.scrollTo(top, { immediate: true, force: true })
  else scrollTo({ top, behavior: 'instant' })
}

/** The name a postcard was written to (Postcard.tsx). It comes at the end of the link and is taken out of the address bar.
 *  The front door opens, and the name is written on its plate. It is only shown there: our letter starts without it,
 *  because whoever wrote the card may have called this visitor Mum. */
function useGiven(me: RefObject<HTMLInputElement | null>, guest: boolean) {
  const [given, setGiven] = useState('')
  useEffect(() => {
    if (!guest) return
    let turn = 0
    const put = async (name: string, again: boolean) => {
      const mine = ++turn
      setGiven('')
      // a page opens behind the seal, and its front door waits there until the seal is gone (postcard.css)
      if (document.getElementById('loader')) await new Promise((lifts) => document.addEventListener('cs:page', lifts, { once: true }))
      const plate = me.current
      if (mine !== turn || !plate) return
      bring(plate)
      // the door's own movements (doors.css): the knocker, the leaves, and the thing that comes out last
      const moves = (plate.closest('.dr-go')?.getAnimations({ subtree: true }) ?? []).filter((a) => /^(knock|dr-|dw-)/.test((a as CSSAnimation).animationName))
      if (again) for (const a of moves) a.currentTime = 0
      await Promise.all(moves.map((a) => a.finished.catch(() => 0)))
      if (mine !== turn) return
      toast({ text: t('A friend sent you this home.'), icon: 'heart', key: 'guest' })
      const letters = [...name]
      for (let i = still() ? letters.length : 1; i <= letters.length && mine === turn; i++) {
        setGiven(letters.slice(0, i).join(''))
        await wait(110)
      }
    }
    // whoever writes the card can see the same from here
    const heard = (e: Event) => void put((e as CustomEvent<string>).detail, true)
    const to = new URLSearchParams(location.hash.slice(1)).get('to')
    if (to !== null) {
      history.replaceState(history.state, '', location.pathname + location.search)
      const name = nameOnly(to).trim()
      if (name) void put(name, false)
    }
    addEventListener('cs:guest', heard)
    return () => {
      turn++
      removeEventListener('cs:guest', heard)
    }
  }, [me, guest])
  return [given, setGiven] as const
}

/** The plate beside a front door. It is empty, like the home, and a visitor can write a name on it. The name shows on
 *  every plate of the page, is still there on the next page and is already filled in when the letter opens. On the page of
 *  a home it also takes the name of a `guest`, who comes with a postcard. */
export function NamePlate({ className = '', guest = false }: { className?: string; guest?: boolean }) {
  const me = useRef<HTMLInputElement>(null)
  const [written, setName] = useWritten(me)
  const [given, setGiven] = useGiven(me, guest)
  const name = given || written

  const write = (v: string) => {
    const clean = v.replace(/[\d!@#$%^&*_+=[\]{};:"\\|,<>/?~`]/g, '')
    setName(clean)
    setGiven('')
    try {
      const d = { ...read(), name: clean }
      if (Object.values(d).some(Boolean)) sessionStorage.setItem(DRAFT, JSON.stringify(d))
      else sessionStorage.removeItem(DRAFT)
    } catch {}
    dispatchEvent(new CustomEvent('cs:name', { detail: me.current }))
  }

  return (
    <span className={`np ${name ? 'on' : ''} ${className}`} style={{ '--n': Math.max((name || t('Your name')).length, 9) } as CSSProperties}>
      <input
        ref={me}
        value={name}
        onChange={(e) => write(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        maxLength={40}
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        enterKeyHint="done"
        placeholder={t('Your name')}
        aria-label={t('Write your name on the plate beside the door')}
      />
    </span>
  )
}
