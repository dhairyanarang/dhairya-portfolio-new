'use client'

// First-visit intro: "Hello" in a few languages on a full purple screen, then
// the panel lifts away with a curved edge. Once per browser session.

import { useEffect, useRef, useState } from 'react'

const WORDS = ['Hello', 'Hola', 'Bonjour', 'Hallo', 'Ciao', 'こんにちは', 'ನಮಸ್ಕಾರ', 'നമസ്കാരം', 'नमस्ते']
const KEY = 'dn-hello-seen'

export default function Preloader() {
  // Starts on for the server render too; a returning visitor is marked on <html>
  // (class hello-seen) by a tiny script in the layout before first paint, so the
  // panel is hidden by CSS and switched off here on mount.
  const [run, setRun] = useState(true)
  const [i, setI] = useState(0)
  const panel = useRef<HTMLDivElement>(null)
  const curve = useRef<SVGPathElement>(null)

  useEffect(() => {
    const replay = () => { setI(0); setRun(false); requestAnimationFrame(() => setRun(true)) }
    window.addEventListener('proto:preloader', replay)
    return () => window.removeEventListener('proto:preloader', replay)
  }, [])

  useEffect(() => {
    if (!run) return
    // already greeted in this tab: skip straight to the page
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (document.documentElement.classList.contains('hello-seen')) { setRun(false); return }
    try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    document.documentElement.style.overflow = 'hidden'
    document.documentElement.classList.add('pl-on')
    const timers: number[] = []
    // The exit runs on the browser's compositor (Web Animations on transform only), so it
    // stays smooth even while the page underneath is still loading and hydrating. The curved
    // bottom edge is a fixed bulge that scales flat, instead of a path redrawn every frame.
    let anims: Animation[] = []
    const exit = () => {
      const el = panel.current, bulge = curve.current?.ownerSVGElement
      if (!el) return
      setTimeout(() => document.documentElement.classList.remove('pl-on'), reduce ? 0 : 350)
      const done = () => { setRun(false); document.documentElement.style.overflow = '' }
      if (reduce) { const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }); anims = [a]; a.onfinish = done; return }
      const H = window.innerHeight
      const lift = el.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-(H + 260)}px)` }],
        { duration: 950, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' })
      anims = [lift]
      if (bulge) anims.push(bulge.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(.94)', offset: .25 }, { transform: 'scaleY(0)' }],
        { duration: 950, easing: 'ease-out', fill: 'forwards' }))
      lift.onfinish = done
    }
    let t = reduce ? 700 : 950
    if (!reduce) WORDS.slice(1).forEach((_, k) => { timers.push(window.setTimeout(() => setI(k + 1), t)); t += k < 3 ? 190 : 150 })
    timers.push(window.setTimeout(exit, t + (reduce ? 0 : 380)))
    return () => { timers.forEach(clearTimeout); anims.forEach(a => a.cancel()); document.documentElement.style.overflow = ''; document.documentElement.classList.remove('pl-on') }
  }, [run])

  if (!run) return null
  return (
    <div className="pl" ref={panel} aria-hidden="true">
      <p className={`pl-word${i === 0 ? ' first' : ''}`} key={i}><i />{WORDS[i]}</p>
      <svg className="pl-curve" viewBox="0 0 100 260" preserveAspectRatio="none"><path ref={curve} d="M0 0 L100 0 Q50 260 0 0 Z" /></svg>
    </div>
  )
}
