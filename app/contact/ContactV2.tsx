'use client'

// Contact, iteration 2. Learned from a stepped enquiry flow (Ashish Tewari's
// contact page): a short promise on the left with the direct email, and on the
// right a four-step card (what you need, scope, about you, check and send) that
// ends with a review you can edit. Below it, what happens after you send.
// In the prototype it doesn't send; on the live site it posts to an API route.

import { useEffect, useRef, useState, type ReactNode } from 'react'
import SiteNav from '@/app/components/SiteNav'
import SiteFooter from '@/app/components/SiteFooter'
import SocialRail from '@/app/components/SocialRail'
import AskBox from '@/app/components/AskBox'

const EMAIL = 'dhairyanarang077@gmail.com'

const SERVICES = [
  { id: 'product', t: 'Product design', d: 'Flows, screens and a clickable prototype for an app or SaaS.' },
  { id: 'build', t: 'Design and build', d: 'I design it, then build a working version with Claude Code.' },
  { id: 'redesign', t: 'Redesign', d: 'Make an existing product clearer and easier to use.' },
  { id: 'system', t: 'Design system', d: 'Components and rules that keep a growing product consistent.' },
  { id: 'ai', t: 'AI features', d: 'AI workflows and features people understand and trust.' },
]
const TYPES = [
  { t: 'A new product', d: 'From an idea or a rough sketch' },
  { t: 'An existing product', d: 'Already live, needs to get better' },
  { t: 'One feature or flow', d: 'A focused piece of a bigger product' },
  { t: 'Not sure yet', d: 'I’ll suggest a scope' },
]
const BUDGET = ['Under $2k', '$2k to $5k', '$5k to $10k', 'Over $10k']
const WHEN = ['As soon as possible', 'In 1 to 3 months', 'Just planning ahead']
const STEPS = ['Services', 'Scope', 'Details', 'Review']
const NEXT = [
  { when: 'Within a day or two', t: 'A reply from me', d: 'Not an autoresponder. I read every message myself and reply by email with a few questions.' },
  { when: 'The same week', t: 'A short call', d: 'We talk through the product, who it’s for and what you need. Bring whoever decides.' },
  { when: 'After the call', t: 'A clear plan', d: 'Scope, timeline and price in plain words. If I’m not the right fit, I’ll say so.' },
]

type Form = { services: string[]; type: string; budget: string; when: string; name: string; email: string; link: string; note: string }
const EMPTY: Form = { services: [], type: '', budget: '', when: '', name: '', email: '', link: '', note: '' }
const okEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

function Arrow() {
  return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
}
function Check() {
  return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
}

function Pill({ on, children, onClick }: { on: boolean; children: ReactNode; onClick: () => void }) {
  return <button type="button" className={`cq-pill${on ? ' on' : ''}`} aria-pressed={on} onClick={onClick}><i>{on && <Check />}</i>{children}</button>
}

