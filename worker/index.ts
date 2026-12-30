// The only server code on the site: POST /api/enquire and GET /api/homes.
// Every enquiry is saved to D1 first (so none is lost), then emailed to the
// team when the email binding is switched on, and sent on to Cavo Sol's CRM in
// Stega when the Stega secrets are set. Once an hour whatever did not go
// through is sent again. Everything else is static and served from ./out by
// the assets binding.
//
// Stega (Cavo Sol's own platform, its technology partner) is OFF until both are set:
//   wrangler secret put STEGA_API_KEY      (a Stega CRM API key, scopes leads:write + units:read)
//   STEGA_API_BASE var                     (Stega's site origin, e.g. https://<stega host>)
// With either missing, enquiries stay in D1 + email only and /api/homes answers 404.

import { CONSENT_TEXT } from '../src/lib/consent'
import { stegaBuyerLinks, stegaParcelId, stegaProject, stegaProjectId, stegaUnitId } from '../src/lib/stega'

type Email = { send(m: Record<string, unknown>): Promise<{ messageId: string }> }
type Env = {
  ASSETS: { fetch(r: Request): Promise<Response> }
  D1: D1Database
  EMAIL?: Email
  SITE_URL: string
  MAIL_FROM: string
  MAIL_TO: string
  STEGA_API_BASE?: string
  STEGA_API_KEY?: string
  /** A Stega Trust API key (a separate key from the CRM one), for the "Verified by Stega" line. */
  STEGA_TRUST_KEY?: string
}

