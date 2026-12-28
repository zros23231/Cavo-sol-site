'use client'

// "Kalispera from Cyprus 18:42 · sunset 19:58": the island's hour, said the way it is said there,
// with today's sunset over Limassol (or tomorrow's sunrise once the sun is down) and, for a buyer
// abroad, how far ahead or behind Cyprus is. Nothing is fetched: the sun is worked out from the date.

import { useEffect, useState } from 'react'
import { t } from '@/lib/i18n'

const TZ = 'Asia/Nicosia'
// Limassol's seafront, where the first homes are
const LAT = 34.68
const LON = 33.04
const RAD = Math.PI / 180

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' })
const stamp = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
const parts = (d: Date) => Object.fromEntries(stamp.formatToParts(d).map((x) => [x.type, Number(x.value)])) as Record<'year' | 'month' | 'day' | 'hour' | 'minute', number>

/** Sunrise and sunset in Limassol on the Cyprus calendar day of `d` (the standard sunrise equation, good to a minute or two). */
function sun(d: Date) {
  const p = parts(d)
  const n = Date.UTC(p.year, p.month - 1, p.day, 12) / 86400000 + 2440587.5 - 2451545 + 0.0008
  const j = n - LON / 360
  const m = (357.5291 + 0.98560028 * j) % 360
  const c = 1.9148 * Math.sin(m * RAD) + 0.02 * Math.sin(2 * m * RAD) + 0.0003 * Math.sin(3 * m * RAD)
  const l = (m + c + 180 + 102.9372) % 360
  const noon = 2451545 + j + 0.0053 * Math.sin(m * RAD) - 0.0069 * Math.sin(2 * l * RAD)
  const dec = Math.asin(Math.sin(l * RAD) * Math.sin(23.44 * RAD))
  const w = Math.acos((Math.sin(-0.833 * RAD) - Math.sin(LAT * RAD) * Math.sin(dec)) / (Math.cos(LAT * RAD) * Math.cos(dec))) / RAD
  const at = (jd: number) => new Date((jd - 2440587.5) * 86400000)
  return { rise: at(noon - w / 360), set: at(noon + w / 360) }
}

type Hello = { morning: string; evening: string; night: string }
type Now = { time: string; hello: string; sun: string; sunFull: string; gap: string; dark: boolean }

function read(g: Hello): Now {
  const now = new Date()
  const p = parts(now)
  const hello = p.hour >= 5 && p.hour < 12 ? g.morning : p.hour >= 12 && p.hour < 22 ? g.evening : g.night
  // today's sunset while the sun is up, otherwise the next sunrise
  const today = sun(now)
  let set = true
  let when = today.set
  if (now < today.rise) {
    set = false
    when = today.rise
  } else if (now > today.set) {
    set = false
    when = sun(new Date(now.getTime() + 86400000)).rise
  }
  // how far Cyprus is from the visitor's own clock
  const ahead = Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - now.getTime()) / 60000) + now.getTimezoneOffset()
  const half = Math.round(Math.abs(ahead) / 30) / 2
  const hrs = { hours: `${Math.floor(half) || ''}${half % 1 ? '½' : ''}`, n: Math.ceil(half) }
  const gap =
    half === 0
      ? t('the same time as you')
      : ahead > 0
        ? t(half === 1 ? '{hours} hour ahead of you' : '{hours} hours ahead of you', hrs)
        : t(half === 1 ? '{hours} hour behind you' : '{hours} hours behind you', hrs)
  const time = clock.format(when)
  return {
    time: clock.format(now),
    hello,
    sun: set ? t('Sunset {time}', { time }) : t('Sunrise {time}', { time }),
    sunFull: set ? t('Sunset in Limassol today at {time}', { time }) : t('Sunrise in Limassol at {time}', { time }),
    gap,
    dark: !set,
  }
}

/**
 * footer: the greeting, the hour and the sun, in the footer's small capitals.
 * menu:   the greeting and the hour, at the foot of the menu.
 * line:   a sentence under the office address ("It is 18:42 here now, 2 hours ahead of you.").
 */
export function CyprusNow({ mode, city, greetings }: { mode: 'footer' | 'menu' | 'line'; city: string; greetings?: Hello }) {
  const [n, setN] = useState<Now | null>(null)
  const { morning = 'Kalimera', evening = 'Kalispera', night = 'Kalinixta' } = greetings ?? {}
  useEffect(() => {
    const tick = () => {
      const now = read({ morning, evening, night })
      setN(now)
      // the footer's pattern lights a few doors once the sun is down over Limassol
      if (mode === 'footer') document.documentElement.toggleAttribute('data-night', now.dark)
    }
    const first = setTimeout(tick, 0)
    const id = setInterval(tick, 15000)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }, [morning, evening, night, mode])

  if (mode === 'line') {
    const [before, after] = t('It is {time} here now, {gap}.', { gap: n?.gap ?? '' }).split('{time}')
    return (
      <p className="cnow soft">
        {n ? (
          <>
            <i aria-hidden="true" />
            {before}
            <time>{n.time}</time>
            {after}
          </>
        ) : (
          '\u00a0'
        )}
      </p>
    )
  }
  if (mode === 'menu')
    return (
      <span className="mnow">
        {n ? `${n.hello} · ` : ''}
        {city} {n ? <time>{n.time}</time> : null}
      </span>
    )
  return (
    <span className="fb-now" title={n ? t('The time in Cyprus now. {sun}.', { sun: n.sunFull }) : undefined}>
      <i aria-hidden="true" />
      {n ? t('{hello} from {city}', { hello: n.hello, city }) : city}
      <span className="sr">{' '}{t('time now')}</span>
      <time>{n ? n.time : '--:--'}</time>
      {n ? <span className="fb-sun">{n.sun}</span> : null}
    </span>
  )
}
