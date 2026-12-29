import { Arrow } from '@/components/bits'
import { StagePicture } from '@/components/BuildStages'
import { SiteFilm } from '@/components/SiteFilm'
import { constructionOf, firstStage, type BuildStage, type SiteUpdate } from '@/lib/construction'
import { longDate } from '@/lib/content'
import { t } from '@/lib/i18n'
import { Italic } from '@/lib/text'

/** What the page says about a stage. */
export const stageState = (s: BuildStage) =>
  s.status === 'done' ? (s.date ? t('Finished {date}', { date: longDate(s.date) }) : t('Finished')) : s.status === 'now' ? t('We are at this stage now') : t('Not started yet')

/** On the project's own page: the drawing, and the way to the stages and the films. */
export function BuildTeaser({ project }: { project: string }) {
  const c = constructionOf(project)
  if (!c) return null
  const first = c.stages[firstStage(c)]
  return (
    <section className="sec g bt" data-bg="light" aria-labelledby="bt-h">
      <div className="bt-t">
        <h2 className="bigt bigt-s" id="bt-h">
          <Italic text={c.title} />
        </h2>
        <p className="soft" data-r="p">
          {c.text}
        </p>
        <Arrow href={`/projects/${project}/construction/`}>{t('See the six stages')}</Arrow>
      </div>
      <figure className="bt-pic" dir="ltr">
        <StagePicture stage={first.key} sizes="(max-width: 900px) 92vw, 56vw" />
        <figcaption className="cap" dir="auto">
          {c.drawingNote}
        </figcaption>
      </figure>
    </section>
  )
}

/** Real photos and films from the site, newest first. */
export function SiteUpdates({ updates, stages }: { updates: SiteUpdate[]; stages: BuildStage[] }) {
  return (
    <ol className="su">
      {updates.map((x) => (
        <li key={`${x.date}${x.title}`}>
          <div className="su-m">
            {x.video || x.youtube ? (
              <SiteFilm image={x.image} title={x.title} video={x.video} youtube={x.youtube} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={x.image} alt={x.title} loading="lazy" decoding="async" />
            )}
          </div>
          <p className="cap">
            <time dateTime={x.date}>{longDate(x.date)}</time>
            <span>{stages.find((s) => s.key === x.stage)?.name}</span>
          </p>
          <h3>{x.title}</h3>
          {x.text ? <p className="soft">{x.text}</p> : null}
        </li>
      ))}
    </ol>
  )
}
