'use client'

// About page, in the home board's look (white, ink, one purple, Lufga + Fustat).
// A normal scrolling page, not a canvas. The TL;DR switch scratches out the
// filler in the story and highlights the lines that matter.

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import SiteNav from '@/app/components/SiteNav'
import SiteFooter from '@/app/components/SiteFooter'
import AskBox from '@/app/components/AskBox'
import VideoBlock from '@/app/components/VideoBlock'
import { LOGOS } from './logos'

/* ───── story: F = filler (scratched in TL;DR), K = key line (highlighted) ───── */
const F = ({ children }: { children: ReactNode }) => <span className="ab-f">{children}</span>
const K = ({ children }: { children: ReactNode }) => <span className="ab-k">{children}</span>

function Story() {
  return (
    <>
      <p><F>I’m a product designer based in Delhi.</F> <K>I design digital products, and more and more I build working versions of them myself, with AI.</K> <F>Right now that means AI workflows for US law firms at AlphaLaw. Before that, client apps across fitness, HR and SaaS, and a platform for farmers at ONO Ark.</F></p>
      <p><F>I studied marketing, not design, and came to it through curiosity.</F> <K>What I care about is the problem under the screen.</K> <F>If we work together, you get someone who asks why before what,</F> <K>and can build a working version of the answer too.</K></p>
    </>
  )
}

const JOURNEY = [
  { when: 'College', title: 'The detour', text: 'I studied marketing at NMIMS. A college project put Figma in front of me, and one shortcut, the Alt key, sent me down a rabbit hole.' },
  { when: 'First job', title: 'Simple is hard work', text: 'As the only designer at ONO, I pulled several separate products into one simple app for farmers. That’s where I learned to design for people, not for screens.' },
  { when: '2025 to 2026', title: 'Many clients, many problems', text: 'At Appeneure: six-plus international clients and eight-plus shipped projects across fitness, HR, SaaS and productivity.' },
  { when: '2026', title: 'The designer who builds', text: 'I started building my own tools with Claude Code: a practice hub 700+ people used, an app in my Mac’s notch, a studio that edits my reels.' },
  { when: 'Now', title: 'AI, with care', text: 'At AlphaLaw, designing the AI workflows and design system of a case management platform for US personal injury firms.' },
]

const PRINCIPLES = [
  { n: '01', t: 'Problem before pixels', d: 'The interface is the last step. First: what is actually going wrong, and for whom.' },
  { n: '02', t: 'Trade-offs, out loud', d: 'Good design is mostly choosing what not to do, and getting everyone to agree on it.' },
  { n: '03', t: 'Build it to know it', d: 'A working version answers questions a mockup can’t. So I prototype in code early.' },
  { n: '04', t: 'Design for the hard day', d: 'Tired, stressed, in a hurry. If it works for that person, it works for everyone.' },
]

/* ───── data (real facts only; blanks are marked for Dhairya to fill) ───── */
const EXPERIENCE = [
  {
    when: '2026 to now', role: 'Product Designer', org: 'AlphaLaw', where: 'Remote', mono: 'A', tint: '#E6F4EA', ink: '#1F6B3A',
    text: 'AI case management for US personal injury law firms: design system and AI review flows.',
    tags: ['Legal tech', 'AI workflows', 'Design system'],
  },
  {
    when: 'Oct 2025 to Aug 2026', role: 'Product Designer', org: 'Appeneure', where: 'Noida', mono: 'Ap', tint: '#EEE8FF', ink: '#5B2BD6',
    text: 'Primary designer on client apps and in-house products. 6+ international clients, 8+ shipped projects.',
    tags: ['Client work', 'Mobile apps', 'SaaS'],
  },
  {
    when: '8 months', role: 'Sole Designer', org: 'ONO Ark', where: 'Bengaluru', mono: 'O', tint: '#FFF1D6', ink: '#9A5B00',
    text: 'Admin ERP revamp, the design system, and mOS: several products merged into one simple app for farmers.',
    tags: ['Agri-tech', 'ERP', 'Design system'],
  },
]

