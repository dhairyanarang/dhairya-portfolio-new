'use client'

// Contact, in the same frame as Home and Work. The form is a short letter you
// fill in: blanks for your name and email, a few choices inline, and a space to
// say what you're working on. In the prototype it doesn't send; on the live
// site it posts to an API route (for example Resend) that emails Dhairya.

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import SiteNav from '@/app/components/SiteNav'
import SiteFooter from '@/app/components/SiteFooter'
import AskBox from '@/app/components/AskBox'
import { getProto } from '@/app/lib/prototype'
import { go } from '@/app/lib/go'

const EMAIL = 'dhairyanarang077@gmail.com'
const ABOUT = ['a new product', 'designing and building something', 'improving an existing app', 'a design system', 'a collaboration', 'just saying hi']
const BUDGET = ['not sure yet', 'under $2k', '$2k to $5k', 'over $5k']
const WHEN = ['as soon as possible', 'in a month or two', 'whenever, just exploring']
const FIT = ['Apps and SaaS that need clear, simple flows', 'Turning a design into a working version', 'Design systems for a growing product', 'AI features people can actually trust']

type Errors = Partial<Record<'name' | 'email' | 'message', string>>
const EMPTY = { name: '', email: '', about: ABOUT[0], budget: BUDGET[0], when: WHEN[0], message: '' }

/* an inline blank that grows with what you type */
function Blank({ name, value, onChange, ph, type = 'text', bad, auto }: { name: string; value: string; onChange: (v: string) => void; ph: string; type?: string; bad?: boolean; auto?: string }) {
  return (
    <span className={`lt-blank${bad ? ' bad' : ''}`} data-v={value || ph}>
      <input name={name} type={type} autoComplete={auto} value={value} placeholder={ph} aria-label={ph} aria-invalid={bad}
        onChange={e => onChange(e.target.value)} size={1} />
    </span>
  )
}

function Pick({ name, value, options, onChange }: { name: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <span className="lt-pick" data-v={value}>
      <select name={name} value={value} onChange={e => onChange(e.target.value)} aria-label={name}>
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" /></svg>
    </span>
  )
}

function Clock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = () => setT(new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date()).toUpperCase())
    f(); const id = setInterval(f, 15000); return () => clearInterval(id)
  }, [])
  return <>{t}</>
}

