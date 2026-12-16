// Read-only helpers for the Stega link (content/stega.json). Shared by the
// pages (build time) and the worker (run time). No secrets here: the API key
// lives only in the worker's environment (STEGA_API_KEY).

import stega from '../../content/stega.json'

export type TwinProvider = 'standin' | 'stega'
export type StegaProject = { projectId: string | null; embedId: string | null; twin: TwinProvider; units: Record<string, string | null> }
type StegaFile = { origin: string | null; projects: Record<string, StegaProject> }

const file = stega as unknown as StegaFile
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const EMBED = /^[A-Za-z0-9_-]{22,64}$/
const ORIGIN = /^https:\/\/[a-z0-9.-]+(:\d{1,5})?$/

/** Stega's site origin (where /v1/loader.js lives), or null while it is not set. */
export function stegaOrigin(): string | null {
  return file.origin && ORIGIN.test(file.origin) ? file.origin : null
}

export function stegaProject(slug: string): StegaProject | null {
  return Object.prototype.hasOwnProperty.call(file.projects, slug) ? file.projects[slug]! : null
}

/** Stega's project id for a site project, or null. */
export function stegaProjectId(slug: string): string | null {
  const id = stegaProject(slug)?.projectId
  return id && UUID.test(id) ? id.toLowerCase() : null
}

/** Stega's unit id for a residence code, or null. */
export function stegaUnitId(slug: string, code: string): string | null {
  const id = stegaProject(slug)?.units[code]
  return id && UUID.test(id) ? id.toLowerCase() : null
}

/** The residence code for a Stega unit id (messages from the 3D twin carry ids only). */
export function codeForStegaUnit(slug: string, unitId: string): string | null {
  const units = stegaProject(slug)?.units ?? {}
  for (const [code, id] of Object.entries(units)) if (id && id.toLowerCase() === unitId.toLowerCase()) return code
  return null
}

/**
 * The embed to show, or null. Null unless the project is switched to 'stega' AND has an embed id AND
 * the origin is set, so the stand-in stays until the owner clears the model and Stega is ready.
 */
export function stegaTwin(slug: string): { origin: string; embedId: string } | null {
  const p = stegaProject(slug)
  const origin = stegaOrigin()
  if (!p || p.twin !== 'stega' || !origin || !p.embedId || !EMBED.test(p.embedId)) return null
  return { origin, embedId: p.embedId }
}