const BUILT = [
  { name: 'Notch', kind: 'Mac app', status: 'In daily use', art: 'notch',
    text: 'A native macOS app that lives in the MacBook notch: clipboard, teleprompter, music, calendar, focus, and the live status of my Claude Code sessions.' },
  { name: 'Content Studio', kind: 'Mac app', status: 'In use', art: 'studio',
    text: 'One app for my reels, from idea to posted. I direct, and Claude edits in my brand: captions, graphics, effects and sound from my own library.' },
  { name: 'Rasoi', kind: 'Web app', status: 'Live', art: 'rasoi', href: 'https://rasoi.dhairya.work',
    text: 'An AI-powered meal planner for Indian households, designed and built solo as an installable web app.' },
  { name: 'This website', kind: 'Next.js', status: 'You’re on it', art: 'site',
    text: 'The board on the home page, with pan, zoom, markers, stickies and stamps, designed in Figma and built with Claude Code.' },
]

const MEMORIES: { src?: string; cap: string; alt: string }[] = [
  { src: '/about-photo-1.webp', cap: 'Add a caption', alt: 'Dhairya laughing at his desk at sunset' },
  { src: '/about-photo-2.webp', cap: 'Add a caption', alt: 'Dhairya leaning on a sea wall' },
  { src: '/about-photo-3.webp', cap: 'Add a caption', alt: 'Dhairya sitting on a field in front of an old building' },
  { src: '/about-photo-4.webp', cap: 'Add a caption', alt: 'Dhairya standing in a white doorway' },
  { cap: 'Add a memory', alt: '' },
  { cap: 'Add a sketch', alt: '' },
]

/* ───── small pieces ───── */
function Tag({ children, tone = 'grey' }: { children: ReactNode; tone?: 'grey' | 'purple' | 'yellow' }) {
  return <span className={`ab-tag ab-tag-${tone}`}>{children}</span>
}

function Cursor({ name, style }: { name: string; style?: CSSProperties }) {
  return (
    <span className="ab-cursor" style={style} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 2.5 19.5 10l-6.8 2.1L9.6 19Z" fill="#8549FB" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
      <span>{name}</span>
    </span>
  )
}

function BuiltArt({ kind }: { kind: string }) {
  if (kind === 'notch') return (
    <div className="ba ba-notch">
      <div className="ba-notch-bar"><i className="ba-dot" /><span>Claude Code</span><b>ready</b></div>
      <div className="ba-notch-panel">{['Home', 'Clips', 'Prompter', 'Music', 'Focus'].map((t, i) => <span key={t} className={i === 0 ? 'on' : undefined}>{t}</span>)}</div>
    </div>
  )
  if (kind === 'studio') return (
    <div className="ba ba-studio">
      <div className="ba-track">{[34, 18, 26, 22].map((w, i) => <i key={i} style={{ flexGrow: w }} />)}</div>
      <div className="ba-track ba-t2">{[12, 30, 16, 20, 22].map((w, i) => <i key={i} style={{ flexGrow: w }} />)}</div>
      <div className="ba-track ba-t3">{[50, 50].map((w, i) => <i key={i} style={{ flexGrow: w }} />)}</div>
      <span className="ba-head" />
    </div>
  )
  if (kind === 'rasoi') return (
    <div className="ba ba-rasoi"><div className="ba-thali">{[0, 1, 2, 3, 4].map(i => <i key={i} style={{ '--a': `${i * 72 - 90}deg` } as CSSProperties} />)}<b /></div></div>
  )
  return (
    <div className="ba ba-site"><span className="ba-sticky" /><Cursor name="You" style={{ left: '58%', top: '44%' }} /></div>
  )
}

