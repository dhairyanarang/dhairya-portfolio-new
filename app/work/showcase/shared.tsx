'use client'

// Building blocks for the visual case studies. A Stage is a framed, tinted
// canvas whose drawings are sized in container units (cqw), so the same art
// works full width, in a split, or as a card cover. Animations inside a Stage
// only run while it is on screen.

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

export function useInView<T extends HTMLElement>(threshold = 0.2, once = false) {
  const ref = useRef<T>(null)
  const [inView, set] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      set(e.isIntersecting)
      if (e.isIntersecting && once) io.disconnect()
    }, { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold, once])
  return [ref, inView] as const
}

export function Stage({ children, className = '', ar = '16 / 9', bg, label, style }: { children: ReactNode; className?: string; ar?: string; bg?: string; label: string; style?: CSSProperties }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.15)
  return (
    <div ref={ref} className={`cs-stage ${className}${inView ? ' play' : ''}`} style={{ aspectRatio: ar, background: bg, ...style }} role="img" aria-label={label}>
      {children}
    </div>
  )
}

export function Caption({ k, t, d, light }: { k?: string; t: string; d?: string; light?: boolean }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.4, true)
  return (
    <div ref={ref} className={`cs-cap${inView ? ' in' : ''}${light ? ' light' : ''}`}>
      {k && <span className="cs-k">{k}</span>}
      <h3>{t}</h3>
      {d && <p>{d}</p>}
    </div>
  )
}

export function Counter({ to, prefix = '', suffix = '', format = true }: { to: number; prefix?: string; suffix?: string; format?: boolean }) {
  const [ref, inView] = useInView<HTMLSpanElement>(0.5, true)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView) return
    const t0 = performance.now(), dur = 1400
    let raf = 0
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - (1 - p) ** 4
      setN(Math.round(to * e))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, to])
  return <span ref={ref}>{prefix}{format ? n.toLocaleString('en-US') : n}{suffix}</span>
}

// a section: caption + one stage, or two stages side by side
export function Block({ cap, children, split = false }: { cap?: ReactNode; children: ReactNode; split?: boolean }) {
  return (
    <section className={`cs-block pg-wrap${split ? ' split' : ''}`}>
      {cap}
      <div className="cs-row">{children}</div>
    </section>
  )
}
