'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { Stage, Caption, Block, Counter, useInView } from './shared'

/* Figure sequence: each row is one shape growing small → medium → large. */
const SEQ = [['c', 1], ['c', 2], ['c', 3], ['t', 1], ['t', 2], ['t', 3], ['s', 1], ['s', 2], ['q', 0]] as const
const OPTS = [['c', 3], ['s', 2], ['s', 3], ['t', 3]] as const

function Shape({ k, s }: { k: string; s: number }) {
  if (k === 'q') return <b className="dm-q">?</b>
  return <i className={`dm-sh dm-${k} z${s}`} />
}

export function DmatHero({ text }: { text?: string }) {
  return (
    <Stage label="A dMAT practice question being generated and answered" ar="16 / 10" className={`dm-hero${text ? " t" : ""}`} bg="radial-gradient(90% 120% at 20% 40%, #E3E5FF, #F5F5FF 70%)">
      <div className="dm-back"><span className="dm-h">Latin squares</span>{Array.from({ length: 25 }, (_, i) => <i key={i} className={(i * 7) % 3 === 0 ? 'v' : ''}>{(i * 7) % 3 === 0 ? ((i + Math.floor(i / 5)) % 5) + 1 : ''}</i>)}</div>
      <div className="dm-card">
        <div className="dm-head"><span>Figure sequences</span><em>08:42</em></div>
        <div className="dm-grid">
          {SEQ.map(([k, s], i) => <span key={i} className={`dm-cell${k === 'q' ? ' ask' : ''}`} style={{ '--i': i } as CSSProperties}><Shape k={k} s={s} /></span>)}
        </div>
        <div className="dm-opts">
          {OPTS.map(([k, s], i) => <span key={i} className={`dm-opt o${i}`}><Shape k={k} s={s} /></span>)}
        </div>
        <span className="dm-fly"><Shape k="s" s={3} /></span>
        <span className="dm-ok">Correct</span>
        <span className="dm-ptr" />
      </div>
      {text && <div className="cs-hero-text"><span className="cs-brand">dMAT Prep</span><h2>{text}</h2></div>}
    </Stage>
  )
}

/* four sections fanning out of a stack */
function Sections() {
  const items = [['Figure sequences', 72, 'grid'], ['Equations', 48, 'eq'], ['Latin squares', 60, 'latin'], ['Academic module', 35, 'book']] as const
  return (
    <Stage label="The four dMAT sections as practice cards" ar="1 / 1" className="dm-secs" bg="#F4F3FF">
      {items.map(([n, p, ic], i) => (
        <div key={n} className="dm-sec" style={{ '--i': i } as CSSProperties}>
          <span className={`dm-ic ic-${ic}`} /><b>{n}</b><span className="dm-bar"><i style={{ width: `${p}%` }} /></span>
        </div>
      ))}
    </Stage>
  )
}

/* a deck of questions: one leaves, the next slides in */
function Deck() {
  return (
    <Stage label="New practice questions arriving one after another" ar="1 / 1" className="dm-deck" bg="#EAE6FF">
      {[0, 1, 2].map(i => (
        <div key={i} className="dm-q-card" style={{ '--i': i } as CSSProperties}>
          <span className="dm-q-n">Q{14 + i}</span>
          <div className="dm-q-row">{['c', 't', 's'].map((k, j) => <i key={j} className={`dm-sh dm-${['c', 't', 's'][(i + j) % 3]} z${j + 1}`} />)}<b className="dm-q">?</b></div>
          <span className="dm-q-l" /><span className="dm-q-l s" />
        </div>
      ))}
      <span className="dm-next">Next question →</span>
    </Stage>
  )
}

/* a 5 × 5 Latin square that solves itself */
const SOL = Array.from({ length: 25 }, (_, i) => ((Math.floor(i / 5) * 2 + (i % 5)) % 5) + 1)
const GIVEN = new Set([0, 3, 6, 9, 12, 14, 17, 20, 23])
const ORDER = Array.from({ length: 25 }, (_, i) => i).filter(i => !GIVEN.has(i))
function Latin() {
  const [ref, inView] = useInView<HTMLDivElement>(0.3)
  const [k, setK] = useState(0)
  useEffect(() => {
    if (!inView) return
    const t = setInterval(() => setK(v => (v >= ORDER.length + 6 ? 0 : v + 1)), 380)
    return () => clearInterval(t)
  }, [inView])
  const filled = new Set(ORDER.slice(0, Math.min(k, ORDER.length)))
  const focus = k < ORDER.length ? ORDER[k] : -1
  const done = k >= ORDER.length
  return (
    <div ref={ref}>
      <Stage label="A Latin square being solved cell by cell" ar="16 / 8" className="dm-latin" bg="linear-gradient(120deg, #2A1F6B, #4B32C8)">
        <div className="dm-lsq">
          <div className="dm-head light"><span>Latin squares</span><em>{done ? 'Solved' : '03:10'}</em></div>
          <div className={`dm-lgrid${done ? ' done' : ''}`}>
            {SOL.map((v, i) => <i key={i} className={`${GIVEN.has(i) ? 'g' : filled.has(i) ? 'f' : ''}${focus === i ? ' focus' : ''}`}>{GIVEN.has(i) || filled.has(i) ? v : ''}</i>)}
          </div>
        </div>
        <div className="dm-rule"><b>Every row, every column:</b><span>1 to 5, once each.</span></div>
      </Stage>
    </div>
  )
}

export function DmatBody() {
  return (
    <>
      <Block cap={<Caption k="Practice" t="Four sections, one calm rhythm." d="Each section has its own generator, so practice never runs out." />} split>
        <Sections />
        <Deck />
      </Block>
      <Block cap={<Caption k="Difficulty" t="Built to feel like the real exam." d="After sitting the dMAT, I raised the difficulty to match it." />}>
        <Latin />
      </Block>
      <section className="cs-stats pg-wrap">
        <Caption k="Reach" t="Grown by word of mouth." d="No real marketing. People found it and passed it on." light />
        <div className="cs-stat-row">
          <div><b><Counter to={700} suffix="+" /></b><span>people used it</span></div>
          <div><b><Counter to={2500} suffix="+" /></b><span>practice sessions</span></div>
          <div><b>~<Counter to={10} /> min</b><span>average visit</span></div>
          <div><b><Counter to={85} suffix="%" /></b><span>scroll depth</span></div>
        </div>
      </section>
    </>
  )
}
