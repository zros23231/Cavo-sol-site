// The only server code on the site: POST /api/enquire.
// Every enquiry is saved to D1 first (so none is lost), then emailed to the
// team when the email binding is switched on. Everything else is static and
// served from ./out by the assets binding.

type Email = { send(m: Record<string, unknown>): Promise<{ messageId: string }> }
type Env = {
  ASSETS: { fetch(r: Request): Promise<Response> }
  D1: D1Database
  EMAIL?: Email
  SITE_URL: string
  MAIL_FROM: string
  MAIL_TO: string
}

const FIELDS = ['name', 'email', 'phone', 'via', 'interest', 'residence', 'message', 'page', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const
type Field = (typeof FIELDS)[number]
const MAX: Partial<Record<Field, number>> = { name: 120, email: 200, phone: 40, message: 4000, page: 500 }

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
  await env.D1.prepare(
    `CREATE TABLE IF NOT EXISTS enquiries (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, name TEXT, email TEXT, phone TEXT, via TEXT, interest TEXT, residence TEXT, message TEXT, page TEXT, utm TEXT, country TEXT, emailed INTEGER DEFAULT 0)`,
  ).run()
  const utm = JSON.stringify(Object.fromEntries(FIELDS.filter((k) => k.startsWith('utm_') && d[k]).map((k) => [k, d[k]])))
  const country = (req as Request & { cf?: { country?: string } }).cf?.country ?? ''
  await env.D1.prepare(`INSERT INTO enquiries (id, created_at, name, email, phone, via, interest, residence, message, page, utm, country) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(id, at, d.name, d.email, d.phone, d.via, d.interest, d.residence, d.message, d.page, utm, country)
    .run()

  if (env.EMAIL) {
    const rows: [string, string][] = [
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
    const subject = `New enquiry: ${d.name}${d.residence ? ', ' + d.residence : d.interest ? ', ' + d.interest : ''}`
    const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n')
    const html = `<table style="font:15px/1.5 system-ui,sans-serif;border-collapse:collapse">${rows
      .map(([k, v]) => `<tr><td style="padding:6px 16px 6px 0;color:#777;vertical-align:top">${k}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`)
      .join('')}</table>`
    ctx.waitUntil(
      env.EMAIL.send({ from: { email: env.MAIL_FROM, name: 'Cavo Sol website' }, to: env.MAIL_TO, replyTo: { email: d.email, name: d.name }, subject, text, html })
        .then(() => env.D1.prepare('UPDATE enquiries SET emailed = 1 WHERE id = ?').bind(id).run())
        .catch((e) => console.error('enquiry email failed', id, e)),
    )
  }
  return json({ ok: true, id })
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
    if (pathname.startsWith('/api/')) return json({ ok: false, error: 'not found' }, 404)
    return env.ASSETS.fetch(req)
  },
} satisfies ExportedHandler<Env>
