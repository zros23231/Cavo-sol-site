import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Prefill } from '@/components/Client'
import { Arrow, Crumb } from '@/components/bits'
import { BuildStages } from '@/components/BuildStages'
import { Milestones, SiteUpdates, stageState, stepState } from '@/components/Construction'
import { Ar } from '@/components/icons'
import { constructionOf, currentStep, stepsOf, updatesOf } from '@/lib/construction'
import { announcedProjects, getProject } from '@/lib/content'
import { t } from '@/lib/i18n'
import { seo } from '@/lib/seo'
import { Italic } from '@/lib/text'

export const dynamicParams = false
export const generateStaticParams = () => announcedProjects.filter((p) => constructionOf(p.slug)).map((p) => ({ slug: p.slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug)
  return p
    ? seo({
        path: `/projects/${p.slug}/construction/`,
        title: t('{name}, construction', { name: p.name }),
        description: t('The six building stages of {name}, from the empty plot to the keys.', { name: p.name }),
        card: `construction-${p.slug}`,
      })
    : {}
}

export default async function ConstructionPage({ params }: Props) {
  const p = getProject((await params).slug)
  const c = p && constructionOf(p.slug)
  if (!p || !c) notFound()
  const updates = updatesOf(c)
  const steps = stepsOf(c)
  return (
    <>
      <section className="bs-sec" data-bg="light">
        <div className="phero g bs-hero">
          <Crumb items={[['Cavo Sol', '/'], [t('Projects'), '/projects/'], [p.name, `/projects/${p.slug}/`], [t('Construction')]]} />
          <div className="bs-head">
            <h1 className="bigt bigt-s">
              <Italic text={c.title} />
            </h1>
            <p className="soft">{c.text}</p>
          </div>
        </div>
        <BuildStages stages={c.stages.map((s) => ({ ...s, state: stageState(s) }))} steps={steps.map((s) => ({ ...s, state: stepState(s) }))} start={currentStep(steps)} />
        <p className="cap g bs-note">{c.drawingNote}</p>
      </section>

      <section className="sec g" data-bg="light" id="steps" aria-labelledby="ms-h">
        <Milestones stages={c.stages} updates={updates} />
      </section>

      <section className="sec g peachb" data-bg="peach" id="site" aria-labelledby="su-h">
        {updates.length ? (
          <>
            <h2 className="bigt bigt-s sech" id="su-h">
              <Italic text={t('From the *site*')} />
            </h2>
            <SiteUpdates updates={updates} stages={c.stages} />
          </>
        ) : (
          <div className="su-none">
            <div>
              <h2 className="bigt bigt-s" id="su-h">
                <Italic text={t('From the *site*')} />
              </h2>
              <p>{t('There are no photos or films yet. We will add them here when work starts.')}</p>
              {c.datesNote ? <p className="soft">{c.datesNote}</p> : null}
              <div className="links">
                <Prefill project={p.name} msg={t('Please tell me when work starts at {name}.', { name: p.name })}>
                  <span className="lt">{t('Tell me when work starts')}</span> <Ar />
                </Prefill>
                <Arrow href={`/projects/${p.slug}/`}>{t('Back to {name}', { name: p.name })}</Arrow>
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/construction/look.webp" width={476} height={466} alt="" loading="lazy" decoding="async" />
          </div>
        )}
      </section>
    </>
  )
}
