'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

import { announcedProjects, settings } from '@/lib/content'
import { HOME_THINGS } from '@/lib/homeThings'
import { t, u } from '@/lib/i18n'
import { returnTo } from '@/lib/opener'

import { EnvelopeBeside } from './EnvelopeBeside'
import { NOBODY, still, type Posted } from './EnvelopeParts'
import { Ar, Door, Icon } from './icons'

type Key = 'name' | 'email' | 'phone'
type Errs = Partial<Record<Key | 'consent' | 'send', string>>
type Prefill = { project?: string; residence?: string; msg?: string; via?: string }
type State = 'idle' | 'sending' | 'sent'

const VIAS = ['WhatsApp', 'Phone', 'Telegram', 'Email'] as const
// the hint under the number for each way of replying; all but Email need one
const HOW: Record<string, string> = {
  WhatsApp: t('With country code, so we can reply on WhatsApp.'),
  Phone: t('With country code, so we can reply by phone.'),
  Telegram: t('With country code, so we can reply on Telegram.'),
}
// kept short: each of these has to fit on one line under a half-width field
const NEED: Record<string, string> = {
  WhatsApp: t('Add a number for WhatsApp, or choose Email.'),
  Phone: t('Add a number we can call, or choose Email.'),
  Telegram: t('Add a number for Telegram, or choose Email.'),
}
const digits = (v: string) => v.replace(/\D/g, '').length
const rules = {
  name: (v: string) => (v.trim() ? '' : t('Add your name so we know who to reply to.')),
  email: (v: string) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? '' : t('Add an email like name@example.com.')),
  phone: (v: string, via: string) =>
    !HOW[via] || digits(v) >= 7
      ? ''
      : v.trim()
        ? t('That number looks too short.')
        : NEED[via],
}
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const

// What has been typed is kept in this tab until it is sent, so closing the pop-up, changing page
// or reloading never loses it. It stays in the browser; the two forms (section and pop-up) share it.
const DRAFT = 'cs-draft'
const KEPT = ['name', 'email', 'phone', 'message', 'via'] as const
const readDraft = (): Partial<Record<(typeof KEPT)[number], string>> => {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT) || '{}') || {}
  } catch {
    return {}
  }
}