export default function ContactV2() {
  const [f, setF] = useState<Form>(EMPTY)
  const [step, setStep] = useState(0)
  const [tried, setTried] = useState(false)
  const [open, setOpen] = useState(false)
  const [phase, setPhase] = useState<'form' | 'sending' | 'sent' | 'failed'>('form')
  const [copied, setCopied] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const hp = useRef<HTMLInputElement>(null) // spam trap: hidden from people, bots fill it
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF(s => ({ ...s, [k]: v }))
  const toggle = (id: string) => set('services', f.services.includes(id) ? f.services.filter(x => x !== id) : [...f.services, id])

  // what each step needs before Continue
  const need = [
    f.services.length ? '' : 'Pick at least one.',
    '',
    !f.name.trim() ? 'Add your name.' : !okEmail(f.email) ? 'Add an email I can reply to.' : '',
    '',
  ]
  const go = (n: number) => { setStep(n); setTried(false); setOpen(false); body.current?.focus({ preventScroll: true }) }
  const next = () => { if (need[step]) { setTried(true); return } if (step < 3) go(step + 1); else send() }
  const send = async () => {
    setPhase('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...f,
          services: f.services.map(id => SERVICES.find(s => s.id === id)?.t ?? id),
          website: hp.current?.value ?? '',
        }),
      })
      setPhase(res.ok ? 'sent' : 'failed')
    } catch {
      setPhase('failed')
    }
  }

  useEffect(() => {
    const demo = () => { setF({ ...EMPTY, services: ['product', 'build'], type: TYPES[0].t, budget: BUDGET[1], when: WHEN[0], name: 'Priya Mehta', email: 'priya@example.com' }); setPhase('sent') }
    const reset = () => { setF(EMPTY); setStep(0); setTried(false); setPhase('form') }
    window.addEventListener('proto:form-success', demo); window.addEventListener('proto:form-reset', reset)
    return () => { window.removeEventListener('proto:form-success', demo); window.removeEventListener('proto:form-reset', reset) }
  }, [])

  // the "what happens next" line fills as you scroll past it
  useEffect(() => {
    const el = root.current!
    let raf = 0
    const frame = () => {
      raf = 0
      const tl = el.querySelector<HTMLElement>('.cq-tl')
      if (!tl) return
      const r = tl.getBoundingClientRect()
      const k = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height))
      tl.style.setProperty('--k', k.toFixed(3))
      tl.querySelectorAll<HTMLElement>('li').forEach((li, i, all) => li.classList.toggle('on', k >= i / all.length + 0.02))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(frame) }
    frame(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.15 })
    el.querySelectorAll('.cq-rv').forEach(n => io.observe(n))
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); io.disconnect() }
  }, [])

  const copy = () => { navigator.clipboard?.writeText(EMAIL).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1600) }
  const svcNames = SERVICES.filter(s => f.services.includes(s.id)).map(s => s.t).join(', ')
  const first = f.name.trim().split(/\s+/)[0]

  const review: [string, ReactNode, number][] = [
    ['Services', svcNames || '—', 0],
    ['Project', f.type || '—', 1],
    ['Budget', f.budget || '—', 1],
    ['Timeline', f.when || '—', 1],
    ['From', <>{f.name}<br />{f.email}{f.link && <><br />{f.link}</>}</>, 2],
    ['Message', f.note || '—', 2],
  ]

  return (
    <div className="wk-root cq-root" ref={root}>
      <div className="wk-frame" aria-hidden="true" />
      <SiteNav active="contact" />

      <section className="cq-hero">
        <div className="cq-intro">
          <h1>Tell me about the project</h1>
          <p className="cq-lead">Four short steps, about two minutes. I read every message myself and reply within a day or two.</p>
          <div className="cq-mail">
            <span className="cq-mono">Email</span>
            <button className="cq-addr" onClick={copy} title="Copy email">{EMAIL}<span className={`cq-copied${copied ? ' on' : ''}`}>{copied ? 'Copied' : 'Copy'}</span></button>
          </div>
          <dl className="cq-facts">
            <div><dt className="cq-mono">Where</dt><dd>Delhi, working with clients worldwide</dd></div>
            <div><dt className="cq-mono">Reply</dt><dd>By email, within a day or two</dd></div>
            <div><dt className="cq-mono">Now</dt><dd><span className="cq-live" aria-hidden="true" />Taking on a few projects alongside my role</dd></div>
          </dl>
        </div>

        <div className="cq-card">
          {phase === 'sent' ? (
            <div className="cq-done" role="status">
              <span className="cq-tick"><Check /></span>
              <h2>Thanks{first ? `, ${first}` : ''}. It’s on its way.</h2>
              <p>I’ll reply to {f.email || 'your email'} within a day or two. If it’s urgent, write to {EMAIL}.</p>
              <button className="cq-ghost" onClick={() => { setF(EMPTY); setStep(0); setPhase('form') }}>Send another</button>
            </div>
          ) : (<>
            <ol className="cq-steps" style={{ ['--s' as string]: step }}>
              {STEPS.map((s, i) => (
                <li key={s} className={i === step ? 'on' : i < step ? 'done' : ''}>
                  <button type="button" disabled={i > step} onClick={() => i < step && go(i)}><span className="cq-mono">{String(i + 1).padStart(2, '0')}</span>{s}</button>
                </li>
              ))}
              <i className="cq-bar" aria-hidden="true" />
            </ol>

            <div className="cq-body" ref={body} tabIndex={-1} key={step}>
              {step === 0 && <>
                <h2>What do you need?</h2>
                <p className="cq-sub">Choose as many as apply.</p>
                <div className="cq-opts">
                  {SERVICES.map(s => (
                    <button type="button" key={s.id} className={`cq-opt${f.services.includes(s.id) ? ' on' : ''}`} aria-pressed={f.services.includes(s.id)} onClick={() => toggle(s.id)}>
                      <i className="cq-box">{f.services.includes(s.id) && <Check />}</i>
                      <b>{s.t}</b><span>{s.d}</span>
                    </button>
                  ))}
                </div>
              </>}

              {step === 1 && <>
                <h2>Scope and timing</h2>
                <p className="cq-sub">A rough idea is fine. Everything gets a clear plan after the first call.</p>
                <label className="cq-lab">Project</label>
                <div className={`cq-select${open ? ' open' : ''}`}>
                  <button type="button" className="cq-sel" aria-expanded={open} onClick={() => setOpen(o => !o)}>
                    {f.type ? <span><b>{f.type}</b><small>{TYPES.find(t => t.t === f.type)?.d}</small></span> : <span className="ph">Choose a project type</span>}
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
                  </button>
                  {open && <div className="cq-menu" role="listbox">
                    {TYPES.map(t => (
                      <button type="button" role="option" aria-selected={f.type === t.t} key={t.t} className={f.type === t.t ? 'on' : ''} onClick={() => { set('type', t.t); setOpen(false) }}>
                        <i className="cq-dot" /><span><b>{t.t}</b><small>{t.d}</small></span>
                      </button>
                    ))}
                  </div>}
                </div>
                <label className="cq-lab">Budget</label>
                <div className="cq-pills">{BUDGET.map(b => <Pill key={b} on={f.budget === b} onClick={() => set('budget', b)}>{b}</Pill>)}</div>
                <label className="cq-lab">Timeline</label>
                <div className="cq-pills">{WHEN.map(w => <Pill key={w} on={f.when === w} onClick={() => set('when', w)}>{w}</Pill>)}</div>
              </>}

              {step === 2 && <>
                <h2>About you</h2>
                <p className="cq-sub">So I know who to reply to. Fields marked optional can be left blank.</p>
                <div className="cq-grid">
                  <label className="cq-field"><span className="cq-lab">Name</span>
                    <input value={f.name} onChange={e => set('name', e.target.value)} autoComplete="name" aria-invalid={tried && !f.name.trim()} className={tried && !f.name.trim() ? 'bad' : ''} /></label>
                  <label className="cq-field"><span className="cq-lab">Email</span>
                    <input type="email" value={f.email} onChange={e => set('email', e.target.value)} autoComplete="email" aria-invalid={tried && !okEmail(f.email)} className={tried && !!f.name.trim() && !okEmail(f.email) ? 'bad' : ''} /></label>
                  <label className="cq-field wide"><span className="cq-lab">Company or a link <em>optional</em></span>
                    <input value={f.link} onChange={e => set('link', e.target.value)} placeholder="yourcompany.com" /></label>
                  <label className="cq-field wide"><span className="cq-lab">What’s prompting the project? <em>optional</em></span>
                    <textarea rows={4} value={f.note} onChange={e => set('note', e.target.value)} placeholder="What’s not working today, and what would a good result look like?" /></label>
                </div>
              </>}

              {step === 3 && <>
                <h2>Check and send</h2>
                <p className="cq-sub">Here is what I’ll receive. Change anything before you send it.</p>
                <dl className="cq-review">
                  {review.map(([k, v, s]) => (
                    <div key={k}><dt className="cq-mono">{k}</dt><dd>{v}</dd><button type="button" onClick={() => go(s)}>Edit</button></div>
                  ))}
                </dl>
                <p className="cq-small">I use these details only to reply to you.</p>
                {phase === 'failed' && <p className="cq-err" role="alert">That didn’t send. Try again, or email me at {EMAIL}.</p>}
              </>}
            </div>

            <input ref={hp} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />
            <div className="cq-foot">
              {step > 0 ? <button type="button" className="cq-back" onClick={() => go(step - 1)}><span><Arrow /></span>Back</button> : <span />}
              <div className="cq-foot-r">
                {tried && need[step] ? <span className="cq-need" role="alert">{need[step]}</span> : <span className="cq-mono">Step {step + 1} of 4</span>}
                <button type="button" className={`cq-next${step === 3 ? ' send' : ''}`} onClick={next} disabled={phase === 'sending'}>
                  {phase === 'sending' ? <>Sending<i className="cq-spin" /></> : <>{step === 3 ? 'Send enquiry' : 'Continue'}<span><Arrow /></span></>}
                </button>
              </div>
            </div>
          </>)}
        </div>
      </section>

      <section className="cq-next-sec">
        <div className="cq-photo cq-rv"><img src="/contact/working.webp" alt="Dhairya at his desk, laughing at something on his laptop" loading="lazy" /></div>
        <div className="cq-after">
          <h2 className="cq-rv">What happens next</h2>
          <ol className="cq-tl">
            {NEXT.map(n => (
              <li key={n.t}><span className="cq-mono">{n.when}</span><b>{n.t}</b><p>{n.d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <SiteFooter />
      <SocialRail />
      <AskBox />
    </div>
  )
}