const FIELDS = ['name', 'email', 'phone', 'via', 'interest', 'residence', 'message', 'page', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const
type Field = (typeof FIELDS)[number]
const MAX: Partial<Record<Field, number>> = { name: 120, email: 200, phone: 40, message: 4000, page: 500 }

const ENQUIRIES = `CREATE TABLE IF NOT EXISTS enquiries (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, name TEXT, email TEXT, phone TEXT, via TEXT, interest TEXT, residence TEXT, message TEXT, page TEXT, utm TEXT, country TEXT, emailed INTEGER DEFAULT 0)`
const STEGA_LEADS = `CREATE TABLE IF NOT EXISTS stega_leads (enquiry_id TEXT PRIMARY KEY, sent_at TEXT NOT NULL, status INTEGER, lead_id TEXT, error TEXT)`

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

async function read(req: Request): Promise<Record<string, string>> {
  const t = req.headers.get('content-type') ?? ''
  if (t.includes('application/json')) return (await req.json()) as Record<string, string>
  const f = await req.formData()
  const o: Record<string, string> = {}
  f.forEach((v, k) => typeof v === 'string' && (o[k] = v))
  return o
}

async function enquire(req: Request, env: Env, ctx: ExecutionContext) {
  // only from our own pages
  const origin = req.headers.get('origin')
  if (origin && new URL(origin).host !== new URL(req.url).host && origin !== env.SITE_URL) return json({ ok: false, error: 'origin' }, 403)
  let raw: Record<string, string>
  try {
    raw = await read(req)
  } catch {
    return json({ ok: false, error: 'We could not read the form. Try again.' }, 400)
  }
  // honeypot: bots fill the hidden "website" field; pretend it worked
  if ((raw.website ?? '').trim()) return json({ ok: true })
  const d = {} as Record<Field, string>
  for (const k of FIELDS) d[k] = String(raw[k] ?? '').trim().slice(0, MAX[k] ?? 200)
  if (!d.name) return json({ ok: false, field: 'name', error: 'Add your name so we know who to reply to.' }, 422)
  if (!/^\S+@\S+\.\S+$/.test(d.email)) return json({ ok: false, field: 'email', error: 'Add an email like name@example.com.' }, 422)
  // the form's checkbox sends value="yes"; JSON clients may send true
  const consent = String(raw.consent ?? '').toLowerCase()
  if (!['yes', 'on', 'true', '1'].includes(consent)) return json({ ok: false, field: 'consent', error: 'Tick the box so we can contact you.' }, 422)

  const id = crypto.randomUUID()
  const at = new Date().toISOString()
  await env.D1.prepare(ENQUIRIES).run()
  const utm = JSON.stringify(Object.fromEntries(FIELDS.filter((k) => k.startsWith('utm_') && d[k]).map((k) => [k, d[k]])))
  const country = (req as Request & { cf?: { country?: string } }).cf?.country ?? ''
  await env.D1.prepare(`INSERT INTO enquiries (id, created_at, name, email, phone, via, interest, residence, message, page, utm, country) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(id, at, d.name, d.email, d.phone, d.via, d.interest, d.residence, d.message, d.page, utm, country)
    .run()

  // the alert and Stega run on their own: if one fails, the enquiry is still saved and the other still goes out
  if (env.EMAIL) ctx.waitUntil(alertTeam(env.EMAIL, env, id, d, country).catch((e) => console.error('enquiry email failed', id, e)))
  const stega = stegaEnv(env)
  if (stega) ctx.waitUntil(toStega(stega, env, id, at, d, String(raw.language ?? '')).catch((e) => console.error('stega lead failed', id, e)))
  return json({ ok: true, id })
}

/** The alert to the team for one enquiry. Pressing reply answers the visitor. `late` is when a delayed one came in. */
async function alertTeam(mail: Email, env: Env, id: string, d: Record<Field, string>, country: string, late = '') {
  const line = (s: string) => s.replace(/\s+/g, ' ') // a subject or a name must stay on one line
  const rows: [string, string][] = [
    ['Received', late && new Date(late).toLocaleString('en-GB', { timeZone: 'Asia/Nicosia', dateStyle: 'long', timeStyle: 'short' })],
    ['Name', d.name],
    ['Email', d.email],
    ['Phone', d.phone],
    ['Reply by', d.via],
    ['Interested in', d.interest],
    ['Residence', d.residence],
    ['Message', d.message],
    ['Sent from', d.page],
    ['Country', country],
  ].filter((r): r is [string, string] => !!r[1])
  const about = d.residence || d.interest
  const subject = line(`New enquiry: ${d.name}${about ? ', ' + about : ''}`)
  const hint = late ? `Write to ${line(d.email)} to answer ${line(d.name)}.` : `Reply to this email to answer ${line(d.name)}.`
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${hint}`
  const html = `<table style="font:15px/1.5 system-ui,sans-serif;border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="padding:6px 16px 6px 0;color:#777;vertical-align:top">${k}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join('')}</table><p style="font:15px/1.5 system-ui,sans-serif">${esc(hint)}</p>`
  const letter = { from: { email: env.MAIL_FROM, name: 'Cavo Sol website' }, to: env.MAIL_TO, subject, text, html }
  const send = async (m: Record<string, unknown>) => mail.send(m)
  const sent = send({ ...letter, replyTo: { email: d.email, name: line(d.name) } })
  // perhaps the first try failed because the mail service takes no replies to such an address: then it goes without
  await (late ? sent.catch(() => send(letter)) : sent)
  await env.D1.prepare('UPDATE enquiries SET emailed = 1 WHERE id = ?').bind(id).run()
}

// ---------------------------------------------------------------- Stega

type StegaEnv = { base: string; key: string }

function stegaEnv(env: Env): StegaEnv | null {
  const base = (env.STEGA_API_BASE ?? '').trim().replace(/\/+$/, '')
  const key = (env.STEGA_API_KEY ?? '').trim()
  if (!/^https:\/\/[a-z0-9.-]+(:\d{1,5})?$/.test(base) || !/^stega_[A-Za-z0-9]+_[A-Za-z0-9_-]+$/.test(key)) return null
  return { base, key }
}

/** The site project slug for the enquiry's project name or residence (residence values look like "sol-marina:101" or a plain code). */
function projectFor(d: Record<Field, string>): { slug: string | null; code: string | null } {
  const [a, b] = d.residence.includes(':') ? d.residence.split(':', 2) : [null, d.residence || null]
  if (a && stegaProject(a)) return { slug: a, code: b ?? null }
  const byName = d.interest.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  if (stegaProject(byName)) return { slug: byName, code: b ?? null }
  return { slug: null, code: b ?? null }
}

async function toStega(stega: StegaEnv, env: Env, id: string, at: string, d: Record<Field, string>, language: string) {
  await env.D1.prepare(STEGA_LEADS).run()
  const { slug, code } = projectFor(d)
  const projectId = slug ? stegaProjectId(slug) : null
  const unitId = slug && code && projectId ? stegaUnitId(slug, code) : null
  const extra = [
    d.via && `Reply by: ${d.via}`,
    d.interest && `Interested in: ${d.interest}`,
    d.residence && `Residence: ${d.residence}`,
    d.page && `Sent from: ${d.page}`,
  ].filter(Boolean)
  const utm = Object.fromEntries((['source', 'medium', 'campaign', 'content', 'term'] as const).filter((k) => d[`utm_${k}`]).map((k) => [k, d[`utm_${k}`]]))
  const body: Record<string, unknown> = {
    name: d.name,
    email: d.email,
    message: [d.message, extra.length ? '\n---\n' + extra.join('\n') : ''].join('').trim() || null,
    language: /^[a-z]{2}$/i.test(language) ? language.toLowerCase().slice(0, 2) : 'en',
    consent: { text: CONSENT_TEXT, given_at: at },
    ...(projectId ? { project_id: projectId } : {}),
    ...(unitId ? { unit_ids: [unitId] } : {}),
    ...(Object.keys(utm).length ? { utm } : {}),
  }
  if (d.phone) body.phone = d.phone
  // the enquiry id is the Idempotency-Key, so a retried send never makes a second lead in Stega
  const post = (b: Record<string, unknown>, idem: string) =>
    fetch(`${stega.base}/api/crm/v1/leads`, {
      method: 'POST',
      headers: { authorization: `Bearer ${stega.key}`, 'content-type': 'application/json', 'idempotency-key': idem },
      body: JSON.stringify(b),
    })
  let res = await post(body, id)
  let reply = (await res.json().catch(() => ({}))) as { data?: { id?: string }; id?: string; error?: { code?: string; fields?: Record<string, string> } }
  // Stega refuses a phone number it cannot read; keep the lead and put the number in the message instead
  if (res.status === 422 && reply.error?.fields?.phone && body.phone) {
    const { phone, ...rest } = body
    rest.message = `${rest.message ?? ''}\nPhone (as typed): ${phone}`.trim()
    res = await post(rest, `${id}-np`) // a different body needs its own key
    reply = (await res.json().catch(() => ({}))) as typeof reply
  }
  const leadId = reply.data?.id ?? reply.id ?? null
  await env.D1.prepare(`INSERT OR REPLACE INTO stega_leads (enquiry_id, sent_at, status, lead_id, error) VALUES (?,?,?,?,?)`)
    .bind(id, new Date().toISOString(), res.status, leadId, res.ok ? null : (reply.error?.code ?? 'http_' + res.status))
    .run()
  if (!res.ok) console.error('stega lead refused', id, res.status, reply.error?.code)
  return res.ok
}

// ---------------------------------------------------------------- what did not go through

/**
 * Once an hour (`triggers` in wrangler.jsonc): an enquiry whose alert or whose lead did not go through is sent again, until it
 * does or is two weeks old. The mail service or Stega may be down for a while, and without this such an enquiry would stay
 * unseen in the database.
 */
async function sendAgain(env: Env) {
  await env.D1.batch([env.D1.prepare(ENQUIRIES), env.D1.prepare(STEGA_LEADS)])
  // Ten minutes leave the first try time to end. Previews write into the same table: only the live pages count.
  const open = (what: string) =>
    env.D1.prepare(
      `SELECT e.* FROM enquiries e LEFT JOIN stega_leads l ON l.enquiry_id = e.id WHERE e.created_at > ? AND e.created_at < ? AND e.page LIKE ? AND ${what} ORDER BY l.sent_at, e.created_at LIMIT 10`,
    )
      .bind(new Date(Date.now() - 14 * 864e5).toISOString(), new Date(Date.now() - 6e5).toISOString(), `${env.SITE_URL}/%`)
      .all<Record<string, string>>()
  // the form's fields again, out of the saved row
  const fields = (r: Record<string, string>) => {
    const utm = JSON.parse(r.utm || '{}') as Record<string, string>
    return Object.fromEntries(FIELDS.map((k) => [k, r[k] ?? utm[k] ?? ''])) as Record<Field, string>
  }

  if (env.EMAIL)
    for (const r of (await open('e.emailed = 0')).results)
      await alertTeam(env.EMAIL, env, r.id, fields(r), r.country, r.created_at).catch((e) => console.error('enquiry email failed again', r.id, e))

  const stega = stegaEnv(env)
  if (!stega) return
  // what Stega has read and refused (400, 409, 422) would only be refused again
  for (const r of (await open('(l.status IS NULL OR (l.status NOT BETWEEN 200 AND 299 AND l.status NOT IN (400, 409, 422)))')).results) {
    const language = new URL(r.page).pathname.match(/^\/(el|ru|ar)\//)?.[1] ?? 'en'
    const taken = await toStega(stega, env, r.id, r.created_at, fields(r), language).catch((e) => console.error('stega lead failed again', r.id, e))
    if (!taken) break // most likely still down: the others come first in the next hour
  }
}

/** GET /api/homes?project=<slug>: live status of each residence from Stega, by residence code. Ids and status only; cached 60 s. */
async function homes(req: Request, env: Env, ctx: ExecutionContext) {
  const stega = stegaEnv(env)
  const slug = new URL(req.url).searchParams.get('project') ?? ''
  const p = stegaProject(slug)
  const projectId = stegaProjectId(slug)
  if (!stega || !p || !projectId) return json({ ok: false, error: 'not found' }, 404)
  const cache = (caches as unknown as { default: Cache }).default
  const key = new Request(`${new URL(req.url).origin}/api/homes?project=${encodeURIComponent(slug)}`)
  const hit = await cache.match(key)
  if (hit) return hit
  const byId = new Map(Object.entries(p.units).filter((e): e is [string, string] => !!e[1]).map(([code, uid]) => [uid.toLowerCase(), code]))
  const out: Record<string, { status: string; changedAt: string | null }> = {}
  let cursor: string | null = null
  for (let page = 0; page < 10; page++) {
    const u = new URL(`${stega.base}/api/crm/v1/units`)
    u.searchParams.set('project_id', projectId)
    u.searchParams.set('limit', '100')
    if (cursor) u.searchParams.set('cursor', cursor)
    const res = await fetch(u, { headers: { authorization: `Bearer ${stega.key}` } })
    if (!res.ok) return json({ ok: false, error: 'stega ' + res.status }, 502)
    const r = (await res.json()) as { data?: Array<{ id: string; unit_code: string; status: string; published: boolean; status_changed_at: string | null }>; next_cursor?: string | null }
    for (const unit of r.data ?? []) {
      if (!unit.published) continue
      const code = byId.get(unit.id.toLowerCase()) ?? null
      if (code) out[code] = { status: unit.status, changedAt: unit.status_changed_at }
    }
    cursor = r.next_cursor ?? null
    if (!cursor) break
  }
  const res = Response.json({ ok: true, project: slug, homes: out, at: new Date().toISOString() }, { headers: { 'cache-control': 'public, max-age=60' } })
  ctx.waitUntil(cache.put(key, res.clone()))
  return res
}


/** Reuse an answer for a while (Cloudflare's edge cache), keyed by our own address. */
async function cached(req: Request, ctx: ExecutionContext, seconds: number, make: () => Promise<Response>): Promise<Response> {
  const cache = (caches as unknown as { default: Cache }).default
  const u = new URL(req.url)
  const key = new Request(u.origin + u.pathname + u.search)
  const hit = await cache.match(key)
  if (hit) return hit
  const res = await make()
  if (res.ok) {
    const copy = new Response(res.body, res)
    copy.headers.set('cache-control', `public, max-age=${seconds}`)
    ctx.waitUntil(cache.put(key, copy.clone()))
    return copy
  }
  return res
}

/**
 * GET /api/stega/links: which of Stega's buyer-service pages (content/stega.json buyerLinks) are live right now.
 * Stega answers 404 for a page it has switched off, so the site only ever links to pages that work. Cached 1 hour.
 */
async function stegaLinks(req: Request, env: Env, ctx: ExecutionContext) {
  const base = (env.STEGA_API_BASE ?? '').trim().replace(/\/+$/, '')
  if (!/^https:\/\/[a-z0-9.-]+(:\d{1,5})?$/.test(base)) return json({ ok: false, error: 'not found' }, 404)
  return cached(req, ctx, 3600, async () => {
    const links = await Promise.all(
      stegaBuyerLinks().map(async (l) => {
        try {
          const r = await fetch(base + l.path, { method: 'GET', redirect: 'manual', headers: { 'user-agent': 'cavo-sol-site link check' } })
          return r.status === 200 ? { key: l.key, label: l.label, url: base + l.path } : null
        } catch {
          return null
        }
      }),
    )
    return Response.json({ ok: true, links: links.filter(Boolean) })
  })
}

/**
 * GET /api/stega/verification?project=<slug>: "Verified by Stega" for the project's plot, from Stega's Trust API.
 * Answers verified:true ONLY for a staff-verified record (Stega's manual verification desk); a registry lookup alone is
 * never shown as verified. Status, date and confidence only: never a parcel number, title, owner or document. Cached 1 hour.
 */
async function stegaVerification(req: Request, env: Env, ctx: ExecutionContext) {
  const base = (env.STEGA_API_BASE ?? '').trim().replace(/\/+$/, '')
  const key = (env.STEGA_TRUST_KEY ?? '').trim()
  const slug = new URL(req.url).searchParams.get('project') ?? ''
  const parcel = stegaParcelId(slug)
  if (!/^https:\/\/[a-z0-9.-]+(:\d{1,5})?$/.test(base) || !key || !parcel) return json({ ok: false, error: 'not found' }, 404)
  return cached(req, ctx, 3600, async () => {
    const r = await fetch(`${base}/trust-api/v1/parcels/${parcel}/verification`, { headers: { authorization: `Bearer ${key}` } })
    if (!r.ok) return json({ ok: false, error: 'stega ' + r.status }, 502)
    const body = (await r.json().catch(() => ({}))) as { data?: { status?: string; as_of?: string; confidence?: string }; status?: string; as_of?: string; confidence?: string }
    const d = body.data ?? body
    const verified = d.status === 'verified' && (d.confidence === 'staff_verified' || d.confidence === 'reviewer_approved')
    return Response.json({ ok: true, project: slug, verified, asOf: verified && typeof d.as_of === 'string' ? d.as_of.slice(0, 10) : null })
  })
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext) {
    const { pathname } = new URL(req.url)
    if (pathname === '/api/enquire' || pathname === '/api/enquire/') {
      if (req.method !== 'POST') return json({ ok: false, error: 'POST only' }, 405)
      try {
        return await enquire(req, env, ctx)
      } catch (e) {
        console.error('enquiry failed', e)
        return json({ ok: false, error: 'Something went wrong on our side. Email us instead and we will reply within one working day.' }, 500)
      }
    }
    if (pathname === '/api/homes' || pathname === '/api/homes/') {
      if (req.method !== 'GET') return json({ ok: false, error: 'GET only' }, 405)
      try {
        return await homes(req, env, ctx)
      } catch (e) {
        console.error('homes failed', e)
        return json({ ok: false, error: 'unavailable' }, 502)
      }
    }
    if (pathname === '/api/stega/links' || pathname === '/api/stega/verification') {
      if (req.method !== 'GET') return json({ ok: false, error: 'GET only' }, 405)
      try {
        return pathname === '/api/stega/links' ? await stegaLinks(req, env, ctx) : await stegaVerification(req, env, ctx)
      } catch (e) {
        console.error('stega read failed', pathname, e)
        return json({ ok: false, error: 'unavailable' }, 502)
      }
    }
    if (pathname.startsWith('/api/')) return json({ ok: false, error: 'not found' }, 404)
    return env.ASSETS.fetch(req)
  },
  scheduled: (_, env) => sendAgain(env),
} satisfies ExportedHandler<Env>