/** A short sideways shake for a field that still needs something. */
const nudge = (el?: Element | null) => {
  if (!el || !el.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  el.animate({ transform: ['translateX(0)', 'translateX(-6px)', 'translateX(5px)', 'translateX(-3px)', 'translateX(0)'] }, { duration: 380, easing: 'ease-out' })
}
/** A message box grows with what is written in it. */
// one-tap sentences for the message
const QUICK = settings.quick ?? []
/** The first name as typed, for the thank-you ("Thank you, Maria."); nothing if it does not look like a name. */
const first = (name: string) => {
  const w = name.trim().split(/\s+/)[0] ?? ''
  return /^[\p{L}][\p{L}'’-]{1,23}$/u.test(w) ? w[0].toUpperCase() + w.slice(1) : ''
}

const grow = (t?: HTMLTextAreaElement | null) => {
  if (!t) return
  t.style.height = 'auto'
  if (t.value) t.style.height = `${t.scrollHeight + 2}px`
  else t.style.height = ''
}

/** One field with a label that sits in the line and lifts when you type. */
function Field({ label, children, err, hint, ok, id }: { label: ReactNode; children: ReactNode; err?: string; hint?: string; ok?: boolean; id?: string }) {
  return (
    <label className="fl">
      {children}
      <span className="fl-t">{label}</span>
      {ok && !err ? (
        <svg className="fl-ok" viewBox="0 0 16 16" aria-hidden="true">
          <path pathLength="1" d="M3 8.6l3.2 3.2L13 4.8" />
        </svg>
      ) : null}
      <span className={`err${!err && hint ? ' hint' : ''}`} id={id}>
        {err || hint}
      </span>
    </label>
  )
}
const Optional = () => <i className="fl-o">{t('optional')}</i>

/** The enquiry form. `modal` is the copy on the letter (Envelope.tsx): it receives prefilled details. The other copy stands
 *  at the foot of every page, on a home's own page already about that home (`home`). Both say which home they are about
 *  (`onHome`) and how far they are (`onState`), and wait for `onPosted` before they are cleared. */
export function Enquire({
  email,
  replyTime,
  modal = false,
  home = '',
  onHome,
  onState,
  onPosted,
}: {
  email: string
  replyTime: string
  modal?: boolean
  home?: string
  onHome?: (code: string) => void
  onState?: (state: State) => void
  onPosted?: (who: Posted) => void | Promise<void>
}) {
  const p = modal ? 'm-' : ''
  const form = useRef<HTMLFormElement>(null)
  const [errs, setErrs] = useState<Errs>({})
  const [ok, setOk] = useState<Partial<Record<Key, boolean>>>({})
  const [state, setState] = useState<State>('idle')
  const [interest, setInterest] = useState(announcedProjects[0]?.name ?? 'Future projects')
  const [residence, setResidence] = useState(home)
  const [via, setVia] = useState<string>(VIAS[0])
  // who to thank, and which quick requests are in the message
  const [who, setWho] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  // when a link last chose the way to reply, so the kept draft does not undo it
  const chose = useRef(0)
  const said = useRef('')

  useEffect(() => onHome?.(residence), [onHome, residence])
  useEffect(() => onState?.(state), [onState, state])
  // on a phone the note stands under the button, which may itself be the last thing in the window
  const failed = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!errs.send) return
    failed.current?.scrollIntoView({ block: 'nearest', behavior: still() ? 'instant' : 'smooth' })
    // Safari takes the focus off a button that is clicked: Send gets it back, so trying again is one key away
    const on = document.activeElement
    if (!on || on === document.body) returnTo(form.current?.querySelector<HTMLElement>('[type=submit]') ?? null)
  }, [errs.send])
  // sent: the form folds up with the button that had the focus, so the thank-you takes it and is read out
  const thanks = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (state === 'sent') thanks.current?.focus({ preventScroll: true })
  }, [state])

  const field = (k: string) => form.current?.elements.namedItem(k) as (HTMLInputElement & HTMLTextAreaElement) | null
  const sync = () => {
    const v = field('message')?.value ?? ''
    setPicked(QUICK.filter((q) => v.includes(q.text)).map((q) => q.text))
  }

  useEffect(() => {
    if (!modal) return
    const onPrefill = (e: Event) => {
      const d = (e as CustomEvent<Prefill>).detail ?? {}
      const f = form.current
      if (!f) return
      setState('idle')
      if (d.project) setInterest(d.project)
      setResidence(d.residence ?? '')
      const m = f.elements.namedItem('message') as HTMLTextAreaElement
      if (d.msg !== undefined) {
        m.value = d.msg
        grow(m)
        sync()
      }
      if (d.via && (VIAS as readonly string[]).includes(d.via)) {
        chose.current = performance.now()
        setVia(d.via)
      }
    }
    addEventListener('cs:prefill', onPrefill)
    return () => removeEventListener('cs:prefill', onPrefill)
  }, [modal])

  // bring back what was typed: on arrival, when the pop-up opens, and in the section's form when the pop-up closes
  useEffect(() => {
    const load = () => {
      const d = readDraft()
      const next: Partial<Record<Key, boolean>> = {}
      for (const k of ['name', 'email', 'phone'] as const) {
        const el = field(k)
        if (!el) continue
        if (typeof d[k] === 'string') el.value = d[k]
        if (el.value) next[k] = k === 'phone' ? digits(el.value) >= 7 : !rules[k](el.value)
      }
      setOk(next)
      const m = field('message')
      if (m && typeof d.message === 'string' && (!modal || !m.value)) m.value = d.message
      grow(m)
      sync()
      if (d.via && (VIAS as readonly string[]).includes(d.via) && performance.now() - chose.current > 800) setVia(d.via)
    }
    // sent from the other form: this one starts clean too
    const clear = (e: Event) => {
      if ((e as CustomEvent<boolean>).detail === modal) return
      form.current?.reset()
      grow(field('message'))
      setPicked([])
      setOk({})
      setErrs({})
      setVia(VIAS[0])
    }
    // written on a plate beside a door, or in the other form
    const named = (e: Event) => {
      const el = field('name')
      if (!el || (e as CustomEvent<Element>).detail === el) return
      el.value = said.current = readDraft().name ?? ''
      setErrs((x) => ({ ...x, name: '' }))
      setOk((o) => ({ ...o, name: !rules.name(el.value) }))
    }
    load()
    const ev = modal ? 'cs:open-enquire' : 'cs:close-enquire'
    addEventListener(ev, load)
    addEventListener('cs:sent', clear)
    addEventListener('cs:name', named)
    return () => {
      removeEventListener(ev, load)
      removeEventListener('cs:sent', clear)
      removeEventListener('cs:name', named)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal])

  const keep = () =>
    queueMicrotask(() => {
      const f = form.current
      if (!f) return
      const all = Object.fromEntries(new FormData(f)) as Record<string, string>
      const d = Object.fromEntries(KEPT.map((k) => [k, all[k] ?? '']))
      try {
        if (d.name || d.email || d.phone || d.message) sessionStorage.setItem(DRAFT, JSON.stringify(d))
        else sessionStorage.removeItem(DRAFT)
      } catch {}
      // the plates of the page and the letter in the envelope show the name as it is typed
      if (d.name === said.current) return
      said.current = d.name
      dispatchEvent(new CustomEvent('cs:name', { detail: field('name') }))
    })

  const test = (k: Key, v: string) => (k === 'phone' ? rules.phone(v, via) : rules[k](v))
  const check = (k: Key, v: string) => {
    const m = test(k, v)
    setErrs((e) => ({ ...e, [k]: m }))
    setOk((o) => ({ ...o, [k]: !m && !!v.trim() }))
    return !m
  }
  // typing clears the complaint at once; the tick leaves the moment the field stops reading right
  const typed = (k: Key, v: string) => {
    if (errs[k]) setErrs((x) => ({ ...x, [k]: '' }))
    if (ok[k] && (k === 'phone' ? digits(v) < 7 : !!rules[k](v))) setOk((o) => ({ ...o, [k]: false }))
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state === 'sending') return
    const f = e.currentTarget
    const data = Object.fromEntries(new FormData(f)) as Record<string, string>
    const bad: Errs = {
      name: rules.name(data.name ?? ''),
      email: rules.email(data.email ?? ''),
      phone: rules.phone(data.phone ?? '', data.via ?? via),
      consent: data.consent ? '' : t('Tick the box so we can contact you about your enquiry.'),
    }
    const wrong = (['name', 'email', 'phone', 'consent'] as const).filter((k) => bad[k])
    if (wrong.length) {
      // everything that still needs attention is named at once, and the first of them takes the cursor
      setErrs(bad)
      setOk((o) => ({ ...o, ...Object.fromEntries(wrong.map((k) => [k, false])) }))
      wrong.forEach((k) => nudge(field(k)?.closest('label')))
      field(wrong[0])?.focus()
      return
    }
    if (data.website) return // bots fill the hidden field
    setState('sending')
    setErrs({})
    const q = new URLSearchParams(location.search)
    const utm = Object.fromEntries(UTM.map((k) => [k, q.get(k) ?? '']))
    try {
      const res = await fetch('/api/enquire/', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...data, ...utm, residence, page: location.href, language: document.documentElement.lang }),
      })
      if (!res.ok) throw new Error(String(res.status))
      try {
        sessionStorage.removeItem(DRAFT)
      } catch {}
      const name = String(data.name ?? '').trim()
      setWho(first(name))
      // the envelope takes the letter before the plates of the page are wiped
      const posted = onPosted?.({ name, first: first(name) })
      dispatchEvent(new CustomEvent('cs:sent', { detail: modal }))
      await posted
      setState(modal ? 'idle' : 'sent')
      f.reset()
      grow(field('message'))
      setPicked([])
      setOk({})
      setVia(VIAS[0])
      if (!modal) setResidence(home)
    } catch {
      setState('idle')
      // an email instead, with what was written already in it
      setErrs({ send: `mailto:${email}${data.message ? `?body=${encodeURIComponent(data.message.replace(/\r?\n/g, '\r\n'))}` : ''}` })
    }
  }

  const options = [...announcedProjects.map((x) => x.name), 'Future projects', 'Residency through property']

  return (
    <form ref={form} id={`${p}f`} noValidate onSubmit={submit} onChange={keep} className={state === 'sent' ? 'sent' : ''}>
      <Field label={t('Name')} err={errs.name} ok={ok.name} id={`${p}e-name`}>
        <input
          name="name"
          autoComplete="name"
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="next"
          placeholder=" "
          required
          aria-invalid={errs.name ? true : undefined}
          aria-describedby={`${p}e-name`}
          className={errs.name ? 'bad' : ''}
          onBlur={(e) => e.target.value && check('name', e.target.value)}
          onInput={(e) => {
            const el = e.currentTarget
            el.value = el.value.replace(/[\d!@#$%^&*_+=[\]{};:"\\|,<>/?~`]/g, '')
            typed('name', el.value)
          }}
        />
      </Field>
      <Field label={t('Email')} err={errs.email} ok={ok.email} id={`${p}e-email`}>
        <input
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          placeholder=" "
          required
          aria-invalid={errs.email ? true : undefined}
          aria-describedby={`${p}e-email`}
          className={errs.email ? 'bad' : ''}
          onBlur={(e) => e.target.value && check('email', e.target.value)}
          onInput={(e) => typed('email', e.currentTarget.value)}
        />
      </Field>
      {/* a reply by WhatsApp, phone or Telegram needs a number; by email the number is a courtesy */}
      <Field
        label={HOW[via] ? t('Phone') : <>{t('Phone')}{' '}<Optional /></>}
        err={errs.phone}
        hint={HOW[via]}
        ok={ok.phone}
        id={`${p}e-phone`}
      >
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          enterKeyHint="next"
          placeholder=" "
          aria-required={HOW[via] ? true : undefined}
          aria-invalid={errs.phone ? true : undefined}
          aria-describedby={`${p}e-phone`}
          className={errs.phone ? 'bad' : ''}
          onBlur={(e) => (e.target.value ? check('phone', e.target.value) : setOk((o) => ({ ...o, phone: false })))}
          onInput={(e) => {
            const el = e.currentTarget
            el.value = el.value.replace(/[^\d+\-\s()]/g, '')
            typed('phone', el.value)
          }}
        />
      </Field>
      <label className="fl sel">
        <select name="interest" value={interest} onChange={(e) => setInterest(e.target.value)}>
          {options.map((o) => (
            <option key={o} value={o}>
              {t(o)}
            </option>
          ))}
        </select>
        <span className="fl-t up">{t('Interested in')}</span>
        <span className="err" />
      </label>
      {residence ? (
        <p className="chip-line">{t('Residence')}{' '}<b>{residence}</b>{' '}
          <button type="button" onClick={() => setResidence('')} aria-label={t('Remove residence {residence}', { residence })}>
            <Icon name="close" />
          </button>
        </p>
      ) : null}
      <fieldset>
        <legend>{t('Reply by')}</legend>
        <div className="via">
          {VIAS.map((v) => (
            <label key={v}>
              <input
                type="radio"
                name="via"
                value={v}
                checked={via === v}
                onChange={() => {
                  setVia(v)
                  // the number is only asked for when the reply needs one
                  if (errs.phone) setErrs((x) => ({ ...x, phone: '' }))
                }}
              />
              {t(v)}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="fl f">
        <textarea
          name="message"
          placeholder=" "
          rows={3}
          onInput={(e) => {
            grow(e.currentTarget)
            sync()
          }}
        />
        <span className="fl-t">{t('Message')}{' '}<Optional />
        </span>
      </label>
      {QUICK.length ? (
        <div className="quick f" role="group" aria-label={t('Quick requests to add to your message')}>
          {QUICK.map((q) => {
            const on = picked.includes(q.text)
            return (
              <button
                key={q.label}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  // a tap writes the sentence into the message; a second tap takes it out again
                  const m = field('message')
                  if (!m) return
                  m.value = on ? m.value.replace(q.text, '').replace(/\s{2,}/g, ' ').trim() : `${m.value.trim()} ${q.text}`.trim()
                  grow(m)
                  sync()
                  keep()
                }}
              >
                <i aria-hidden="true" />
                {q.label}
              </button>
            )
          })}
        </div>
      ) : null}
      <label className="hp" aria-hidden="true">{t('Website')}<input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label className={`consent${errs.consent ? ' bad' : ''}`}>
        <input
          type="checkbox"
          name="consent"
          value="yes"
          aria-invalid={errs.consent ? true : undefined}
          aria-describedby={`${p}e-consent`}
          onChange={() => errs.consent && setErrs((x) => ({ ...x, consent: '' }))}
        />
        <span>
          {/* the words between * * are the link */}
          {t('I agree to the *privacy policy* and to being contacted about my enquiry.')
            .split('*')
            .map((w, i) => (i === 1 ? <a key={i} href={u('/privacy/')}>{w}</a> : w))}
        </span>
        <span className="err" id={`${p}e-consent`} role="alert">
          {errs.consent}
        </span>
      </label>
      <div className="send">
        {/* never `disabled`: that would take the focus away, and whoever hears the page would lose their place */}
        <button type="submit" aria-disabled={state === 'sending' ? true : undefined} aria-busy={state === 'sending' ? true : undefined} className="ab ab--ink">
          <span className="ab-fill" aria-hidden="true" />
          <span className="ab-t">{state === 'sending' ? t('Sending…') : t('Send')}</span>
          <Door />
        </button>
        <span className="err" role="alert" ref={failed}>
          {errs.send &&
            t("This didn't go through. Try again, or email us at {email}.")
              .split('{email}')
              .map((w, i) => (i ? [<a key="m" href={errs.send} className="ul">{email}</a>, w] : w))}
        </span>
      </div>
      <div className="thanks" role="status">
        {state === 'sent' && (
          <>
            {/* a small sunrise in the arch: the enquiry has landed */}
            <svg className="ty-mark" viewBox="0 0 64 92" aria-hidden="true">
              <defs>
                <clipPath id={`${p}tyc`}>
                  <path d="M6,64 V32 A26,26 0 0 1 58,32 V64 Z" />
                </clipPath>
              </defs>
              <g clipPath={`url(#${p}tyc)`}>
                <circle className="ty-sun" cx="32" cy="64" r="11" />
              </g>
              <path className="ty-arch" d="M2,90 V32 A30,30 0 0 1 62,32 V90" pathLength="1" />
              <path className="ty-hz" d="M2,64 H62" pathLength="1" />
            </svg>
            <h3 ref={thanks} tabIndex={-1}>{who ? t('Thank you, {name}. We have your message.', { name: who }) : t('Thank you. We have your message.')}</h3>
            <ol className="ty-next">
              <li>{replyTime}</li>
              <li>{t('We send you the plans and the payment terms.')}</li>
              <li>{t('We arrange a viewing on site, at our office or by video call.')}</li>
            </ol>
            <button
              type="button"
              className="lnk"
              onClick={() => {
                setState('idle')
                requestAnimationFrame(() => field('name')?.focus())
              }}
            >
              <span className="lt">{t('Send another message')}</span> <Ar />
            </button>
          </>
        )}
      </div>
    </form>
  )
}

/** The section at the foot of every page: the form, and beside it the envelope it goes into. */
export function EnquireSection({ email, replyTime }: { email: string; replyTime: string }) {
  const root = useRef<HTMLDivElement>(null)
  // on a home's own page the letter is about that home, and its stamp closes the envelope
  const code = usePathname()?.match(/\/residences\/[^/]*?(\d{3})(?:\/|$)/)?.[1] ?? ''
  const [home, setHome] = useState(HOME_THINGS[code] ? code : '')
  const [state, setState] = useState<State>('idle')
  const [writing, setWriting] = useState(false)
  const [who, setWho] = useState(NOBODY)
  const onHome = useCallback((c: string) => setHome(HOME_THINGS[c] ? c : ''), [])
  // a letter begun on another page lies open
  const onSeen = useCallback(() => setWriting((w) => w || Object.values(readDraft()).some((v) => v && !(VIAS as readonly string[]).includes(v))), [])

  // the form folds up when it is sent: bring the envelope and the thank-you back into view
  useEffect(() => {
    const el = root.current?.querySelector('.eb')
    if (state !== 'sent' || !el) return
    const r = el.getBoundingClientRect()
    if (r.top >= 0 && r.bottom <= innerHeight) return
    const lenis = (window as unknown as { __lenis?: { scrollTo(t: Element, o: object): void } }).__lenis
    if (lenis) lenis.scrollTo(el, { offset: -90 })
    else scrollTo({ top: scrollY + r.top - 90, behavior: still() ? 'instant' : 'smooth' })
  }, [state])

  return (
    <section className="sec g" id="enquire" data-bg="light" aria-labelledby="enq-h">
      <div className="enq-in">
        <div className="enq" ref={root} onFocus={(e) => e.target.matches('input,select,textarea') && setWriting(true)}>
          <div className="enq-l">
            <h2 id="enq-h">{t('Talk to us.')}</h2>
            <p className="soft" style={{ marginTop: 20 }}>{t('A question is enough. You don’t have to be ready to buy. {replyTime}', { replyTime })}</p>
            <p className="cap">{t('Or email')}{' '}
              <a href={`mailto:${email}`} className="ul">
                {email}
              </a>
              .
            </p>
            <EnvelopeBeside
              stage={state === 'sent' ? 'sent' : writing ? 'open' : 'shut'}
              home={home}
              who={who.name}
              onSeen={onSeen}
              onTouch={() => root.current?.querySelector<HTMLInputElement>('input[name=name]')?.focus()}
            />
          </div>
          {/* another page, perhaps another home: a new form, with what was typed still in it */}
          <Enquire key={code} email={email} replyTime={replyTime} home={HOME_THINGS[code] ? code : ''} onHome={onHome} onState={setState} onPosted={setWho} />
        </div>
      </div>
    </section>
  )
}
