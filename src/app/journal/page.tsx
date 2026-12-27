import type { Metadata } from 'next'

import { PageHead } from '@/components/bits'
import { JournalFilter } from '@/components/Client'
import { CATEGORY, livePosts as posts, monthYear } from '@/lib/content'
import { Icon } from '@/components/icons'
import { seo } from '@/lib/seo'

export const metadata: Metadata = seo({ path: '/journal/', title: 'Journal', description: 'Straight answers about buying a home in Cyprus: permits, VAT, title deeds and residency. Plus guides to Limassol.', card: 'journal', hide: !posts.length })

export default function Journal() {
  const cats = [...new Set(posts.map((p) => p.category))].map((c) => [c, CATEGORY[c]] as [string, string])
  return (
    <>
      <PageHead crumb="Journal" title="Journal" art="almond" lede={posts.length ? 'Straight answers about buying in Cyprus, and notes on living here.' : 'Building news, guides to Limassol and notes on buying in Cyprus start here soon.'}>
        {posts.length ? <JournalFilter cats={cats} /> : null}
      </PageHead>
      {posts.length ? (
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
      </section>
      ) : (
        <section className="g sec" style={{ paddingTop: 'clamp(24px,3vw,40px)' }} data-bg="light">
          <p className="cap">Until then</p>
          <div className="idx" data-dim="">
            <a href="/living-in-limassol/" data-dim-item="">
              <span className="cap d">Guide</span>
              <span className="t">Living in Limassol</span>
              <span className="cap k">The city</span>
              <span aria-hidden="true" className="jarr"><Icon name="arrow" /></span>
            </a>
            <a href="/buying-in-cyprus/" data-dim-item="">
              <span className="cap d">Guide</span>
              <span className="t">Buying in Cyprus</span>
              <span className="cap k">Buying</span>
              <span aria-hidden="true" className="jarr"><Icon name="arrow" /></span>
            </a>
          </div>
        </section>
      )}
    </>
  )
}