/* drag-to-scroll carousel with arrow buttons */
function Memories() {
  const ref = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const update = () => { const el = ref.current; if (!el) return; setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 }) }
  useEffect(() => {
    const el = ref.current; if (!el) return
    update()
    let drag: { x: number; s: number; moved: boolean } | null = null
    const down = (e: PointerEvent) => { if (e.pointerType !== 'mouse' || e.button) return; drag = { x: e.clientX, s: el.scrollLeft, moved: false }; el.classList.add('dragging') }
    const move = (e: PointerEvent) => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 3) drag.moved = true; el.scrollLeft = drag.s - dx }
    const up = () => { if (!drag) return; drag = null; el.classList.remove('dragging') }
    el.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
    el.addEventListener('scroll', update, { passive: true })
    return () => { el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); el.removeEventListener('scroll', update) }
  }, [])
  const go = (d: number) => { const el = ref.current; if (el) el.scrollBy({ left: d * (el.clientWidth * 0.7), behavior: 'smooth' }) }
  return (
    <div className="ab-mem">
      <div className="ab-mem-track" ref={ref} tabIndex={0} aria-label="Memories, scroll sideways">
        {MEMORIES.map((m, i) => (
          <figure key={i} className={`ab-pol${m.src ? '' : ' empty'}`} style={{ '--r': `${[-3, 2.5, -1.5, 3, -2.5, 2][i % 6]}deg` } as CSSProperties}>
            <span className="ab-tape" aria-hidden="true" />
            {m.src ? <img src={m.src} alt={m.alt} draggable={false} /> : <span className="ab-pol-empty">+</span>}
            <figcaption>{m.cap}</figcaption>
          </figure>
        ))}
      </div>
      <div className="ab-mem-nav">
        <button aria-label="Previous" disabled={edge.start} onClick={() => go(-1)}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
        <button aria-label="Next" disabled={edge.end} onClick={() => go(1)}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
      </div>
    </div>
  )
}

