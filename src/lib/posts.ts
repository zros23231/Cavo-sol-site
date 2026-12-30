// The journal's entries. Kept out of lib/content.ts because components that run in the browser import that file, and
// every page would then download every article. Import this one in pages and other server code only.
import postsJson from '@content/posts.json'
import journalDict from '@dict-journal'

import type { Post } from './content'
import { LOCALE } from './i18n'
import { inJournal } from './journal'

// an entry shows in the page's language once all of it is translated (lib/journal.ts), and in English until then
const entry = (p: object): Post => {
  const own = LOCALE === 'en' ? undefined : (inJournal(p, journalDict) as Post | undefined)
  return own ? { ...own, lang: LOCALE } : { ...(p as Post), lang: 'en' }
}
export const posts = postsJson.map(entry).sort((a, b) => b.date.localeCompare(a.date))
/** posts that are real entries, not layout samples; the journal shows in menus only when there is one */
export const livePosts = posts.filter((p) => !p.sample)
export const getPost = (slug: string) => posts.find((p) => p.slug === slug)
