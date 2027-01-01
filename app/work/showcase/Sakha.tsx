'use client'

// Sakha uses its real screens: the live app's own code, rendered with sample data
// and placed in an iPhone frame. Framing and motion only, never recreated UI.

import type { CSSProperties } from 'react'
import { Stage } from './shared'

const S = (n: string) => `/work/sakha/${n}.webp`

export function SakhaHero({ text }: { text?: string }) {
  return (
    <Stage label="Sakha on three iPhones: the family's view, her Home and her blood sugar chart" ar="16 / 10"
      className={`sk-hero${text ? ' t' : ''}`} bg="radial-gradient(80% 95% at 50% 105%, #C9C7FF, #E4E3FF 45%, #F1F1FF 80%)">
      <div className="sk-trio">
        {['family', 'home', 'sugar'].map((s, i) => <img key={s} src={S(s)} alt="" draggable={false} style={{ '--i': i - 1 } as CSSProperties} />)}
      </div>
      {text && <div className="cs-hero-text"><span className="cs-brand">Sakha</span><h2>{text}</h2></div>}
    </Stage>
  )
}

export function SakhaBody() {
  return <SakhaHero />
}

// A row of iPhones for a case-study chapter, each with a short caption.
export function SakhaPhones({ items }: { items: { src: string; label: string }[] }) {
  return (
    <div className="v-skp">
      {items.map(it => (
        <figure key={it.src}>
          <img src={S(it.src)} alt={it.label} loading="lazy" draggable={false} />
          <figcaption>{it.label}</figcaption>
        </figure>
      ))}
    </div>
  )
}
