'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { Stage, Caption, Block, useInView } from './shared'

/* the notch living its day: idle → running → opens → ready → needs you */
const PHASES = ['idle', 'running', 'open', 'ready', 'needs'] as const
function useCycle(ms: number[], on: boolean) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!on) return
    const t = setTimeout(() => setI(v => (v + 1) % ms.length), ms[i])
    return () => clearTimeout(t)
  }, [i, on, ms])
  return i
}
const TIMES = [1400, 1800, 2600, 1800, 2000]

function Notch({ phase }: { phase: string }) {
  return (
    <div className={`nt-notch p-${phase}`}>
      <div className="nt-bar">
        <span className="nt-wing l">{phase !== 'idle' && <><i className="nt-dot" />Claude Code</>}</span>
        <span className="nt-cut" />
        <span className="nt-wing r">{phase === 'running' ? <i className="nt-spin" /> : phase === 'ready' ? 'ready' : phase === 'needs' ? 'needs you' : phase === 'open' ? '' : ''}</span>
      </div>
      <div className="nt-panel">
        <div className="nt-tabs">{['Home', 'Clips', 'Prompter', 'Music', 'Focus'].map((t, i) => <span key={t} className={i === 0 ? 'on' : ''}>{t}</span>)}</div>
        <div className="nt-home">
          <div className="nt-tile music"><span className="art" /><div><b>Now playing</b><i /><i className="s" /></div></div>
          <div className="nt-tile focus"><b>Focus</b><span className="ring" /></div>
          <div className="nt-tile cal"><b>Next</b><i /><i className="s" /></div>
        </div>
      </div>
    </div>
  )
}

export function NotchHero({ text }: { text?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.2)
  const i = useCycle(TIMES, inView)
  return (
    <div ref={ref}>
      <Stage label="The Notch app opening from the MacBook notch" ar="16 / 10" className={`nt-hero${text ? " t" : ""}`} bg="linear-gradient(160deg, #D8D1FF, #B7C6FF 55%, #E9E4FF)">
        <div className="nt-screen"><Notch phase={PHASES[i]} /></div>
        <div className="nt-dock" aria-hidden="true">{['#8549FB', '#34C759', '#0A84FF', '#FF9F0A', '#F24E9B', '#1E1E1E'].map(c => <i key={c} style={{ '--c': c } as CSSProperties} />)}</div>
        {text && <div className="cs-hero-text"><span className="cs-brand">Notch</span><h2>{text}</h2></div>}
      </Stage>
    </div>
  )
}

function Wings() {
  const states = [['running', 'Working on it'], ['ready', 'Done, with a soft sound'], ['needs', 'Waiting for me']] as const
  return (
    <Stage label="Three notch states: running, ready, needs you" ar="16 / 5" className="nt-wings" bg="#0B0B0D">
      <div className="cs-in nt-wings-in">
      {states.map(([s, l], i) => (
        <div key={s} className="nt-w" style={{ '--i': i } as CSSProperties}>
          <div className={`nt-mini s-${s}`}><span className="l"><i className="nt-dot" />Claude Code</span><span className="cut" /><span className="r">{s === 'running' ? <i className="nt-spin" /> : s === 'ready' ? 'ready' : 'needs you'}</span></div>
          <p>{l}</p>
        </div>
      ))}
      </div>
    </Stage>
  )
}

const LINES = ['Hey, I’m Dhairya.', 'I design products for people,', 'and lately I build them too.', 'This is Notch,', 'a small app that lives', 'right here in the notch.']
function Prompter() {
  const [ref, inView] = useInView<HTMLDivElement>(0.3)
  const i = useCycle([1300, 1300, 1300, 1300, 1300, 1800], inView)
  return (
    <div ref={ref}>
      <Stage label="Teleprompter highlighting the script line by line" ar="16 / 9" className="nt-prompt" bg="linear-gradient(160deg, #1B1830, #0D0C14)">
        <div className="nt-pr-panel">
          <div className="nt-pr-lines" style={{ transform: `translateY(${-i * 13}cqw)` }}>
            {LINES.map((l, k) => <p key={k} className={k === i ? 'now' : k < i ? 'past' : ''}>{l}</p>)}
          </div>
          <div className="nt-wave">{Array.from({ length: 18 }, (_, k) => <i key={k} style={{ '--k': k } as CSSProperties} />)}</div>
        </div>
      </Stage>
    </div>
  )
}

function Clips() {
  return (
    <Stage label="Copied items stacking up in the notch" ar="1 / 1" className="nt-clips" bg="#ECEBF5">
      <div className="nt-cl-panel">
        <div className="nt-tabs"><span>Home</span><span className="on">Clips</span><span>Prompter</span></div>
        {[0, 1, 2, 3].map(i => <div key={i} className={`nt-clip${i === 1 ? ' img' : ''}`} style={{ '--i': i } as CSSProperties}><span className="k" /><i style={{ width: `${[72, 40, 86, 56][i]}%` }} /></div>)}
      </div>
    </Stage>
  )
}

function Principles() {
  const p = [['Nothing leaves the Mac', 'Private by default'], ['No paid APIs', 'Costs nothing to run'], ['Designed before code', 'Mockups and tokens first'], ['Apple-native feel', 'SF Pro, pure black, springs']]
  return (
    <Stage label="Principles Notch is built on" ar="1 / 1" className="nt-princ" bg="#111">
      <div className="cs-in nt-princ-in">{p.map(([t, d], i) => <div key={t} className="nt-pr-row" style={{ '--i': i } as CSSProperties}><span className="tick" /><div><b>{t}</b><span>{d}</span></div></div>)}</div>
    </Stage>
  )
}

export function NotchBody() {
  return (
    <>
      <Block cap={<Caption k="Status" t="Know when Claude needs you." d="My Claude Code sessions show up in the notch wings: running, ready, or waiting for me." />}>
        <Wings />
      </Block>
      <Block cap={<Caption k="Teleprompter" t="A teleprompter that listens." d="Paste a script. My voice moves the highlight, line by line." />}>
        <Prompter />
      </Block>
      <Block cap={<Caption k="Everyday" t="Everything I copy, one hover away." />} split>
        <Clips />
        <Principles />
      </Block>
    </>
  )
}
