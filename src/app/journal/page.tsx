import type { Metadata } from 'next'

import { Note, PageHead } from '@/components/bits'
import { JournalFilter } from '@/components/Client'
import { CATEGORY, monthYear, posts } from '@/lib/content'
import { Icon } from '@/components/icons'
import { seo } from '@/lib/seo'

export const metadata: Metadata = seo({ path: '/journal/', title: 'Journal', description: 'Building news, guides to Limassol and notes on buying in Cyprus.', card: 'journal', hide: posts.every((x) => x.sample) })

export default function Journal() {
  const cats = [...new Set(posts.map((p) => p.category))].map((c) => [c, CATEGORY[c]] as [string, string])
  return (
    <>
      <PageHead crumb="Journal" title="Journal" art="almond">
        <JournalFilter cats={cats} />
      </PageHead>
      <section className="g sec" style={{ paddingTop: 'clamp(24px,3vw,40px)' }} data-bg="light">
        <div className="idx" id="jfull" data-dim="">
          {posts.map((j) => (
            <a href={`/journal/${j.slug}/`} data-k={j.category} key={j.slug} data-hov={j.cover ?? ''} data-dim-item="">
              <span className="cap d">{monthYear(j.date)}</span>
              <span className="t">{j.title}</span>
              <span className="cap k">{CATEGORY[j.category]}</span>
              <span aria-hidden="true" className="jarr"><Icon name="arrow" /></span>
            </a>
          ))}
        </div>
        <p className="cap jempty" id="jempty" hidden>
          Nothing here yet. <button type="button" className="ul" data-jall="">Show all entries</button>
        </p>
        {posts.some((p) => p.sample) && <Note>Sample entries to show the layout.</Note>}
      </section>
    </>
  )
}
