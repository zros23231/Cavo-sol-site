// The building work of a project: its stages, and the real photos and films from the site (content/construction.json).
//
// A stage: status "planned", "now" (work is on it) or "done"; `date` (2027-03-14) is the day it was finished.
// An update, newest shown first:
//   { "date": "2027-03-14", "stage": "groundworks", "title": "…", "text": "…",
//     "image": "/media/construction/site/2027-03-14.webp",     the photo, or the still shown before the film plays
//     "video": "/media/construction/site/2027-03-14.mp4" }     a film of our own (Cloudflare takes files up to 25 MB)
//   or "youtube": "the id in the film's address" in place of "video" for longer films.
// Only real photos and films of this site go in here: no renders, no stock, no generated pictures.
import constructionJson from '@content/construction.json'

import { localize } from './i18n'

export type StageStatus = 'planned' | 'now' | 'done'
export type BuildStage = { key: string; name: string; text: string; status: StageStatus; date: string | null }
export type SiteUpdate = { date: string; stage: string; title: string; text?: string; image: string; video?: string; youtube?: string }
export type Construction = {
  project: string
  title: string
  text: string
  datesNote?: string
  drawingNote: string
  stages: BuildStage[]
  updates: SiteUpdate[]
}

export const constructions = localize(constructionJson) as Construction[]
export const constructionOf = (slug: string) => constructions.find((c) => c.project === slug)
export const updatesOf = (c: Construction) => c.updates.slice().sort((a, b) => b.date.localeCompare(a.date))
/** The stage to show first: the one being worked on, else the last finished one, else the busiest drawing. */
export const firstStage = (c: Construction) => {
  const now = c.stages.findIndex((s) => s.status === 'now')
  if (now >= 0) return now
  const done = c.stages.filter((s) => s.status === 'done').length
  return done ? done - 1 : Math.max(0, c.stages.findIndex((s) => s.key === 'walls'))
}
