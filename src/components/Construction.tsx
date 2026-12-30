import { Arrow } from '@/components/bits'
import { StepPicture } from '@/components/BuildStages'
import { SiteFilm } from '@/components/SiteFilm'
import { SitePhotos } from '@/components/SitePhotos'
import { constructionOf, currentStep, stepsOf, updateId, type BuildStage, type BuildStep, type SiteUpdate } from '@/lib/construction'
import { longDate } from '@/lib/content'
import { t } from '@/lib/i18n'
import { Italic } from '@/lib/text'

/** What the page says about a stage or a step. */
const stateOf = (x: BuildStage | BuildStep, now: string) => (x.date ? t('Finished {date}', { date: longDate(x.date) }) : x.status === 'now' ? now : t('Not started yet'))
export const stageState = (s: BuildStage) => stateOf(s, t('We are at this stage now'))
export const stepState = (s: BuildStep) => stateOf(s, t('We are at this step now'))

/** On the project's own page: the drawing, and the way to the stages and the films. */
export function BuildTeaser({ project }: { project: string }) {
  const c = constructionOf(project)
  if (!c) return null
  const steps = stepsOf(c)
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
        <StepPicture step={steps[currentStep(steps)].key} sizes="(max-width: 900px) 92vw, 56vw" />
        <figcaption className="cap" dir="auto">
          {c.drawingNote}
        </figcaption>
      </figure>
    </section>
  )
}

/** Every step until delivery, under its stage. A finished one has a tick, its day, and the way to its photos. */
export function Milestones({ stages, updates }: { stages: BuildStage[]; updates: SiteUpdate[] }) {
  const all = stages.flatMap((s) => s.milestones)
  const done = all.filter((m) => m.date).length
  return (
    <>
      <div className="ms-head">
        <h2 className="bigt bigt-s" id="ms-h">
          <Italic text={t('Every step until *delivery*')} />
        </h2>
        <p className="soft">{done ? t('{done} of {all} steps are finished.', { done, all: all.length }) : t('Each step gets a tick and its date when it is finished.')}</p>
      </div>
      <ol className="ms">
        {stages.map((s, i) => (
          <li key={s.key} data-st={s.status}>
            <h3>
              <b aria-hidden="true">{i + 1}</b> {s.name}
            </h3>
            <ul>
              {s.milestones.map((m) => {
                const shown = m.date ? updates.find((x) => x.stage === s.key && x.milestone === m.key) : undefined
                return (
                  <li key={m.key} data-done={m.date ? '' : undefined}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="11" />
                      {m.date ? <path d="m7 12.4 3.4 3.4L17 9" /> : null}
                    </svg>
                    <span>
                      {shown ? <a href={`#${updateId(shown)}`}>{m.name}</a> : m.name}
                      {m.date ? (
                        <small>
                          <span className="sr">{t('Finished')} </span>
                          <time dateTime={m.date}>{longDate(m.date)}</time>
                        </small>
                      ) : null}
                    </span>
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ol>
    </>
  )
}

/** Real photos and films from the site, newest first. */
export function SiteUpdates({ updates, stages }: { updates: SiteUpdate[]; stages: BuildStage[] }) {
  return (
    <ol className="su">
      {updates.map((x) => (
        <li key={`${x.date}${x.title}`} id={updateId(x)}>
          <div className="su-m">
            {x.video || x.youtube ? (
              <SiteFilm image={x.image} title={x.title} video={x.video} youtube={x.youtube} />
            ) : (
              <SitePhotos images={[x.image, ...(x.more ?? [])]} title={x.title} />
            )}
          </div>
          {(x.video || x.youtube) && x.more?.length ? <SitePhotos images={x.more} title={x.title} strip /> : null}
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
