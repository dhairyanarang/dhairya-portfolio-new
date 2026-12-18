'use client'

// "Ask about Dhairya": a chat bar at the bottom of the board. Answers stream in
// from /api/ask (the same endpoint and prompts the live site uses), with
// follow-up suggestions after each answer.

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

type Msg = { role: 'user' | 'ai'; text: string; followups?: string[] }
const STARTERS = ['What does Dhairya do?', 'What has he built?', 'How can I work with him?']

/* tiny markdown: paragraphs, "- " bullets, **bold**, [links](url) */
function inline(t: string, k: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g
  let last = 0, m: RegExpExecArray | null, i = 0
  while ((m = re.exec(t))) {
    if (m.index > last) out.push(t.slice(last, m.index))
    if (m[1]) out.push(<b key={`${k}b${i++}`}>{m[1]}</b>)
    else out.push(<a key={`${k}a${i++}`} href={m[3]} target={m[3].startsWith('mailto') ? undefined : '_blank'} rel="noreferrer">{m[2]}</a>)
    last = m.index + m[0].length
  }
  if (last < t.length) out.push(t.slice(last))
  return out
}
function Md({ text }: { text: string }) {
  const blocks = text.trim().split(/\n{2,}/)
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split('\n').filter(Boolean)
        if (lines.length && lines.every(l => /^\s*[-*•]\s+/.test(l)))
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*[-*•]\s+/, ''), `${i}-${j}`)}</li>)}</ul>
        return <p key={i}>{lines.map((l, j) => <span key={j}>{j > 0 && <br />}{inline(l.replace(/^#+\s*/, ''), `${i}-${j}`)}</span>)}</p>
      })}
    </>
  )
}

export default function AskBox() {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState(false)
  const [focus, setFocus] = useState(false)
  const convo = useRef<{ role: string; content: string }[]>([])
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrimRef = useRef<HTMLDivElement>(null)
  const shown = open && msgs.length > 0

  useEffect(() => { const el = listRef.current; if (el) el.scrollTop = el.scrollHeight }, [msgs, busy])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) { setOpen(false); inputRef.current?.blur() } }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open])

  // Focus mode: while a conversation is open, blur the page behind it and keep the page
  // (or the home board) from scrolling under the blur. Click the blur or press Esc to close.
  useEffect(() => {
    if (!shown) return
    const html = document.documentElement, prev = html.style.overflow
    html.style.overflow = 'hidden'
    const el = scrimRef.current
    const stop = (e: Event) => { e.preventDefault(); e.stopPropagation() }
    el?.addEventListener('wheel', stop, { passive: false })
    el?.addEventListener('touchmove', stop, { passive: false })
    return () => { html.style.overflow = prev; el?.removeEventListener('wheel', stop); el?.removeEventListener('touchmove', stop) }
  }, [shown])

  const newChat = () => {
    if (busy) return
    convo.current = []
    setMsgs([]); setOpen(false); setQ('')
    inputRef.current?.focus()
  }

  const patchLast = (p: Partial<Msg>) => setMsgs(m => { const n = [...m]; n[n.length - 1] = { ...n[n.length - 1], ...p }; return n })

  const ask = async (text: string) => {
    text = text.trim()
    if (!text || busy) return
    setQ(''); setOpen(true); setBusy(true)
    convo.current.push({ role: 'user', content: text })
    setMsgs(m => [...m, { role: 'user', text }])
    let full = ''
    try {
      const res = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: convo.current }) })
      if (!res.ok || !res.body) throw new Error(String(res.status))
      setMsgs(m => [...m, { role: 'ai', text: '' }])
      const reader = res.body.getReader(), dec = new TextDecoder()
      for (;;) { const { done, value } = await reader.read(); if (done) break; full += dec.decode(value, { stream: true }); patchLast({ text: full }) }
      full = full.trim() || 'Sorry, I couldn’t answer that just now.'
      patchLast({ text: full })
      convo.current.push({ role: 'assistant', content: full })
      const turn = convo.current.filter(c => c.role === 'user').length
      fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'followups', question: text, answer: full, turn }) })
        .then(r => (r.ok ? r.json() : { followups: [] }))
        .then(d => { const f = Array.isArray(d.followups) ? d.followups.slice(0, 3) : []; if (f.length) patchLast({ followups: f }) })
        .catch(() => {})
    } catch {
      setMsgs(m => (m[m.length - 1]?.role === 'ai' && !m[m.length - 1].text ? m.slice(0, -1) : m).concat({ role: 'ai', text: 'I can’t answer right now. You can reach Dhairya on [LinkedIn](https://www.linkedin.com/in/dhairya-narang/) or by [email](mailto:dhairyanarang077@gmail.com).' }))
    } finally { setBusy(false) }
  }

  const submit = (e: FormEvent) => { e.preventDefault(); ask(q) }
  const showStarters = focus && !q && !msgs.length && !open
  const last = msgs[msgs.length - 1]

  return (
    <>
    <div ref={scrimRef} className={`hc-ask-scrim${shown ? ' on' : ''}`} aria-hidden="true" onClick={() => setOpen(false)} />
    <div className={`hc-ask${shown ? ' is-open' : ''}`}>
      {shown && (
        <div className="hc-ask-panel" role="dialog" aria-label="Ask about Dhairya">
          <div className="hc-ask-head">
            <span><i />Ask about Dhairya</span>
            <div className="hc-ask-tools">
              <button type="button" className="hc-new" onClick={newChat} disabled={busy}>
                <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>New chat
              </button>
              <button type="button" aria-label="Close chat" onClick={() => setOpen(false)}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
            </div>
          </div>
          <div className="hc-ask-list hc-scroll" ref={listRef} aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`hc-msg ${m.role}`}>
                {m.role === 'ai' ? (m.text ? <Md text={m.text} /> : <span className="hc-dots"><i /><i /><i /></span>) : m.text}
              </div>
            ))}
            {busy && last?.role === 'user' && <div className="hc-msg ai"><span className="hc-dots"><i /><i /><i /></span></div>}
            {!busy && last?.role === 'ai' && last.followups && (
              <div className="hc-fu">{last.followups.map(f => <button key={f} onClick={() => ask(f)}>{f}</button>)}</div>
            )}
          </div>
        </div>
      )}
      {showStarters && (
        <div className="hc-starters">{STARTERS.map(s => <button key={s} onMouseDown={e => e.preventDefault()} onClick={() => ask(s)}>{s}</button>)}</div>
      )}
      <form className="hc-ask-bar" onSubmit={submit} onClick={() => { if (msgs.length) setOpen(true) }}>
        <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          placeholder="Ask anything about Dhairya’s work" aria-label="Ask a question about Dhairya" maxLength={300} />
        <button type="submit" aria-label="Send" disabled={busy || !q.trim()}>
          <svg viewBox="0 0 24 24"><path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5Z" /></svg>
        </button>
      </form>
    </div>
    </>
  )
}
