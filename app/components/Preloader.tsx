'use client'

// First-visit intro: "Hello" in a few languages on a full purple screen, then
// the panel lifts away with a curved edge. Once per browser session.

import { useEffect, useRef, useState } from 'react'

const WORDS = ['Hello', 'Hola', 'Bonjour', 'Hallo', 'Ciao', 'こんにちは', 'ನಮಸ್ಕಾರ', 'നമസ്കാരം', 'नमस्ते']
const KEY = 'dn-hello-seen'
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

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
    if (document.documentElement.classList.contains('hello-seen')) { setRun(false); return }
    try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    document.documentElement.style.overflow = 'hidden'
    document.documentElement.classList.add('pl-on')
    const timers: number[] = []
    let raf = 0
    const exit = () => {
      const el = panel.current, path = curve.current
      if (!el) return
      const t0 = performance.now(), dur = reduce ? 400 : 950
      setTimeout(() => document.documentElement.classList.remove('pl-on'), reduce ? 0 : 350)
      const H = window.innerHeight
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / dur), e = ease(p)
        if (reduce) el.style.opacity = String(1 - p)
        else {
          el.style.transform = `translateY(${-e * (H + 260)}px)`
          // the bottom edge bulges down at first, then flattens as it leaves
          const h = 260 * (1 - e) * Math.min(1, p * 4)
          path?.setAttribute('d', `M0 0 L100 0 L100 0 Q50 ${h} 0 0 Z`)
        }
        if (p < 1) raf = requestAnimationFrame(step)
        else { setRun(false); document.documentElement.style.overflow = '' }
      }
      raf = requestAnimationFrame(step)
    }
    let t = reduce ? 700 : 950
    if (!reduce) WORDS.slice(1).forEach((_, k) => { timers.push(window.setTimeout(() => setI(k + 1), t)); t += k < 3 ? 190 : 150 })
    timers.push(window.setTimeout(exit, t + (reduce ? 0 : 380)))
    return () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); document.documentElement.style.overflow = ''; document.documentElement.classList.remove('pl-on') }
  }, [run])

  if (!run) return null
  return (
    <div className="pl" ref={panel} aria-hidden="true">
      <p className={`pl-word${i === 0 ? ' first' : ''}`} key={i}><i />{WORDS[i]}</p>
      <svg className="pl-curve" viewBox="0 0 100 260" preserveAspectRatio="none"><path ref={curve} d="M0 0 L100 0 L100 0 Q50 0 0 0 Z" /></svg>
    </div>
  )
}
