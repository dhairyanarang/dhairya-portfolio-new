'use client'

// Contact, iteration 4 (lab). Iteration 3 (ContactV3, kept and still live) with
// one question per screen where a single tap answers it: project type, budget and
// timeline move on as soon as you pick. Only the multi-select and the typing step
// keep a button, and it shows once something is filled. Back is always there, and
// Edit from the review returns to the review. The calendar shows a skeleton of
// itself while it loads. /contact#book opens straight on "Book a call".

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { BOOKING, bookingSrc } from '@/app/lib/booking'
import SiteNav from '@/app/components/SiteNav'
import SiteFooter from '@/app/components/SiteFooter'
import SocialRail from '@/app/components/SocialRail'
import AskBox from '@/app/components/AskBox'
import { IS_LAB } from '@/app/lib/lab'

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
const STEPS = ['Services', 'Project', 'Budget', 'Timeline', 'About you', 'Review']
const LAST = STEPS.length - 1

type Form = { services: string[]; type: string; budget: string; when: string; name: string; email: string; link: string; note: string }
const EMPTY: Form = { services: [], type: '', budget: '', when: '', name: '', email: '', link: '', note: '' }
const okEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

function Arrow() {
  return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
}
function Check() {
  return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
}

function Choice({ on, onClick, t, d }: { on: boolean; onClick: () => void; t: string; d?: string }) {
  return (
    <button type="button" className={`cq4-choice${on ? ' on' : ''}`} aria-pressed={on} onClick={onClick}>
      <i className="cq4-radio" aria-hidden="true" />
      <span><b>{t}</b>{d && <small>{d}</small>}</span>
      <svg className="cq4-go" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
    </button>
  )
}

function Pill({ on, children, onClick }: { on: boolean; children: ReactNode; onClick: () => void }) {
  return <button type="button" className={`cq-pill${on ? ' on' : ''}`} aria-pressed={on} onClick={onClick}><i>{on && <Check />}</i>{children}</button>
}

