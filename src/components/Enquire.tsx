'use client'

import gsap from 'gsap'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

import { announcedProjects } from '@/lib/content'
import { Ar, Door, Icon } from './icons'

type Errs = Partial<Record<'name' | 'email' | 'consent' | 'send', string>>
type Prefill = { project?: string; residence?: string; msg?: string; via?: string }

const rules = {
  name: (v: string) => (v.trim() ? '' : 'Add your name so we know who to reply to.'),
  email: (v: string) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? '' : 'Add an email like name@example.com.'),
}
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const

/** One field with a label that sits in the line and lifts when you type. */
function Field({ label, children, err, id }: { label: string; children: ReactNode; err?: string; id?: string }) {
  return (
    <label className="fl">
      {children}
      <span className="fl-t">{label}</span>
      <span className="err" id={id}>
        {err}
      </span>
    </label>
  )
}

/** The enquiry form. `modal` is the copy inside the pop-up; it also receives prefilled details. */
export function Enquire({ email, replyTime, modal = false, onSent }: { email: string; replyTime: string; modal?: boolean; onSent?: () => void }) {
  const p = modal ? 'm-' : ''
  const form = useRef<HTMLFormElement>(null)
  const [errs, setErrs] = useState<Errs>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [interest, setInterest] = useState(announcedProjects[0]?.name ?? 'Future projects')
  const [residence, setResidence] = useState('')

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
      if (d.msg !== undefined) m.value = d.msg
      if (d.via) {
        const r = f.querySelector<HTMLInputElement>(`input[name=via][value="${d.via}"]`)
        if (r) r.checked = true
      }
    }
    addEventListener('cs:prefill', onPrefill)
    return () => removeEventListener('cs:prefill', onPrefill)
  }, [modal])

  const check = (k: 'name' | 'email', v: string) => {
    const m = rules[k](v)
    setErrs((e) => ({ ...e, [k]: m }))
    return !m
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = e.currentTarget
    const data = Object.fromEntries(new FormData(f)) as Record<string, string>
    const a = check('name', data.name ?? '')
    const b = check('email', data.email ?? '')
    if (!a || !b) {
      f.querySelector<HTMLInputElement>('[aria-invalid=true]')?.focus()
      return
    }
    if (!data.consent) {
      setErrs((x) => ({ ...x, consent: 'Tick the box so we can contact you about your enquiry.' }))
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
      setState('sent')
      f.reset()
      setResidence('')
      onSent?.()
    } catch {
      setState('idle')
      setErrs({ send: `This didn't go through. Try again, or email us at ${email}.` })
    }
  }

  const options = [...announcedProjects.map((x) => x.name), 'Future projects', 'Residency through property']

  return (
    <form ref={form} id={`${p}f`} noValidate onSubmit={submit} className={state === 'sent' ? 'sent' : ''}>
      <Field label="Name" err={errs.name} id={`${p}e-name`}>
        <input
          name="name"
          autoComplete="name"
          placeholder=" "
          required
          aria-invalid={errs.name ? true : undefined}
          aria-describedby={`${p}e-name`}
          className={errs.name ? 'bad' : ''}
          onBlur={(e) => e.target.value && check('name', e.target.value)}
          onInput={(e) => {
            const t = e.currentTarget
            t.value = t.value.replace(/[\d!@#$%^&*_+=[\]{};:"\\|,<>/?~`]/g, '')
            if (errs.name) setErrs((x) => ({ ...x, name: '' }))
          }}
        />
      </Field>
      <Field label="Email" err={errs.email} id={`${p}e-email`}>
        <input
          name="email"
          type="email"
          autoComplete="email"
          placeholder=" "
          required
          aria-invalid={errs.email ? true : undefined}
          aria-describedby={`${p}e-email`}
          className={errs.email ? 'bad' : ''}
          onBlur={(e) => e.target.value && check('email', e.target.value)}
          onInput={() => errs.email && setErrs((x) => ({ ...x, email: '' }))}
        />
      </Field>
      <Field label="Phone">
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder=" "
          onInput={(e) => {
            const t = e.currentTarget
            t.value = t.value.replace(/[^\d+\-\s()]/g, '')
          }}
        />
      </Field>
      <label className="fl sel">
        <select name="interest" value={interest} onChange={(e) => setInterest(e.target.value)}>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <span className="fl-t up">Interested in</span>
        <span className="err" />
      </label>
      {residence ? (
        <p className="chip-line">
          Residence <b>{residence}</b>{' '}
          <button type="button" onClick={() => setResidence('')} aria-label={`Remove residence ${residence}`}>
            <Icon name="close" />
          </button>
        </p>
      ) : null}
      <fieldset>
        <legend>Reply by</legend>
        <div className="via">
          {['WhatsApp', 'Phone', 'Telegram', 'Email'].map((v, i) => (
            <label key={v}>
              <input type="radio" name="via" value={v} defaultChecked={i === 0} />
              {v}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="fl f">
        <textarea name="message" placeholder=" " />
        <span className="fl-t">Message</span>
      </label>
      <label className="hp" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label className="consent">
        <input type="checkbox" name="consent" value="yes" onChange={() => errs.consent && setErrs((x) => ({ ...x, consent: '' }))} />
        <span>
          I agree to the <a href="/privacy/">privacy policy</a> and to being contacted about my enquiry.
        </span>
      </label>
      <div className="send">
        <button type="submit" disabled={state === 'sending'} className="ab ab--ink">
          <span className="ab-fill" aria-hidden="true" />
          <span className="ab-t">{state === 'sending' ? 'Sending…' : 'Send enquiry'}</span>
          <Door />
        </button>
        <span className="err" role="alert">
          {errs.consent || errs.send}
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
            <h3>Thank you. We have your enquiry.</h3>
            <ol className="ty-next">
              <li>{replyTime}</li>
              <li>We send you the plans and the payment schedule.</li>
              <li>We arrange a viewing on site, at our office or by video call.</li>
            </ol>
            <button type="button" className="lnk" onClick={() => setState('idle')}>
              <span className="lt">Send another</span> <Ar />
            </button>
          </>
        )}
      </div>
    </form>
  )
}

/** The section at the foot of every page. */
export function EnquireSection({ email, replyTime }: { email: string; replyTime: string }) {
  return (
    <section className="sec g" id="enquire" data-bg="light" aria-labelledby="enq-h">
      <div className="enq-in">
        <div className="enq">
          <div>
            <h2 id="enq-h">Talk to us.</h2>
            <p className="soft" style={{ marginTop: 20 }}>
              Tell us how you&apos;d like to hear back. {replyTime}
            </p>
            <p className="cap">
              Or email{' '}
              <a href={`mailto:${email}`} className="ul">
                {email}
              </a>
              .
            </p>
          </div>
          <Enquire email={email} replyTime={replyTime} />
        </div>
      </div>
    </section>
  )
}

/** Pop-up version: flips in from above like a card being turned over, closes by dropping away. */
export function EnquireModal({ email, replyTime }: { email: string; replyTime: string }) {
  const root = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLElement | null>(null)
  const lenis = () => (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis

  useEffect(() => {
    const el = root.current!
    const card = el.querySelector<HTMLElement>('.emod-card')!
    const over = el.querySelector<HTMLElement>('.emod-over')!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    gsap.set(card, { transformPerspective: 1000 })
    const show = () => {
      if (!el.hidden) return
      back.current = document.activeElement as HTMLElement
      el.hidden = false
      lenis()?.stop()
      document.documentElement.classList.add('locked')
      if (!reduce) {
        gsap.fromTo(card, { scale: 0, rotateX: -90, yPercent: -100, rotate: -25 }, { scale: 1, rotateX: 0, yPercent: 0, rotate: 0, duration: 1.2, ease: 'csOut', overwrite: true })
        gsap.fromTo(over, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'csOut', overwrite: true })
      }
      setTimeout(() => el.querySelector<HTMLInputElement>('input[name=name]')?.focus({ preventScroll: true }), reduce ? 0 : 500)
    }
    const hide = () => {
      if (el.hidden) return
      const done = () => {
        el.hidden = true
      }
      lenis()?.start()
      document.documentElement.classList.remove('locked')
      if (reduce) done()
      else {
        gsap.to(card, { rotateX: 90, yPercent: 200, rotate: 25, duration: 0.8, ease: 'csIn', overwrite: true, onComplete: done })
        gsap.to(over, { opacity: 0, duration: 0.8, ease: 'csIn', overwrite: true })
      }
      back.current?.focus?.({ preventScroll: true })
    }
    const onKey = (e: KeyboardEvent) => {
      if (el.hidden) return
      if (e.key === 'Escape') hide()
      if (e.key === 'Tab') {
        const fs = [...el.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([tabindex="-1"]),select,textarea')].filter((x) => x.offsetParent)
        const a = fs[0],
          z = fs[fs.length - 1]
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault()
          z.focus()
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault()
          a.focus()
        }
      }
    }
    addEventListener('cs:open-enquire', show)
    addEventListener('cs:close-enquire', hide)
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('cs:open-enquire', show)
      removeEventListener('cs:close-enquire', hide)
      removeEventListener('keydown', onKey)
    }
  }, [])

  const close = () => dispatchEvent(new CustomEvent('cs:close-enquire'))
  return (
    <div className="emod" id="emod" ref={root} hidden role="dialog" aria-modal="true" aria-labelledby="emod-t">
      <div className="emod-over" onClick={close} />
      <div className="emod-card" data-lenis-prevent="">
        <div className="emod-top">
          <p className="cap">Enquiry</p>
          <button type="button" className="emod-x" onClick={close} data-roll="">
            <span className="lt">Close</span>
          </button>
        </div>
        <h2 id="emod-t">
          Talk to <em>us.</em>
        </h2>
        <p className="soft">{replyTime}</p>
        <Enquire email={email} replyTime={replyTime} modal />
      </div>
    </div>
  )
}