export default function AboutPage() {
  const [tldr, setTldr] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  // stagger the scratch and highlight sweeps in reading order
  useEffect(() => {
    rootRef.current?.querySelectorAll<HTMLElement>('.ab-f, .ab-k').forEach((el, i) => el.style.setProperty('--i', String(i)))
  }, [])

  // gentle fade-up as sections enter
  useEffect(() => {
    const els = rootRef.current?.querySelectorAll('.ab-reveal') ?? []
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -10% 0px' })
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <div className="wk-root ab-root" ref={rootRef}>
      <div className="wk-frame" aria-hidden="true" />
      <SiteNav active="about" />

      {/* Hero */}
      <header className="ab-hero">
        <div className="ab-wrap ab-hero-grid">
          <div className="ab-hero-text">
            <Tag tone="purple">About me</Tag>
            <h1>Hey, I’m Dhairya.</h1>
            <p className="ab-hero-sub">I design products for people, and lately I build them too.</p>
            <p className="ab-say"><span className="ab-say-name">Dhairya</span><span className="ab-say-ipa">DHAI-rya</span><span className="ab-say-mean">means patience in Hindi</span></p>
          </div>
          <div className="ab-hero-art">
            <div className="ab-portrait"><img src="/about/portrait.webp" alt="Dhairya in profile, against a blue patterned wall" draggable={false} /></div>
            <div className="ab-hero-sticky">Product designer<br />based in Delhi</div>
            <Cursor name="Dhairya" style={{ right: '-6%', top: '18%' }} />
          </div>
        </div>
      </header>

      {/* Intro video: plays here, docks bottom-right on scroll */}
      <section className="ab-video ab-wrap" aria-label="Intro video">
        <VideoBlock title="Dhairya, in a minute" label="Watch the intro" />
      </section>

      {/* Story with TL;DR */}
      <section className={`ab-story ab-wrap${tldr ? ' is-tldr' : ''}`} aria-labelledby="ab-story-h">
        <div className="ab-story-head">
          <div>
            <Tag>Who I am</Tag>
            <h2 id="ab-story-h"><span className="ab-swap"><span className={tldr ? 'out' : ''}>The longer version</span><span className={tldr ? '' : 'out'}>The short version</span></span></h2>
          </div>
          <div className="ab-tldr">
            <span className="ab-read">{tldr ? '10 sec read' : '40 sec read'}</span>
            <button role="switch" aria-checked={tldr} className={`ab-switch${tldr ? ' on' : ''}`} onClick={() => setTldr(v => !v)}>
              <span className="ab-switch-track"><span className="ab-switch-knob" /></span>
              <span className="ab-switch-label">TL;DR</span>
            </button>
          </div>
        </div>
        <div className="ab-story-body"><Story /></div>
      </section>

      {/* Journey */}
      <section className="ab-sec ab-wrap ab-reveal" aria-labelledby="ab-jr-h">
        <Tag>My journey</Tag>
        <h2 id="ab-jr-h">From marketing student to a designer who builds</h2>
        <ol className="ab-jr">
          {JOURNEY.map((j, i) => (
            <li key={j.title} style={{ '--i': i } as CSSProperties}>
              <span className="ab-jr-dot" aria-hidden="true" />
              <span className="ab-jr-when">{j.when}</span>
              <b>{j.title}</b>
              <p>{j.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* How I think */}
      <section className="ab-sec ab-wrap ab-reveal" aria-labelledby="ab-th-h">
        <Tag tone="purple">How I think</Tag>
        <h2 id="ab-th-h">What I believe about design</h2>
        <div className="ab-th">
          {PRINCIPLES.map(p => <div key={p.n} className="ab-th-card"><span>{p.n}</span><b>{p.t}</b><p>{p.d}</p></div>)}
        </div>
      </section>

      {/* Experience */}
      <section className="ab-sec ab-wrap ab-reveal" aria-labelledby="ab-exp-h">
        <Tag>Experience</Tag>
        <h2 id="ab-exp-h">Where I’ve worked</h2>
        <ol className="ab-xp">
          {EXPERIENCE.map(x => (
            <li key={x.org}>
              <span className="ab-mono" style={{ background: x.tint, color: x.ink }}>{x.mono}</span>
              <div className="ab-xp-main">
                <div className="ab-xp-top"><b>{x.org}</b><span>{x.when}</span></div>
                <span className="ab-xp-role">{x.role}{x.where ? ` · ${x.where}` : ''}</span>
                <p>{x.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Tool stack: a looping row of logos */}
      <section className="ab-sec ab-reveal" aria-labelledby="ab-stack-h">
        <div className="ab-wrap">
          <Tag>Tool stack</Tag>
          <h2 id="ab-stack-h">What I work with</h2>
        </div>
        <div className="ab-logos" aria-label={LOGOS.map(l => l.n).join(', ')} role="img">
          <div className="ab-logos-track">
            {[0, 1].map(k => (
              <div key={k} className="ab-logos-set" aria-hidden={k === 1}>
                {LOGOS.map(l => (
                  <span key={l.n} className="ab-logo" title={l.n}>
                    <svg viewBox={`0 0 ${l.w} ${l.h}`} dangerouslySetInnerHTML={{ __html: l.body }} />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools I've built */}
      <section className="ab-sec ab-wrap ab-reveal" aria-labelledby="ab-built-h">
        <Tag>Side projects</Tag>
        <h2 id="ab-built-h">Tools I’ve built for myself</h2>
        <p className="ab-lede">Small products I designed and built with Claude Code, because I wanted them to exist.</p>
        <div className="ab-built">
          {BUILT.map(b => {
            const inner = (
              <>
                <BuiltArt kind={b.art} />
                <div className="ab-built-txt">
                  <div className="ab-built-top"><b>{b.name}</b><span className={`ab-status s-${b.status === 'Live' ? 'live' : b.status === 'In progress' ? 'wip' : 'use'}`}>{b.status}</span></div>
                  <span className="ab-built-kind">{b.kind}</span>
                  <p>{b.text}</p>
                  {b.href && <span className="ab-built-link">Open {b.href.replace('https://', '')} ↗</span>}
                </div>
              </>
            )
            return b.href
              ? <a key={b.name} className="ab-built-card" href={b.href} target="_blank" rel="noreferrer">{inner}</a>
              : <div key={b.name} className="ab-built-card">{inner}</div>
          })}
        </div>
      </section>

      {/* Memories */}
      <section className="ab-sec ab-reveal" aria-labelledby="ab-mem-h">
        <div className="ab-wrap">
          <Tag tone="yellow">Off the clock</Tag>
          <h2 id="ab-mem-h">A few memories</h2>
        </div>
        <Memories />
      </section>

      <SiteFooter line="Let’s build something together." />
      <AskBox />
    </div>
  )
}