export default function ContactV4() {
  const [f, setF] = useState<Form>(EMPTY)
  const [step, setStep] = useState(0)
  const [tried, setTried] = useState(false)
  const [open, setOpen] = useState(false)
  const [phase, setPhase] = useState<'form' | 'sending' | 'sent' | 'failed'>('form')
  const [copied, setCopied] = useState(false)
  const [mode, setModeState] = useState<'message' | 'call'>('message')
  const [back, setBack] = useState(false)        // came here from the review's Edit
  const [pending, setPending] = useState(false)  // a one-tap answer is about to move on
  // /contact#book opens on the calendar
  useEffect(() => {
    const check = () => { if (location.hash === '#book') setModeState('call') }
    check(); addEventListener('hashchange', check)
    return () => removeEventListener('hashchange', check)
  }, [])
  // Switching between "Send a message" and "Book a call" morphs the card: it grows (or
  // shrinks) to its new size and place while the old content fades out and the new fades in,
  // and the intro slides away (or back). Uses the View Transitions API where the browser has
  // it (Chrome, Edge, Safari 18+); elsewhere, or with reduced motion, it switches instantly.
  const setMode = (m: 'message' | 'call') => {
    if (m === mode) return
    const html = document.documentElement
    const vt = (document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } }).startViewTransition
    if (!vt || matchMedia('(prefers-reduced-motion: reduce)').matches || html.classList.contains('cq3-vtx')) { setModeState(m); return }
    html.classList.add('cq3-vtx', m === 'call' ? 'cq3-to-call' : 'cq3-to-msg')
    const t = vt.call(document, () => { flushSync(() => setModeState(m)) })
    t.finished.finally(() => html.classList.remove('cq3-vtx', 'cq3-to-call', 'cq3-to-msg'))
  }
  const root = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const hp = useRef<HTMLInputElement>(null) // spam trap: hidden from people, bots fill it
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF(s => ({ ...s, [k]: v }))
  const toggle = (id: string) => set('services', f.services.includes(id) ? f.services.filter(x => x !== id) : [...f.services, id])

  // what each step needs before Continue
  const need = [
    f.services.length ? '' : 'Pick at least one.',
    f.type ? '' : 'Pick one.',
    f.budget ? '' : 'Pick one.',
    f.when ? '' : 'Pick one.',
    !f.name.trim() ? 'Add your name.' : !okEmail(f.email) ? 'Add an email I can reply to.' : '',
    '',
  ]
  const go = (n: number) => { setStep(n); setTried(false); setOpen(false); setPending(false); body.current?.focus({ preventScroll: true }) }
  const forward = () => { if (back) { setBack(false); go(LAST) } else go(step + 1) }
  const next = () => { if (need[step]) { setTried(true); return } if (step < LAST) forward(); else send() }
  const edit = (n: number) => { setBack(true); go(n) }
  // one tap answers it: show the choice for a beat, then move on
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const choose = (k: 'type' | 'budget' | 'when', v: string) => {
    set(k, v); setPending(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(forward, 320)
  }
  // the button shows only where a tap can't answer the step, and once there's something to send on
  const showNext = step === 0 ? f.services.length > 0 : step === 4 || step === LAST || !!need[step] === false
  const send = async () => {
    setPhase('sending')
    // the lab copy never sends: it shows the result as if it had
    if (IS_LAB) { await new Promise(r => setTimeout(r, 900)); setPhase('sent'); return }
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


  const copy = () => { navigator.clipboard?.writeText(EMAIL).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1600) }
  const svcNames = SERVICES.filter(s => f.services.includes(s.id)).map(s => s.t).join(', ')
  const first = f.name.trim().split(/\s+/)[0]

  const review: [string, ReactNode, number][] = [
    ['Services', svcNames || '—', 0],
    ['Project', f.type || '—', 1],
    ['Budget', f.budget || '—', 2],
    ['Timeline', f.when || '—', 3],
    ['From', <>{f.name}<br />{f.email}{f.link && <><br />{f.link}</>}</>, 4],
    ['Message', f.note || '—', 4],
  ]

  return (
    <div className={`wk-root cq-root cq3${mode === 'call' ? ' cq3-calling' : ''}`} ref={root}>
      <div className="wk-frame" aria-hidden="true" />
      <SiteNav active="contact" />

      <section className="cq-hero">
        <div className="cq-intro">
          <h1><span>Got a napkin sketch?</span> Send it over.</h1>
          <p className="cq-lead">Tell me what you’re making and who it’s for. I read every message myself and write back within a day or two, usually with a few questions.</p>
          <div className="cq3-email">
            <span>Or email me directly</span>
            <button className="cq3-addr" onClick={copy} title="Copy email">{EMAIL}<span className={`cq-copied${copied ? ' on' : ''}`}>{copied ? 'Copied' : 'Copy'}</span></button>
          </div>
          <p className="cq3-where">Based in Delhi, working with teams anywhere.</p>
        </div>

        <div className="cq-card">
          <div className="cq3-modes" role="tablist" aria-label="How would you like to get in touch?">
            <i className={`cq3-modes-pill${mode === 'call' ? ' r' : ''}`} aria-hidden="true" />
            <button type="button" role="tab" aria-selected={mode === 'message'} className={mode === 'message' ? 'on' : ''} onClick={() => setMode('message')}>Send a message</button>
            <button type="button" role="tab" aria-selected={mode === 'call'} className={mode === 'call' ? 'on' : ''} onClick={() => setMode('call')}>Book a call</button>
          </div>
          {mode === 'call' ? <Booking onMessage={() => setMode('message')} /> : phase === 'sent' ? (
            <div className="cq-done" role="status">
              <span className="cq-tick"><Check /></span>
              <h2>Thanks{first ? `, ${first}` : ''}. It’s on its way.</h2>
              <p>I’ll reply to {f.email || 'your email'} within a day or two. If it’s urgent, write to {EMAIL}.</p>
              {IS_LAB && <p className="cq4-lab">Lab copy: nothing was actually sent.</p>}
              <button className="cq-ghost" onClick={() => { setF(EMPTY); setStep(0); setBack(false); setPhase('form') }}>Send another</button>
            </div>
          ) : (<>
            <div className="cq3-progress" aria-label={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`}>
              <span>Step {step + 1} of {STEPS.length}</span>
              <div className="cq3-segs" aria-hidden="true">{STEPS.map((x, i) => <i key={x} className={i <= step ? 'on' : ''} />)}</div>
            </div>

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
                <h2>What are we making?</h2>
                <p className="cq-sub">A rough idea is fine. Everything gets a clear plan after the first call.</p>
                <div className="cq4-list">
                  {TYPES.map(t => <Choice key={t.t} on={f.type === t.t} onClick={() => choose('type', t.t)} t={t.t} d={t.d} />)}
                </div>
              </>}

              {step === 2 && <>
                <h2>What’s the budget?</h2>
                <p className="cq-sub">A range is enough. It helps me suggest the right scope.</p>
                <div className="cq4-list two">
                  {BUDGET.map(b => <Choice key={b} on={f.budget === b} onClick={() => choose('budget', b)} t={b} />)}
                </div>
              </>}

              {step === 3 && <>
                <h2>When would you like to start?</h2>
                <p className="cq-sub">No wrong answer. Planning ahead is welcome too.</p>
                <div className="cq4-list">
                  {WHEN.map(w => <Choice key={w} on={f.when === w} onClick={() => choose('when', w)} t={w} />)}
                </div>
              </>}

              {step === 4 && <>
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

              {step === LAST && <>
                <h2>Check and send</h2>
                <p className="cq-sub">Here is what I’ll receive. Change anything before you send it.</p>
                <dl className="cq-review">
                  {review.map(([k, v, s]) => (
                    <div key={k}><dt className="cq3-k">{k}</dt><dd>{v}</dd><button type="button" onClick={() => edit(s)}>Edit</button></div>
                  ))}
                </dl>
                <p className="cq-small">I use these details only to reply to you.</p>
                {phase === 'failed' && <p className="cq-err" role="alert">That didn’t send. Try again, or email me at {EMAIL}.</p>}
              </>}
            </div>

            <input ref={hp} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />
            <div className="cq-foot">
              {step > 0 ? <button type="button" className="cq-back" onClick={() => { setBack(false); go(back ? LAST : step - 1) }}><span><Arrow /></span>{back ? 'Back to review' : 'Back'}</button> : <span />}
              <div className="cq-foot-r">
                {tried && need[step] ? <span className="cq-need" role="alert">{need[step]}</span> : <span />}
                {showNext && !pending && (
                  <button type="button" className={`cq-next cq4-in${step === LAST ? ' send' : ''}`} key={step} onClick={next} disabled={phase === 'sending'}>
                    {phase === 'sending' ? <>Sending<i className="cq-spin" /></> : <>{step === LAST ? 'Send enquiry' : back ? 'Save' : step >= 1 && step <= 3 ? 'Next' : 'Continue'}<span><Arrow /></span></>}
                  </button>
                )}
              </div>
            </div>
          </>)}
        </div>
      </section>


      <SiteFooter />
      <SocialRail />
      <AskBox />
    </div>
  )
}

// "Book a call": the booking calendar (Cal.com or Calendly, set in app/lib/booking.ts),
// loaded only when this tab is opened so it never slows the page down. Cal.com needs
// its own embed script (its embed page stays blank in a plain iframe); Calendly
// works as a plain iframe.
type CalFn = ((...a: unknown[]) => void) & { loaded?: boolean; ns: Record<string, (...a: unknown[]) => void>; q?: unknown[] }
function loadCal(): CalFn {
  const w = window as unknown as { Cal?: CalFn }
  if (!w.Cal) {
    // Cal.com's standard loader, queueing calls until embed.js arrives
    const push = (api: { q: unknown[] }, args: unknown) => { api.q.push(args) }
    const cal = function (...args: unknown[]) {
      const c = w.Cal as CalFn & { q: unknown[] }
      if (!c.loaded) { c.ns = {}; c.q = c.q || []; const sc = document.createElement('script'); sc.src = 'https://app.cal.com/embed/embed.js'; sc.async = true; document.head.appendChild(sc); c.loaded = true }
      if (args[0] === 'init') {
        const api = function (...a: unknown[]) { push(api as unknown as { q: unknown[] }, a) } as unknown as ((...a: unknown[]) => void) & { q: unknown[] }
        api.q = api.q || []
        const ns = args[1]
        if (typeof ns === 'string') { c.ns[ns] = c.ns[ns] || api; push(c.ns[ns] as unknown as { q: unknown[] }, args); push(c, ['initNamespace', ns]) } else push(c, args)
        return
      }
      push(c, args)
    } as unknown as CalFn
    w.Cal = cal
  }
  return w.Cal!
}

function Booking({ onMessage }: { onMessage: () => void }) {
  const [src, setSrc] = useState('')
  const [loaded, setLoaded] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!BOOKING.link) return
    if (BOOKING.provider === 'calendly') { setSrc(bookingSrc(location.hostname)); return }
    const el = box.current
    if (!el) return
    const calLink = new URL(BOOKING.link).pathname.replace(/^\/|\/$/g, '')
    const Cal = loadCal()
    Cal('init', 'intro', { origin: 'https://app.cal.com' })
    const ns = Cal.ns.intro
    ns('inline', { elementOrSelector: el, calLink, layout: 'month_view', config: { layout: 'month_view', theme: 'light' } })
    ns('ui', { theme: 'light', layout: 'month_view', hideEventTypeDetails: false, cssVarsPerTheme: { light: { 'cal-brand': '#8549FB', 'cal-brand-emphasis': '#6B37E8', 'cal-brand-text': '#FFFFFF' } } })
    ns('on', { action: 'linkReady', callback: () => setLoaded(true) })
    const t = window.setTimeout(() => setLoaded(true), 6000) // never leave the spinner up
    return () => { window.clearTimeout(t); el.innerHTML = '' }
  }, [])
  return (
    <div className="cq-body cq3-book" tabIndex={-1}>
      <h2>Book a call</h2>
      <p className="cq-sub">{BOOKING.label}. Pick a time that suits you, and the invite lands in your inbox. Prefer email? Write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
      {BOOKING.link ? (
        <div className={`cq3-cal${loaded ? ' in' : ''}`}>
          {!loaded && <CalSkeleton />}
          {BOOKING.provider === 'cal'
            ? <div ref={box} className="cq3-cal-box" />
            : src && <iframe src={src} title="Book a call with Dhairya" loading="lazy" onLoad={() => setLoaded(true)} />}
        </div>
      ) : (
        <div className="cq3-cal-soon">
          <p>Online booking opens shortly. Until then, send a message and I’ll suggest a few times, or email me at {EMAIL}.</p>
          <button type="button" className="cq-next" onClick={onMessage}>Send a message<span><Arrow /></span></button>
        </div>
      )}
    </div>
  )
}

// What the calendar will look like, shimmering softly until the real one arrives,
// so nothing jumps when it does. Matches Cal.com's month view: details, month, times.
function CalSkeleton() {
  return (
    <div className="cq4-skel" role="status" aria-label="Loading the calendar">
      <div className="sk-col sk-who">
        <i className="sk-av" /><i className="sk-line w60" /><i className="sk-line w90 big" /><i className="sk-line w40" /><i className="sk-line w70" />
      </div>
      <div className="sk-col sk-month">
        <div className="sk-mh"><i className="sk-line w40 big" /><span><i className="sk-btn" /><i className="sk-btn" /></span></div>
        <div className="sk-days">{Array.from({ length: 7 }, (_, i) => <i key={i} className="sk-dn" />)}</div>
        <div className="sk-grid">{Array.from({ length: 35 }, (_, i) => <i key={i} className={`sk-d${[9, 10, 12, 16, 17, 18, 19, 23, 24, 26, 30, 31].includes(i) ? ' av' : ''}${i < 3 ? ' off' : ''}`} />)}</div>
      </div>
      <div className="sk-col sk-times">
        <i className="sk-line w50 big" />
        {Array.from({ length: 7 }, (_, i) => <i key={i} className="sk-slot" />)}
      </div>
      <span className="sk-note">Getting the calendar ready</span>
    </div>
  )
}
