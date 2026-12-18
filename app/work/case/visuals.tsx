'use client'

// Chapter visuals built from real material (screens, recordings, tokens).

import type { CSSProperties, ReactNode } from 'react'
import { Shot, useSeen, Phone } from './kit'

// Two or three frames side by side, the middle one lifted.
export function Row({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.2)
  return <div ref={ref} className={`v-row${seen ? ' seen' : ''}${className ? ' ' + className : ''}`} style={style}>{children}</div>
}

// A labelled frame for a row.
export function Cap({ label, children, tint }: { label: string; children: ReactNode; tint?: string }) {
  return <div className="v-cap"><span className="v-lbl" style={tint ? { ['--tint' as string]: tint } : undefined}><i />{label}</span>{children}</div>
}

// A design-token board: colour chips with what each one means, plus rules
// that tick on one by one.
export function Tokens({ colors, rules, type, dark }: { colors: { c: string; n: string; m: string }[]; rules: string[]; type?: ReactNode; dark?: boolean }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.25)
  return (
    <div ref={ref} className={`v-tok${dark ? ' dark' : ''}${seen ? ' seen' : ''}`}>
      <div className="v-tok-chips">
        {colors.map((c, i) => (
          <div key={c.c} className="v-chip" style={{ ['--i' as string]: i }}>
            <div className="v-chip-sw" style={{ background: c.c }} />
            <b>{c.n}</b><code>{c.c}</code><span>{c.m}</span>
          </div>
        ))}
      </div>
      {type && <div className="v-tok-type">{type}</div>}
      <ul className="v-rules">
        {rules.map((r, i) => <li key={r} style={{ ['--i' as string]: i }}><svg viewBox="0 0 20 20"><path pathLength={1} d="M4 10.5 L8.5 15 L16 5.5" /></svg>{r}</li>)}
      </ul>
    </div>
  )
}

// Cards that fan in from a stack, e.g. the four grades a claim can carry.
export function Chips({ items }: { items: { t: string; d: string; c: string; bg: string }[] }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.3)
  return (
    <div ref={ref} className={`v-chips${seen ? ' seen' : ''}`}>
      {items.map((it, i) => (
        <div key={it.t} className="v-gc" style={{ ['--i' as string]: i, ['--c' as string]: it.c, ['--bg' as string]: it.bg }}>
          <span>{it.t}</span><p>{it.d}</p>
        </div>
      ))}
    </div>
  )
}

// A tall screenshot scrolling inside a fixed window.
export function Tall({ src, h = 560, w = 340, dark }: { src: string; h?: number; w?: number; dark?: boolean }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.3)
  return (
    <div ref={ref} className={`v-tall${dark ? ' dark' : ''}${seen ? ' seen' : ''}`} style={{ width: w, height: h, ['--h' as string]: `${h}px` }}>
      <img src={src} alt="" />
    </div>
  )
}

// Images that appear one after another in a column (Notch wings, states).
export function Strip({ items, dark }: { items: { src: string; label: string }[]; dark?: boolean }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.25)
  return (
    <div ref={ref} className={`v-strip${dark ? ' dark' : ''}${seen ? ' seen' : ''}`}>
      {items.map((it, i) => <figure key={it.src} style={{ ['--i' as string]: i }}><img src={it.src} alt="" /><figcaption>{it.label}</figcaption></figure>)}
    </div>
  )
}

// The notch's open and close, drawn to the spec's real sizes and timing.
export function NotchMotion() {
  const [ref, seen] = useSeen<HTMLDivElement>(0.3)
  return (
    <div ref={ref} className={`v-nm${seen ? ' seen' : ''}`}>
      <div className="v-nm-stage">
        <div className="v-nm-bar" />
        <div className="v-nm-shape"><div className="v-nm-content"><b>4:56</b><span>Design review in 24 min</span></div></div>
      </div>
      <div className="v-nm-time">
        <div className="v-nm-track"><i className="v-nm-head" /></div>
        <div className="v-nm-marks">
          <span style={{ left: '0%' }}>hover<br /><b>opens at once</b></span>
          <span style={{ left: '33%' }}>spring<br /><b>0.34 / 0.88</b></span>
          <span style={{ left: '58%' }}>mouse leaves<br /><b>waits 320 ms</b></span>
          <span style={{ left: '80%' }}>content out<br /><b>in 0.1 s</b></span>
        </div>
      </div>
    </div>
  )
}

// A phone and a desktop frame together.
export function Duo({ desk, phone, url, notes }: { desk: string; phone: string; url?: string; notes?: Parameters<typeof Shot>[0]['notes'] }) {
  return (
    <Row className="v-duo">
      <Shot src={desk} url={url} notes={notes} />
      <Phone src={phone} />
    </Row>
  )
}
