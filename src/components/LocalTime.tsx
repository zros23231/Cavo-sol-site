'use client'

// "21:48" in Limassol, ticking each minute. Empty until the browser has the time.
import { useEffect, useState } from 'react'

const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Nicosia', hour: '2-digit', minute: '2-digit' })

export function LocalTime() {
  const [t, setT] = useState('')
  useEffect(() => {
    const tick = () => setT(fmt.format(new Date()))
    const first = setTimeout(tick, 0)
    const id = setInterval(tick, 15000)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }, [])
  return <time suppressHydrationWarning>{t || '--:--'}</time>
}

/** The year in the footer: first the one the site was built in, then the visitor's own, so that New Year needs no new build. */
export function Year({ built }: { built: number }) {
  const [year, setYear] = useState(built)
  useEffect(() => {
    const first = setTimeout(() => setYear(Math.max(built, new Date().getFullYear())), 0)
    return () => clearTimeout(first)
  }, [built])
  return <>{year}</>
}
