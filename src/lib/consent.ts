// The sentence a visitor agrees to on the enquiry form, in the language of the page it was sent from. The form shows
// t(CONSENT); the worker sends the same words to Stega's CRM as the consent record, so what was read is what is kept.
// Only the worker imports this file: it carries every language's dictionary.
import ar from '../../content/i18n/ar.json'
import el from '../../content/i18n/el.json'
import ru from '../../content/i18n/ru.json'

const CONSENT = 'I agree to the *privacy policy* and to being contacted about my enquiry.'
// what the site's own buttons write into the message when someone wants to see a home, on site or by video
const VIEWING = [
  'I would like to book a viewing.',
  "I'd like a video viewing.",
  "I'd like to book a viewing at {name}.",
  "I'd like to view residence No. {code} at {name}.",
  'I would like a video call.',
  'I would like to visit the site.',
]

const DICTS: Record<string, Record<string, unknown>> = { ar, el, ru }
const say = (en: string, language: string): string => {
  const w = Object.prototype.hasOwnProperty.call(DICTS, language) ? DICTS[language]![en] : undefined
  return typeof w === 'string' ? w : en
}

/** The consent sentence as the page in this language shows it (the * * only mark the link). */
export const consentText = (language: string): string => say(CONSENT, language).replaceAll('*', '')

// up to the first {gap}, without the full stop, so a sentence is found inside a longer message too
const ASKS = ['en', ...Object.keys(DICTS)].flatMap((l) => VIEWING.map((v) => say(v, l).split('{')[0]!.replace(/[.\s]+$/, '').toLowerCase()))

/** Whether a message asks to see a home: one of the site's own sentences in any language, or the plain English words. */
export const wantsViewing = (message: string): boolean => {
  const m = message.toLowerCase()
  return ASKS.some((a) => m.includes(a)) || /\b(viewing|video call|see (it|the home|the flat|the apartment) in person)\b/.test(m)
}