export default function ContactPage() {
  const router = useRouter()
  const [f, setF] = useState(EMPTY)
  const [err, setErr] = useState<Errors>({})
  const [phase, setPhase] = useState<'form' | 'sending' | 'sent' | 'failed'>('form')
  const [copied, setCopied] = useState(false)
  const card = useRef<HTMLFormElement>(null)
  const set = (k: keyof typeof f) => (v: string) => { setF(s => ({ ...s, [k]: v })); setErr(e => ({ ...e, [k]: undefined })) }
  const project = !['a collaboration', 'just saying hi'].includes(f.about)

  useEffect(() => {
    const demo = () => { setF({ ...EMPTY, name: 'Priya Mehta', email: 'priya@example.com', message: 'We’re building a booking app for yoga studios and need help with the core flows.' }); setPhase('sent') }
    const reset = () => { setF(EMPTY); setErr({}); setPhase('form') }
    window.addEventListener('proto:form-success', demo); window.addEventListener('proto:form-reset', reset)
    return () => { window.removeEventListener('proto:form-success', demo); window.removeEventListener('proto:form-reset', reset) }
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Errors = {}
    if (!f.name.trim()) next.name = 'your name'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) next.email = 'an email I can reply to'
    if (f.message.trim().length < 10) next.message = 'a line or two about it'
    setErr(next)
    if (Object.keys(next).length) { (card.current?.querySelector(`[name="${Object.keys(next)[0]}"]`) as HTMLElement | null)?.focus(); return }
    setPhase('sending')
    setTimeout(() => setPhase(getProto().formResult === 'error' ? 'failed' : 'sent'), 1100)
  }

  const copy = () => { navigator.clipboard?.writeText(EMAIL).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1600) }
  const first = f.name.trim().split(/\s+/)[0]
  const missing = Object.values(err).filter(Boolean)
  const today = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date()).toUpperCase()

  return (
    <div className="wk-root lt-root">
      <div className="wk-frame" aria-hidden="true" />
      <SiteNav active="contact" />

      <main className="lt-main">
        <header className="lt-head">
          <span className="wk-k">//Contact</span>
          <h1>Let’s make something good.</h1>
          <p>I’m a product designer who also builds. I take on a few projects alongside my full-time role, and I read every message myself.</p>
        </header>

        <div className="lt-grid">
          {phase === 'sent' ? (
            <div className="lt-card lt-sent" role="status">
              <div className="lt-stamp" aria-hidden="true"><span>Sent</span><b>{today}</b><span>Delhi</span></div>
              <p className="lt-hi">Thanks{first ? `, ${first}` : ''}.</p>
              <p className="lt-body">It’s in my inbox. I’ll reply to <b>{f.email || 'you'}</b> within two working days, usually sooner.</p>
              <div className="lt-row">
                <button type="button" className="lt-btn ghost" onClick={() => go(router, '/work')}>See my work</button>
                <button type="button" className="lt-btn ghost" onClick={() => { setPhase('form'); setF(s => ({ ...s, message: '' })) }}>Write another</button>
              </div>
            </div>
          ) : (
            <form ref={card} className={`lt-card${phase === 'sending' ? ' sending' : ''}`} onSubmit={submit} noValidate>
              <p className="lt-hi">Hi Dhairya,</p>
              <p className="lt-body">
                I’m <Blank name="name" value={f.name} onChange={set('name')} ph="your name" bad={!!err.name} auto="name" /> and
                I’d like to talk about <Pick name="about" value={f.about} options={ABOUT} onChange={set('about')} />.
                {project && <> My budget is <Pick name="budget" value={f.budget} options={BUDGET} onChange={set('budget')} /> and
                  I’d like to start <Pick name="when" value={f.when} options={WHEN} onChange={set('when')} />.</>}
              </p>
              <label className={`lt-note${err.message ? ' bad' : ''}`}>
                <span className="lt-sr">What you’re working on</span>
                <textarea name="message" rows={4} value={f.message} onChange={e => set('message')(e.target.value)} aria-invalid={!!err.message}
                  placeholder={project ? 'Here’s what I’m working on, who it’s for, and where I’m stuck…' : 'Say anything…'} />
              </label>
              <p className="lt-body">You can reach me at <Blank name="email" type="email" value={f.email} onChange={set('email')} ph="your email" bad={!!err.email} auto="email" />.</p>

              <div className="lt-foot">
                <p className="lt-sign">Thanks,<br /><span>{first || 'you'}</span></p>
                <button className="lt-btn" type="submit" disabled={phase === 'sending'}>
                  {phase === 'sending' ? <><i className="lt-spin" />Sending</> : <>Send it <span aria-hidden="true">→</span></>}
                </button>
              </div>
              {missing.length > 0 && <p className="lt-miss" role="alert">Just add {missing.join(', ').replace(/, ([^,]*)$/, ' and $1')}.</p>}
              {phase === 'failed' && <p className="lt-miss" role="alert">That didn’t send. Try again, or email me at {EMAIL}.</p>}
            </form>
          )}

          <aside className="lt-side">
            <div className="lt-box">
              <span className="lt-k">In Delhi it’s</span>
              <b className="lt-time"><Clock /></b>
              <p>I usually reply within two working days.</p>
            </div>
            <div className="lt-box">
              <span className="lt-k">Prefer email?</span>
              <button type="button" className="lt-mail" onClick={copy}>
                <span>{EMAIL}</span><i>{copied ? 'Copied' : 'Copy'}</i>
              </button>
            </div>
            <div className="lt-box">
              <span className="lt-k">Good fit</span>
              <ul>{FIT.map(t => <li key={t}>{t}</li>)}</ul>
            </div>
          </aside>
        </div>
      </main>

      <div className="lt-foot-wrap"><SiteFooter line="Or just press a key." cta={false} /></div>
      <AskBox />
    </div>
  )
}
