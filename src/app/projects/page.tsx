import type { Metadata } from 'next'

import { Note, PageHead } from '@/components/bits'
import { Lockup } from '@/components/marks'
import { MARK_VB } from '@/components/sprite'
import { MARKS_INLINE } from '@/components/placeMarks'
import { STAGE, announcedProjects, pages } from '@/lib/content'
import { Italic } from '@/lib/text'
import { Icon } from '@/components/icons'
import { seo } from '@/lib/seo'

export const metadata: Metadata = seo({ path: '/projects/', title: 'Projects', description: pages.projects.lede, card: 'projects' })

export default function Projects() {
  const p = pages.projects
  return (
    <>
      <PageHead crumb="Projects" title={<Italic text={p.title} />} lede={p.lede} />
      <section className="g sec" style={{ paddingTop: 'clamp(32px,4vw,56px)' }} data-bg="light">
        <div className="plist" data-dim="">
          {announcedProjects.map((x) =>
            x.announced ? (
              <a href={`/projects/${x.slug}/`} className="prow" key={x.slug} data-hov={x.cardImage ?? x.heroImage ?? ''} data-dim-item="">
                <span className="cap">N°{x.number}</span>
                <Lockup emblem={x.emblem} name={x.name} sub={`${x.location} · ${x.byline}`} size="sm" />
                <span className="cap">{STAGE[x.stage]}</span>
                <span className="arr" aria-hidden="true"><Icon name="arrow" /></span>
              </a>
            ) : (
              <div className="prow off" key={x.slug} data-dim-item="">
                <span className="cap">N°{x.number}</span>
                <Lockup emblem={x.emblem} name={x.name} sub={`${x.location} · ${x.byline}`} size="sm" dim />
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
