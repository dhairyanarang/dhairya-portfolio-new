import { NextResponse } from 'next/server'

// Contact form. Runs on the server only; RESEND_API_KEY lives in Vercel and never
// reaches the browser. Until dhairya.work is verified in Resend, mail goes out from
// Resend's shared address and can only be delivered to the account owner's inbox,
// which is exactly where enquiries should land. Reply-To is the visitor.
export const runtime = 'nodejs'

const RESEND_URL = 'https://api.resend.com'
const TO = 'dhairyanarang077@gmail.com'
const FROM = 'dhairya.work <onboarding@resend.dev>'

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const okEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

// GET /api/contact?check=1 : a setup check that sends nothing. It tells us whether
// the key is present and whether Resend accepts it. A "sending access" key is
// refused on the domains list with restricted_api_key, which still proves it is a
// real key; a wrong key comes back as an invalid key instead.
export async function GET(req: Request) {
  if (new URL(req.url).searchParams.get('check') !== '1') return NextResponse.json({ ok: true })
  const key = process.env.RESEND_API_KEY
  if (!key) return NextResponse.json({ configured: false })
  const r = await fetch(`${RESEND_URL}/domains`, { headers: { Authorization: `Bearer ${key}` } })
  const body = await r.json().catch(() => ({}))
  const name = (body as { name?: string }).name
  const valid = r.ok || name === 'restricted_api_key'
  return NextResponse.json({ configured: true, keyValid: valid, resendStatus: r.status, resendError: valid ? null : name ?? null })
}

export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY
  if (!key) return NextResponse.json({ error: 'Email is not configured.' }, { status: 500 })

  let b: Record<string, unknown>
  try { b = await req.json() } catch { return NextResponse.json({ error: 'Bad request.' }, { status: 400 }) }

  // Honeypot: a hidden field people never see. Bots fill it; pretend it worked.
  if (clean(b.website, 200)) return NextResponse.json({ ok: true })

  const name = clean(b.name, 120)
  const email = clean(b.email, 200)
  const services = Array.isArray(b.services) ? b.services.filter(s => typeof s === 'string').slice(0, 8).map(s => (s as string).slice(0, 60)) : []
  const type = clean(b.type, 80)
  const budget = clean(b.budget, 40)
  const when = clean(b.when, 60)
  const link = clean(b.link, 300)
  const note = clean(b.note, 5000)
  if (!name || !okEmail(email)) return NextResponse.json({ error: 'Name and a valid email are needed.' }, { status: 400 })

  const rows: [string, string][] = [
    ['Name', name], ['Email', email], ['Needs', services.join(', ')], ['Project', type],
    ['Budget', budget], ['Timeline', when], ['Link', link], ['Message', note],
  ]
  const shown = rows.filter(([, v]) => v)
  const text = shown.map(([k, v]) => `${k}: ${v}`).join('\n')
  const html = `<div style="font:15px/1.5 -apple-system,Segoe UI,sans-serif;color:#0E2244">
<h2 style="margin:0 0 16px;font-size:18px">New enquiry from dhairya.work</h2>
<table style="border-collapse:collapse">${shown.map(([k, v]) =>
    `<tr><td style="padding:6px 16px 6px 0;color:#6B7280;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>
<p style="margin-top:20px;color:#6B7280;font-size:13px">Hit reply to answer ${esc(name)} directly.</p></div>`

  const r = await fetch(`${RESEND_URL}/emails`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject: `New enquiry: ${name}${budget ? ` (${budget})` : ''}`, text, html }),
  })
  if (!r.ok) {
    const err = await r.json().catch(() => ({}))
    console.error('contact: resend refused', r.status, (err as { name?: string }).name)
    return NextResponse.json({ error: 'Could not send.' }, { status: 502 })
  }
  return NextResponse.json({ ok: true })
}
