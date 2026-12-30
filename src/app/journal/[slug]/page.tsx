import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Crumb, Note, Ph } from '@/components/bits'
import { Prefill } from '@/components/Client'
import { Ld, postLd } from '@/components/Ld'
import { MarkSeen, PostStamp } from '@/components/Seen'
import { CATEGORY, longDate, type Post as PostType, type PostBlock } from '@/lib/content'
import { getPost, posts } from '@/lib/posts'
import { Ar } from '@/components/icons'
import { languagesOf } from '@/lib/journal-languages'
import { seo } from '@/lib/seo'
import { Linked } from '@/lib/text'
import { LOCALE, t, u } from '@/lib/i18n'

// an article that is not translated yet: say so, and mark its text as English
const own = (p: PostType) => (p.lang === LOCALE ? {} : ({ lang: 'en', dir: 'ltr' } as const))

export const dynamicParams = false
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }))

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getPost((await params).slug)
  return p ? seo({ path: `/journal/${p.slug}/`, title: p.title, description: p.excerpt, card: p.sample ? 'journal' : `journal-${p.slug}`, hide: !!p.sample, languages: languagesOf(p.slug) }) : {}
}

function Block({ b, lede }: { b: PostBlock; lede: boolean }) {
  if (typeof b === 'string')
    return (
      <p className={lede ? 'post-lede' : ''}>
        <Linked text={b} />
      </p>
    )
  if ('h' in b) return <h2>{b.h}</h2>
  if ('list' in b)
    return (
      <ul>
        {b.list.map((t) => (
          <li key={t}>
            <Linked text={t} />
          </li>
        ))}
      </ul>
    )
  const { caption, head, rows } = b.table
  return (
    <table>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {head.map((t) => (
            <th scope="col" key={t}>
              {t}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0]}>
            <th scope="row">{r[0]}</th>
            {r.slice(1).map((t, k) => (
              <td key={k} data-h={head[k + 1]}>
                {t}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPost((await params).slug)
  if (!p) notFound()
  const i = posts.indexOf(p)
  const next = posts[(i + 1) % posts.length]
  return (
    <>
      {!p.sample && <Ld data={postLd(p)} />}
      <MarkSeen id={p.slug} list="cs-read" />
      <article className="phero g post" data-bg="light">
        <Crumb items={[['Cavo Sol', '/'], [t('Journal'), '/journal/'], [p.title]]} />
        <p className="cap post-meta">
          <span>{CATEGORY[p.category]}</span>
          <span>{longDate(p.date)}</span>
        </p>
        <h1 className="ptitle post-t" {...own(p)}>{p.title}</h1>
        <div data-px-w="">
          <Ph className="flat post-cover" sizes="(max-width: 700px) 100vw, 80vw" src={p.cover} caption={t('Photograph to come')} />
        </div>
        {p.lang !== LOCALE && <Note>{t('This article is in English for now.')}</Note>}
        <div className="post-body" {...own(p)}>
          {p.body.slice(0, 1).map((b, k) => (
            <Block b={b} lede key={k} />
          ))}
          {p.short?.length ? (
            <section className="post-short" aria-labelledby="post-short">
              <h2 id="post-short">{t('In short')}</h2>
              <ul>
                {p.short.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {p.body.slice(1).map((b, k) => (
            <Block b={b} lede={false} key={k} />
          ))}
          {p.ask && (
            <div className="post-ask">
              <p>{p.ask.text}</p>
              <Prefill msg={p.ask.msg}>
                {p.ask.label} <Ar />
              </Prefill>
            </div>
          )}
          {p.sources?.length ? (
            <section className="post-src" aria-labelledby="post-src">
              <h2 id="post-src">{t('Where to check')}</h2>
              <ul>
                {p.sources.map(([t, u]) => (
                  <li key={u}>
                    <a href={u} target="_blank" rel="noopener">
                      {t}
                    </a>
                  </li>
                ))}
              </ul>
              {p.checked && <p>{t('Last checked {date}.', { date: longDate(p.checked) })}</p>}
              {p.note && <p>{p.note}</p>}
            </section>
          ) : null}
          {p.sample && <Note>{t('Sample entry to show the layout.')}</Note>}
        </div>
      </article>
      {next && next.slug !== p.slug && (
        <section className="g sec" style={{ paddingTop: 0 }} data-bg="light">
          <div className="big2 nextpost">
            <a className="nextpost-a" href={u(`/journal/${next.slug}/`)}>
              <PostStamp slug={next.slug} cover={next.cover} />
              <span className="cap">{t('Next entry')}</span>
              <h3 {...own(next)}>{next.title}</h3>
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
