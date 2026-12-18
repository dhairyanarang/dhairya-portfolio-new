'use client'

import { useEffect, useRef, useState } from 'react'
import Keycaps from './Keycaps'

// The closing block on every content page (Figma 53:1258): just the socials as
// keycaps with their handwritten notes. The small print sits on either side of
// the chat bar at the bottom of the screen, and only fades in once the page
// reaches its end. `line` and `cta` are kept for old call sites and ignored.
export default function SiteFooter(_: { line?: string; cta?: boolean; bare?: boolean } = {}) {
  const [toast, setToast] = useState('')
  const [inView, setInView] = useState(false)
  const [end, setEnd] = useState(false)
  const keysRef = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const say = (m: string) => { setToast(m); clearTimeout(timer.current); timer.current = window.setTimeout(() => setToast(''), 2600) }

  useEffect(() => {
    const el = keysRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect() } }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // the small print shows only when the page is scrolled to (almost) its end
  useEffect(() => {
    let raf = 0
    const check = () => { raf = 0; const d = document.documentElement; setEnd(innerHeight + scrollY >= d.scrollHeight - 24) }
    const on = () => { if (!raf) raf = requestAnimationFrame(check) }
    check()
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    const ro = new ResizeObserver(on); ro.observe(document.body)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); ro.disconnect(); cancelAnimationFrame(raf) }
  }, [])

  return (
    <footer className="sf">
      <div ref={keysRef} className={`sf-keys${inView ? ' in' : ''}`}><Keycaps onToast={say} /></div>
      <p className={`sf-legal l${end ? ' on' : ''}`}>© 2026 Dhairya Narang</p>
      <p className={`sf-legal r${end ? ' on' : ''}`}>Built with Love and Caffeine <span aria-hidden="true">❤️</span></p>
      <div className={`sf-toast${toast ? ' on' : ''}`} role="status">{toast}</div>
    </footer>
  )
}
