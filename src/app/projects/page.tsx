import type { Metadata } from 'next'

import { Note, PageHead } from '@/components/bits'
import { Lockup } from '@/components/marks'
import { MARK_VB } from '@/components/sprite'
import { MARKS_INLINE } from '@/components/placeMarks'
import { STAGE, announcedProjects, homesOf, pages } from '@/lib/content'
import { ProjectDoor } from '@/components/Layers'
import { Door } from '@/components/icons'
import { Italic } from '@/lib/text'
import { Icon } from '@/components/icons'
import { small } from '@/lib/img'
import { seo } from '@/lib/seo'
import { source, t, u } from '@/lib/i18n'

export const metadata: Metadata = seo({ path: '/projects/', title: t('New property developments in Cyprus'), description: t('What Cavo Sol will build in Cyprus, where, and which homes are still available. First project: Sol Marina in Limassol.'), card: 'projects' })

export default function Projects() {
  const p = pages.projects
  return (
    <>
      <PageHead crumb={t('Projects')} title={<Italic text={p.title} />} lede={p.lede} art={null}>
        {/* the mason's oldest tool: it hangs true wherever it is put up */}
        <span className="plumb" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/things/plumb.webp" alt="" width={249} height={560} draggable={false} />
        </span>
      </PageHead>
      {announcedProjects
        .filter((x) => x.announced && MARKS_INLINE[x.emblem])
        .map((x) => {
          const g = x.glance?.facts ?? []
          const fact = (k: string) => g.find((f) => source(f.k) === k)
          const facts = [
            { k: t('Residences'), v: String(homesOf(x.slug).length || x.residencesCount) },
            ...(['Home size', 'To the sea'] as const).flatMap((k) => {
              const f = fact(k)
              return f ? [{ k: t(k), v: `${f.v}${f.unit ? ` ${f.unit}` : ''}` }] : []
            }),
            ...(x.payment ? [{ k: t('To reserve'), v: `${x.payment.deposit}%` }] : []),
          ]
          return (
            <ProjectDoor
              key={x.slug}
              n={x.number}
              name={x.name}
              place={x.location}
              stage={STAGE[x.stage]}
              mark={MARKS_INLINE[x.emblem].replace(/(id="|url\(#)/g, '$1door-')} /* own clip ids: the family below draws the same mark */
              markVb={MARK_VB}
              image={x.heroImage ?? x.heroMood ?? x.cardImage ?? ''}
              tall={x.heroImage ? x.heroTall : null}
              caption={(x.heroImage ? x.heroCaption : (x.heroMoodCaption ?? x.heroCaption)) ?? ''}
              facts={facts}
            >
              <a className="ab ab--sun" href={u(`/projects/${x.slug}/`)}>
                <span className="ab-fill" aria-hidden="true" />
                <span className="ab-t">{t('Enter {name}', { name: x.name })}</span>
                <Door />
              </a>
              {homesOf(x.slug).length ? (
                <a className="pdr-link" href={u('/residences/')}>{t('Choose a residence')}</a>
              ) : null}
            </ProjectDoor>
          )
        })}
      <section className="g sec" style={{ paddingTop: 'clamp(32px,4vw,56px)' }} data-bg="light">
        <div className="plist" data-dim="">
          {announcedProjects.map((x) =>
            x.announced ? (
              <a href={u(`/projects/${x.slug}/`)} className="prow" key={x.slug} data-hov={small(x.cardImage ?? x.heroImage) ?? ''} data-dim-item="">
                <span className="cap">N°{x.number}</span>
                <Lockup emblem={x.emblem} name={x.name} sub={x.location} by={x.byline} size="sm" />
                <span className="cap">{STAGE[x.stage]}</span>
                <span className="arr" aria-hidden="true"><Icon name="arrow" /></span>
              </a>
            ) : (
              <div className="prow off" key={x.slug} data-dim-item="">
                <span className="cap">N°{x.number}</span>
                <Lockup emblem={x.emblem} name={x.name} sub={x.location} by={x.byline} size="sm" dim />
                <span className="cap">{STAGE[x.stage]}</span>
                <span className="arr soft" aria-hidden="true">
                  ·
                </span>
              </div>
            ),
          )}
        </div>
        <Note>{p.listNote}</Note>
      </section>
      {p.familyPublic !== false ? (
        <section className="g sec sandb" data-bg="sand">
        <div className="statement-wrap">
          <p className="cap">{p.familyLabel}</p>
          <div>
            <p className="statement">
              <Italic text={p.familyStatement} />
            </p>
            <div className="fam">
              {p.family.map((f) =>
                MARKS_INLINE[f.emblem] ? (
                  <figure key={f.emblem}>
                    {/* drawn inline so its lines can draw in as the row arrives */}
                    <svg className="fam-m" viewBox={MARK_VB} aria-hidden="true" dangerouslySetInnerHTML={{ __html: MARKS_INLINE[f.emblem] }} />
                    <figcaption>{f.name}</figcaption>
                  </figure>
                ) : null,
              )}
            </div>
            <Note>{p.familyNote}</Note>
          </div>
        </div>
      </section>
      ) : null}
    </>
  )
}
