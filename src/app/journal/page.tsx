import type { Metadata } from 'next'

import { PageHead } from '@/components/bits'
import { JournalFilter } from '@/components/Client'
import { PostStamp } from '@/components/Seen'
import { CATEGORY, monthYear } from '@/lib/content'
import { livePosts as posts } from '@/lib/posts'
import { Icon } from '@/components/icons'
import { small } from '@/lib/img'
import { seo } from '@/lib/seo'
import { t, u } from '@/lib/i18n'

export const metadata: Metadata = seo({ path: '/journal/', title: t('Buying and living in Cyprus: guides'), description: t('Straight answers about buying a home in Cyprus: permits, VAT, title deeds and residency. Plus guides to Limassol.'), card: 'journal', hide: !posts.length })

export default function Journal() {
  const cats = [...new Set(posts.map((p) => p.category))].map((c) => [c, CATEGORY[c]] as [string, string])
  return (
    <>
      <PageHead crumb={t('Journal')} title={t('Journal')} art="almond" lede={posts.length ? t('Straight answers about buying in Cyprus, and notes on living here.') : t('Building news, guides to Limassol and notes on buying in Cyprus start here soon.')}>
        {posts.length ? <JournalFilter cats={cats} /> : null}
      </PageHead>
      {posts.length ? (
      <section className="g sec" style={{ paddingTop: 'clamp(24px,3vw,40px)' }} data-bg="light">
        <div className="idx idx--st" id="jfull" data-dim="">
          {posts.map((j) => (
            <a href={u(`/journal/${j.slug}/`)} data-k={j.category} key={j.slug} data-hov={small(j.cover) ?? ''} data-dim-item="">
              <PostStamp slug={j.slug} cover={j.cover} />
              <span className="cap d">{monthYear(j.date)}</span>
              <span className="t">{j.title}</span>
              <span className="cap k">{CATEGORY[j.category]}</span>
              <span aria-hidden="true" className="jarr"><Icon name="arrow" /></span>
            </a>
          ))}
        </div>
        <p className="cap jempty" id="jempty" hidden>{t('Nothing here yet.')}{' '}<button type="button" className="ul" data-jall="">{t('Show all entries')}</button>
        </p>
      </section>
      ) : (
        <section className="g sec" style={{ paddingTop: 'clamp(24px,3vw,40px)' }} data-bg="light">
          <p className="cap">{t('Until then')}</p>
          <div className="idx" data-dim="">
            <a href={u('/living-in-limassol/')} data-dim-item="">
              <span className="cap d">{t('Guide')}</span>
              <span className="t">{t('Living in Limassol')}</span>
              <span className="cap k">{t('The city')}</span>
              <span aria-hidden="true" className="jarr"><Icon name="arrow" /></span>
            </a>
            <a href={u('/buying-in-cyprus/')} data-dim-item="">
              <span className="cap d">{t('Guide')}</span>
              <span className="t">{t('Buying in Cyprus')}</span>
              <span className="cap k">{t('Buying')}</span>
              <span aria-hidden="true" className="jarr"><Icon name="arrow" /></span>
            </a>
          </div>
        </section>
      )}
    </>
  )
}
