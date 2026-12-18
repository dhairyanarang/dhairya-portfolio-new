'use client'

// Building blocks for case studies. Every visual here shows real material:
// screenshots and recordings of the actual apps, framed and animated.

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

export function useSeen<T extends HTMLElement>(threshold = 0.25, once = true) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); if (once) io.disconnect() }
      else if (!once) setSeen(false)
    }, { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold, once])
  return [ref, seen] as const
}

// A handwritten note with an arrow, drawn in when its frame is seen.
export type Note = { x: number; y: number; text: string; side?: 'l' | 'r' | 't' | 'b'; w?: number; d?: number }
function Notes({ notes }: { notes: Note[] }) {
  return <>{notes.map((n, i) => {
    const side = n.side ?? 'r'
    return (
      <div key={i} className={`k-note s-${side}`} style={{ left: `${n.x}%`, top: `${n.y}%`, ['--d' as string]: `${(n.d ?? i * 0.35) + 0.5}s`, ['--w' as string]: `${n.w ?? 190}px` }}>
        <svg viewBox="0 0 60 40" className="k-arrow"><path pathLength={1} d="M58 6 Q30 4 8 30" /><path pathLength={1} d="M4 20 L8 31 L19 28" /></svg>
        <span>{n.text}</span>
      </div>
    )
  })}</>
}

type Chrome = 'web' | 'mac' | 'dark' | 'none'
// A screenshot or a recording in a window frame. `focus` slowly pushes in on a
// region (x, y in %, zoom) once the frame is in view.
export function Shot({ src, video, poster, alt, chrome = 'web', url, notes, focus, ratio, className, style, fit = 'cover', pos }: {
  src?: string; video?: string; poster?: string; alt?: string; chrome?: Chrome; url?: string; notes?: Note[]
  focus?: [number, number, number]; ratio?: string; className?: string; style?: CSSProperties; fit?: 'cover' | 'contain'; pos?: string
}) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.3)
  const vref = useRef<HTMLVideoElement>(null)
  const [, playing] = usePlayInView(vref)
  void playing
  const fx = focus ? { transformOrigin: `${focus[0]}% ${focus[1]}%`, ['--z' as string]: focus[2] } : undefined
  return (
    <figure ref={ref} className={`k-shot c-${chrome}${seen ? ' seen' : ''}${focus ? ' has-focus' : ''}${className ? ' ' + className : ''}`} style={style}>
      {chrome !== 'none' && (
        <div className="k-bar">
          <i /><i /><i />
          {url && <span className="k-url">{url}</span>}
        </div>
      )}
      <div className="k-view" style={ratio ? { aspectRatio: ratio } : undefined}>
        <div className="k-media" style={fx}>
          {video
            ? <video ref={vref} src={video} poster={poster} muted loop playsInline preload="metadata" style={{ objectFit: fit, objectPosition: pos }} />
            : <img src={src} alt={alt ?? ''} loading="lazy" style={{ objectFit: fit, objectPosition: pos }} />}
        </div>
        {notes && <Notes notes={notes} />}
      </div>
    </figure>
  )
}

// Plays a video only while it is on screen.
export function usePlayInView(ref: React.RefObject<HTMLVideoElement | null>) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => {
      setOn(e.isIntersecting)
      if (e.isIntersecting) v.play().catch(() => {}); else v.pause()
    }, { threshold: 0.2 })
    io.observe(v)
    return () => io.disconnect()
  }, [ref])
  return [ref, on] as const
}

export function Phone({ src, alt, className, style }: { src: string; alt?: string; className?: string; style?: CSSProperties }) {
  return (
    <div className={`k-phone${className ? ' ' + className : ''}`} style={style}>
      <div className="k-phone-in"><img src={src} alt={alt ?? ''} loading="lazy" /></div>
      <i className="k-island" />
    </div>
  )
}

// Reveal wrapper: children rise in, one after another.
export function Rise({ children, className, as: Tag = 'div', delay = 0, style }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'ul'; delay?: number; style?: CSSProperties }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.2)
  const T = Tag as 'div'
  return <T ref={ref} className={`k-rise${seen ? ' seen' : ''}${className ? ' ' + className : ''}`} style={{ ...style, ['--rd' as string]: `${delay}s` }}>{children}</T>
}

// A number that counts up once, keeping any prefix and suffix.
export function Count({ value }: { value: string }) {
  const [ref, seen] = useSeen<HTMLSpanElement>(0.6)
  const m = value.match(/^([^\d]*)(\d[\d,]*(?:\.\d+)?)(\D.*)?$/)
  const target = m ? parseFloat(m[2].replace(/,/g, '')) : 0
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!seen || !m) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(target); return }
    let raf = 0; const t0 = performance.now()
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1400); setN(target * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen])
  if (!m || (m[3] ?? '').startsWith('.')) return <span ref={ref}>{value}</span>
  const dec = (m[2].split('.')[1] || '').length
  const shown = n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })
  return <span ref={ref}>{m[1]}{seen ? shown : '0'}{m[3] ?? ''}</span>
}

// Hand-drawn underline/circle behind a word.
export function Mark({ children, kind = 'line' }: { children: ReactNode; kind?: 'line' | 'circle' }) {
  const [ref, seen] = useSeen<HTMLSpanElement>(0.8)
  return (
    <span ref={ref} className={`k-mark k-${kind}${seen ? ' seen' : ''}`}>
      {children}
      <svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
        {kind === 'line'
          ? <path pathLength={1} d="M4 30 Q60 22 110 28 T196 24" />
          : <path pathLength={1} d="M100 4 Q190 6 194 20 Q192 36 100 37 Q8 36 6 20 Q10 4 112 6" />}
      </svg>
    </span>
  )
}
