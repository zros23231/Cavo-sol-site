// Journal entries keep their own dictionaries, content/i18n/journal/<language>.json, keyed by the English sentence
// like the rest. An entry counts as translated only when all of it is, so rules and figures are never half in one
// language and half in another.

const CODES = new Set(['slug', 'date', 'category', 'cover', 'checked', 'sample'])

/** The entry with every sentence from the dictionary, or undefined when one is missing. */
export function inJournal(entry: object, words: Record<string, string>): object | undefined {
  let whole = true
  const say = (v: unknown, key = ''): unknown => {
    if (CODES.has(key)) return v
    if (typeof v === 'string') {
      if (/^https?:/.test(v)) return v
      if (!Object.prototype.hasOwnProperty.call(words, v)) whole = false
      return words[v]
    }
    if (Array.isArray(v)) return v.map((x) => say(x, key))
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, say(x, k)]))
    return v
  }
  const own = say(entry) as object
  return whole ? own : undefined
}
