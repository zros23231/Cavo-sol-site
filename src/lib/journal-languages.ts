// Which languages each journal entry exists in, for the links search engines read (hreflang, canonical, sitemap).
// It loads every language's articles, so import it in pages and the sitemap only, never in a component the browser runs.
import ar from '@content/i18n/journal/ar.json'
import el from '@content/i18n/journal/el.json'
import ru from '@content/i18n/journal/ru.json'
import posts from '@content/posts.json'

import { settings } from './content'
import type { Locale } from './i18n'
import { inJournal } from './journal'

const dicts: Partial<Record<Locale, Record<string, string>>> = { el, ru, ar }

export function languagesOf(slug: string): Locale[] {
  const p = posts.find((x) => x.slug === slug)
  return settings.languages.filter((l) => l === 'en' || (p && dicts[l] && inJournal(p, dicts[l])))
}
