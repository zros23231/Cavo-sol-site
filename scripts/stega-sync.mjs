#!/usr/bin/env node
// Links this site's residences to Cavo Sol's homes in Stega, by residence code.
// Reads the Stega CRM API (scope units:read) and writes the unit ids into content/stega.json.
// Nothing is written to Stega. Run with the key in the environment, never in a file:
//
//   STEGA_API_BASE=https://<stega host> STEGA_API_KEY=stega_xxx_yyy node scripts/stega-sync.mjs sol-marina
//   (add a Stega project id as the 2nd argument the first time; without one it lists the projects it can see)
//
// A Stega unit code may differ from the site code (for example "SM-101" vs "101"): pass --strip=SM- to drop a prefix.

import { readFileSync, writeFileSync } from 'node:fs'

const [slug, projectArg] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const strip = (process.argv.find((a) => a.startsWith('--strip=')) ?? '').slice(8)
const base = (process.env.STEGA_API_BASE ?? '').replace(/\/+$/, '')
const key = process.env.STEGA_API_KEY ?? ''
if (!slug || !/^https:\/\//.test(base) || !key.startsWith('stega_')) {
  console.error('usage: STEGA_API_BASE=https://... STEGA_API_KEY=stega_... node scripts/stega-sync.mjs <site project slug> [stega project id] [--strip=PREFIX]')
  process.exit(2)
}

async function units(projectId) {
  const all = []
  let cursor = null
  for (let i = 0; i < 50; i++) {
    const u = new URL(`${base}/api/crm/v1/units`)
    u.searchParams.set('limit', '100')
    if (projectId) u.searchParams.set('project_id', projectId)
    if (cursor) u.searchParams.set('cursor', cursor)
    const res = await fetch(u, { headers: { authorization: `Bearer ${key}` } })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(`Stega answered ${res.status} ${body?.error?.code ?? ''}`)
    all.push(...(body.data ?? []))
    cursor = body.next_cursor ?? null
    if (!cursor) break
  }
  return all
}

const file = JSON.parse(readFileSync('content/stega.json', 'utf8'))
const residences = JSON.parse(readFileSync('content/residences.json', 'utf8')).filter((r) => r.project === slug)
const project = file.projects[slug] ?? (file.projects[slug] = { projectId: null, embedId: null, twin: 'standin', units: {} })
const projectId = projectArg ?? project.projectId

if (!projectId) {
  const list = await units(null)
  const counts = new Map()
  for (const u of list) counts.set(u.project_id, (counts.get(u.project_id) ?? 0) + 1)
  console.log('Projects this key can see (id: homes). Run again with the right id as the 2nd argument:')
  for (const [id, n] of counts) console.log(`  ${id}: ${n}`)
  process.exit(0)
}

const list = await units(projectId)
const byCode = new Map(list.map((u) => [String(u.unit_code).replace(strip, ''), u]))
project.projectId = projectId
const missing = []
for (const r of residences) {
  const u = byCode.get(String(r.code))
  project.units[r.code] = u ? u.id : null
  if (!u) missing.push(r.code)
}
writeFileSync('content/stega.json', JSON.stringify(file, null, 2) + '\n')
console.log(`Linked ${residences.length - missing.length} of ${residences.length} residences of ${slug} to Stega project ${projectId}.`)
if (missing.length) console.log('Not found in Stega:', missing.join(', '))
const extra = list.filter((u) => !residences.some((r) => String(r.code) === String(u.unit_code).replace(strip, ''))).map((u) => u.unit_code)
if (extra.length) console.log('In Stega but not on the site:', extra.join(', '))
