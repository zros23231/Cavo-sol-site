// The building work of a project: its stages, and the real photos and films from the site (content/construction.json).
//
// A milestone is a step inside a stage, with its own drawing in public/media/construction/steps/<key>.webp.
// It is finished from the day its `date` is filled in (2027-03-14). The page works out the rest: the step we are at is the first one
// without a date, a stage is finished when all its steps are, and the drawing opens on the step we are at.
// "started": put true on the first day of work, before any step is finished.
// An update, newest shown first:
//   { "date": "2027-03-14", "stage": "groundworks", "milestone": "foundations" (when it shows one finished), "title": "…", "text": "…",
//     "image": "/media/construction/site/2027-03-14.webp",     the photo, or the still shown before the film plays
//     "video": "/media/construction/site/2027-03-14.mp4" }     a film of our own (Cloudflare takes files up to 25 MB)
//     "more": ["/media/construction/site/2027-03-14-b.webp"]   further photos of the same day
//   or "youtube": "the id in the film's address" in place of "video" for longer films.
// Only real photos and films of this site go in here: no renders, no stock, no generated pictures.
import constructionJson from '@content/construction.json'

import { localize } from './i18n'

export type StageStatus = 'planned' | 'now' | 'done'
export type Milestone = { key: string; name: string; date: string | null }
type StageText = { key: string; name: string; text: string; milestones: Milestone[] }
export type BuildStage = StageText & { status: StageStatus; date: string | null }
export type SiteUpdate = { date: string; stage: string; milestone?: string; title: string; text?: string; image: string; more?: string[]; video?: string; youtube?: string }
export type Construction = {
  project: string
  title: string
  text: string
  datesNote?: string
  drawingNote: string
  started: boolean
  stages: BuildStage[]
  updates: SiteUpdate[]
}

/** The state of every stage, worked out from its steps. */
const withState = (c: Omit<Construction, 'stages'> & { stages: StageText[] }): Construction => {
  const started = c.started || c.stages.some((s) => s.milestones.some((m) => m.date))
  const open = c.stages.findIndex((s) => s.milestones.some((m) => !m.date))
  return {
    ...c,
    started,
    stages: c.stages.map((s, i) => {
      const done = s.milestones.every((m) => m.date)
      const date = done ? s.milestones.map((m) => m.date as string).sort()[s.milestones.length - 1] : null
      return { ...s, status: done ? 'done' : started && i === open ? 'now' : 'planned', date }
    }),
  }
}
export const constructions = (localize(constructionJson) as Parameters<typeof withState>[0][]).map(withState)
export const constructionOf = (slug: string) => constructions.find((c) => c.project === slug)
export const updatesOf = (c: Construction) => c.updates.slice().sort((a, b) => b.date.localeCompare(a.date))
/** Where an update stands on the page. */
export const updateId = (x: SiteUpdate) => `su-${x.date}-${x.milestone ?? x.stage}`
export type BuildStep = Milestone & { stage: number; status: StageStatus }
/** All the steps in a row, each with the place of its stage. */
export const stepsOf = (c: Construction): BuildStep[] => {
  const all = c.stages.flatMap((s, stage) => s.milestones.map((m) => ({ ...m, stage })))
  const open = all.findIndex((m) => !m.date)
  return all.map((m, i) => ({ ...m, status: m.date ? 'done' : c.started && i === open ? 'now' : 'planned' }))
}
/** The step to show first: the one we are at, the first when nothing has started, the last when all is finished. */
export const currentStep = (steps: BuildStep[]) => {
  const open = steps.findIndex((m) => !m.date)
  return open < 0 ? steps.length - 1 : open
}
