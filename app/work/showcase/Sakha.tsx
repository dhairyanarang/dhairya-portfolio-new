'use client'

// Sakha uses its real screens: the live app's own code, rendered with sample data.
// Framing and motion only, never recreated UI.

import type { CSSProperties } from 'react'
import { Stage } from './shared'

const S = (n: string) => `/work/sakha/${n}.webp`

function Device({ src, style, lazy }: { src: string; style?: CSSProperties; lazy?: boolean }) {
  return (
    <div className="sk-dev" style={style}>
      <div className="sk-dev-in"><img src={src} alt="" draggable={false} loading={lazy ? 'lazy' : undefined} /></div>
      <i className="sk-dev-island" />
    </div>
  )
}

export function SakhaHero({ text }: { text?: string }) {
  return (
    <Stage label="Sakha on three phones: the family's view, her Home and her blood sugar chart" ar="16 / 10"
      className={`sk-hero${text ? ' t' : ''}`} bg="radial-gradient(80% 95% at 50% 105%, #C9C7FF, #E4E3FF 45%, #F1F1FF 80%)">
      <div className="sk-trio">
        {['family', 'home', 'sugar'].map((s, i) => <Device key={s} src={S(s)} style={{ '--i': i - 1 } as CSSProperties} />)}
      </div>
      {text && <div className="cs-hero-text"><span className="cs-brand">Sakha</span><h2>{text}</h2></div>}
    </Stage>
  )
}

export function SakhaBody() {
  return <SakhaHero />
}

// A row of phones for a case-study chapter, each with a short caption.
export function SakhaPhones({ items }: { items: { src: string; label: string }[] }) {
  return (
    <div className="v-skp">
      {items.map(it => (
        <figure key={it.src}>
          <Device src={S(it.src)} lazy />
          <figcaption>{it.label}</figcaption>
        </figure>
      ))}
    </div>
  )
}
