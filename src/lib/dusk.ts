/** True after 17:00 and before 06:00 Limassol time, when the site opens at dusk. */
export function duskNow(): boolean {
  try {
    const h = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Nicosia' }).format(new Date()))
    return h >= 17 || h < 6
  } catch {
    return false
  }
}
