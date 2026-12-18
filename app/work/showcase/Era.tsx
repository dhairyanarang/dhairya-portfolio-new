'use client'

// ERA Fit uses its real screens only (client work): motion, framing and
// callouts, never recreated UI.

import type { CSSProperties } from 'react'
import { Stage, Caption, Block } from './shared'

const S = (n: string) => `/work/era/${n}.webp`
const ROW_A = ['core-1', 'core-2', 'core-3', 'core-4', 'core-5', 'core-6']
const ROW_B = ['core-7', 'core-8', 'core-9', 'onboarding-1', 'onboarding-2', 'other-1']

export function EraHero({ text }: { text?: string }) {
  return (
    <Stage label="ERA Fit app screens" ar="16 / 10" className={`era-hero${text ? " t" : ""}`} bg="radial-gradient(70% 90% at 32% 90%, #5A4516, #141414 72%)">
      <div className="era-trio">
        {['core-3', 'core-1', 'core-5'].map((s, i) => <img key={s} src={S(s)} alt="" draggable={false} style={{ '--i': i - 1 } as CSSProperties} />)}
      </div>
      {text && <div className="cs-hero-text light"><span className="cs-brand">ERA Fit</span><h2>{text}</h2></div>}
    </Stage>
  )
}

function Marquee() {
  return (
    <Stage label="A wall of ERA Fit screens drifting past" ar="16 / 9" className="era-wall" bg="#111">
      {[ROW_A, ROW_B].map((row, r) => (
        <div key={r} className={`era-lane l${r}`}>
          {[...row, ...row].map((s, i) => <img key={i} src={S(s)} alt="" draggable={false} />)}
        </div>
      ))}
    </Stage>
  )
}

const RULES = [
  { t: 'One main number per screen', side: 'l', y: 22 },
  { t: 'Every set gets a confirmation', side: 'l', y: 58 },
  { t: 'PRs and streaks get a moment', side: 'r', y: 30 },
  { t: 'Rest timer always in view', side: 'r', y: 66 },
]
function Rules() {
  return (
    <Stage label="One ERA Fit screen with the four design rules around it" ar="16 / 9" className="era-rules" bg="linear-gradient(180deg, #1A1712, #0E0E0E)">
      <img className="era-solo" src={S('core-2')} alt="" draggable={false} />
      {RULES.map((r, i) => (
        <div key={r.t} className={`era-rule ${r.side}`} style={{ '--i': i, top: `${r.y}%` } as CSSProperties}>
          <span className="n">{String(i + 1).padStart(2, '0')}</span><b>{r.t}</b><i className="line" />
        </div>
      ))}
    </Stage>
  )
}

function Onboarding() {
  return (
    <Stage label="ERA Fit onboarding screens" ar="1 / 1" className="era-onb" bg="#1B1813">
      {['onboarding-1', 'onboarding-2', 'onboarding-3'].map((s, i) => <img key={s} src={S(s)} alt="" draggable={false} style={{ '--i': i } as CSSProperties} />)}
    </Stage>
  )
}

function Quote({ text }: { text: string }) {
  return (
    <Stage label="Takeaway" ar="1 / 1" className="era-quote" bg="linear-gradient(150deg, #D9B45A, #A9802E)">
      <div className="cs-in era-quote-in"><blockquote>{text}</blockquote><span>What I learned on ERA Fit</span></div>
    </Stage>
  )
}

export function EraBody() {
  return (
    <>
      <Block cap={<Caption k="The feel" t="Built for the middle of a workout." d="Calm screens you can read between sets, with a premium finish." />}>
        <Marquee />
      </Block>
      <Block cap={<Caption k="Decisions" t="Four rules behind every screen." />}>
        <Rules />
      </Block>
      <Block split>
        <Onboarding />
        <Quote text="The luxury wasn’t in more. It was in removing everything that wasn’t earning its place." />
      </Block>
    </>
  )
}
