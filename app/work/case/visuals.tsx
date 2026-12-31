'use client'

// Chapter visuals built from real material (screens, recordings, tokens).

import type { CSSProperties, ReactNode } from 'react'
import { useSeen } from './kit'

// Two or three frames side by side, the middle one lifted.
export function Row({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.2)
  return <div ref={ref} className={`v-row${seen ? ' seen' : ''}${className ? ' ' + className : ''}`} style={style}>{children}</div>
}

// A labelled frame for a row.
export function Cap({ label, children, tint }: { label: string; children: ReactNode; tint?: string }) {
  return <div className="v-cap"><span className="v-lbl" style={tint ? { ['--tint' as string]: tint } : undefined}><i />{label}</span>{children}</div>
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

