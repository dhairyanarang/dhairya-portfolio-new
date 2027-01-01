'use client'

// On a phone, a one-time note that the site is at its best on a bigger screen.
// Shown once per browser session, after the Hello intro has lifted away, over a
// blurred view of the page. Dismissed with "Got it", the X or Escape.

import { useEffect, useRef, useState } from 'react'

const KEY = 'dn-phone-note'
const remember = () => { try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ } }

export default function PhoneNotice() {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const phone = matchMedia('(max-width: 760px) and (pointer: coarse)').matches
    let seen = false
    try { seen = !!sessionStorage.getItem(KEY) } catch { /* private mode: show it */ }
    if (!phone || seen) return
    const html = document.documentElement
    let t = 0
    // wait for the Hello intro (it marks <html> with pl-on while it runs)
    const show = () => { if (!html.classList.contains('pl-on')) { mo.disconnect(); t = window.setTimeout(() => setOpen(true), 450) } }
    const mo = new MutationObserver(show)
    mo.observe(html, { attributes: true, attributeFilter: ['class'] })
    t = window.setTimeout(show, 600)
    return () => { mo.disconnect(); clearTimeout(t) }
  }, [])

  useEffect(() => {
    if (!open) return
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    box.current?.focus({ preventScroll: true })   // focus moves into the dialog, without a ring on the button
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { remember(); setOpen(false) } }
    addEventListener('keydown', key)
    return () => { html.style.overflow = prev; removeEventListener('keydown', key) }
  }, [open])

  const close = () => { remember(); setOpen(false) }
  const copy = async () => {
    try { await navigator.clipboard.writeText(location.href); setCopied(true) } catch { /* no clipboard: nothing to do */ }
  }

  if (!open) return null
  return (
    <div className="pn" role="dialog" aria-modal="true" aria-labelledby="pn-title" tabIndex={-1} ref={box}>
      <button className="pn-x" onClick={close} aria-label="Close">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <div className="pn-body">
        <p className="pn-hello">Hello,</p>
        <h2 id="pn-title">this portfolio was made for a bigger screen.</h2>
        <p className="pn-sub">It works on your phone, but it feels best on a laptop. Open it there when you can.</p>
        <svg className="pn-heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.6 4.3 13.2a4.9 4.9 0 0 1 0-7.1 5.2 5.2 0 0 1 7.2 0l.5.5.5-.5a5.2 5.2 0 0 1 7.2 0 4.9 4.9 0 0 1 0 7.1Z" /></svg>
      </div>
      <div className="pn-foot">
        <button className="pn-ok" onClick={close}>Got it</button>
        <button className="pn-copy" onClick={copy}>{copied ? 'Link copied' : 'Copy the link for later'}</button>
      </div>
    </div>
  )
}
