import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Crumb, Note, Ph } from '@/components/bits'
import { CATEGORY, getPost, longDate, posts } from '@/lib/content'
import { Ar } from '@/components/icons'
import { seo } from '@/lib/seo'
import { t, u } from '@/lib/i18n'

export const dynamicParams = false
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }))

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getPost((await params).slug)
  return p ? seo({ path: `/journal/${p.slug}/`, title: p.title, description: p.excerpt, card: 'journal', hide: !!p.sample }) : {}
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPost((await params).slug)
  if (!p) notFound()
  const i = posts.indexOf(p)
  const next = posts[(i + 1) % posts.length]
  return (
    <>
      <article className="phero g post" data-bg="light">
        <Crumb items={[['Cavo Sol', '/'], [t('Journal'), '/journal/'], [p.title]]} />
        <p className="cap post-meta">
          <span>{CATEGORY[p.category]}</span>
          <span>{longDate(p.date)}</span>
        </p>
        <h1 className="ptitle post-t">{p.title}</h1>
        <div data-px-w="">
          <Ph className="flat post-cover" sizes="(max-width: 700px) 100vw, 80vw" src={p.cover} caption={t('Photograph to come')} />
        </div>
        <div className="post-body">
          {p.body.map((t, k) => (
            <p key={k} className={k === 0 ? 'post-lede' : ''} data-r="p">
              {t}
            </p>
          ))}
          {p.sample && <Note>{t('Sample entry to show the layout.')}</Note>}
        </div>
      </article>
      {next && next.slug !== p.slug && (
        <section className="g sec" style={{ paddingTop: 0 }} data-bg="light">
          <div className="big2 nextpost">
            <a href={u(`/journal/${next.slug}/`)}>
              <span className="cap">{t('Next entry')}</span>
              <h3>{next.title}</h3>
              <span className="lnk">{t('Read')}{' '}<Ar />
              </span>
            </a>
            <a href={u('/journal/')}>
              <span className="cap">{t('Journal')}</span>
              <h3>{t('All entries')}</h3>
              <span className="lnk">{t('Browse')}{' '}<Ar />
              </span>
            </a>
          </div>
        </section>
      )}
    </>
  )
}
