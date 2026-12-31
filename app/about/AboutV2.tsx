'use client'

// About, built from Dhairya's Figma pass (Dec 2026, node 46:138). A two-tone
// headline with a short intro and one action, an intro video that opens to fill
// the frame as you scroll, the journey as a ledger, a "start to finish" pitch,
// the beliefs inking in word by word, and a closing card beside the portrait.

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useRouter } from 'next/navigation'
import SiteNav from '@/app/components/SiteNav'
import SiteFooter from '@/app/components/SiteFooter'
import SocialRail from '@/app/components/SocialRail'
import AskBox from '@/app/components/AskBox'
import { go } from '@/app/lib/go'

export const JOURNEY = [
  { when: 'October 2026', where: 'AlphaLaw', line: 'Designing AI workflows for US personal-injury law firms.' },
  { when: 'October 2025', where: 'Appeneure', line: 'Primary designer on 8+ shipped products for 6+ international clients.' },
  { when: 'November 2024', where: 'ONO Ark', line: 'Agri-tech startup in Bengaluru. Sole designer, merged scattered tools into one app for farmers.' },
]

export const BELIEFS = [
  { t: 'People first. Then pixels.', d: 'Every project starts with who it’s for and what their day looks like.' },
  { t: 'Simple is the hard part.', d: 'Most of the work is deciding what to leave out.' },
  { t: 'Build it to know it.', d: 'A working prototype answers questions a mockup can’t, so I build early.' },
  { t: 'Judgement is the human part.', d: 'AI makes things fast. Taste decides what’s worth making.' },
]

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

function Arrow() {
  return <span className="av-arw" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" /></svg></span>
}

export default function AboutV2() {
  const router = useRouter()
  const root = useRef<HTMLDivElement>(null)
  const reel = useRef<HTMLElement>(null)
  const vid = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  // one scroll loop drives the reel and the beliefs
  useEffect(() => {
    const el = root.current!
    let raf = 0
    const frame = () => {
      raf = 0
      const vh = innerHeight
      if (reel.current) {
        const r = reel.current.getBoundingClientRect()
        const p = clamp(-r.top / ((r.height - vh) * 0.75))
        reel.current.style.setProperty('--p', p.toFixed(4))
      }
      el.querySelectorAll<HTMLElement>('.av-belief').forEach(row => {
        const r = row.getBoundingClientRect()
        const p = clamp((vh * 0.82 - r.top) / (vh * 0.4))
        const words = row.querySelectorAll<HTMLElement>('.av-w')
        const n = Math.round(p * words.length)
        words.forEach((w, i) => w.classList.toggle('on', i < n))
        row.classList.toggle('done', p >= 1)
      })
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(frame) }
    frame()
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.18 })
    el.querySelectorAll('.av-rv').forEach(n => io.observe(n))
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); io.disconnect() }
  }, [])

  // pause and resume where you left off; after the end it starts again
  const toggle = () => {
    const v = vid.current
    if (!v) return
    if (playing) { v.pause(); setPlaying(false); return }
    if (v.ended) v.currentTime = 0
    v.muted = false; v.play().then(() => setPlaying(true)).catch(() => {})
  }
  const start = () => go(router, '/contact')

  return (
    <div className="wk-root av-root" ref={root}>
      <div className="wk-frame" aria-hidden="true" />
      <SiteNav active="about" />

      <header className="av-hero">
        <h1 className="av-h1"><span>I turn napkin sketches</span> into products people love using.</h1>
        <div className="av-intro">
          <p>I’m Dhairya, a product designer in Delhi. I taught myself design after a marketing degree, then shipped 8+ products for clients across fitness, HR, SaaS and law. Today I design AI workflows at AlphaLaw.</p>
          <p>Outside work I build my own tools with Claude Code, from the first sketch to the version people use every day. Research, design and code, in one pair of hands.</p>
          <button className="av-btn" onClick={start}>Start Project <Arrow /></button>
        </div>
      </header>

      {/* the intro video: a card on the right that opens to fill the frame */}
      <section className={`av-reel${playing ? ' is-playing' : ''}`} ref={reel}>
        <div className="av-stick">
          <div className="av-meta">
            <b>Dhairya Narang</b>
            <span>Product Designer</span>
            <span>Working with clients worldwide</span>
          </div>
          <div className="av-media">
            <img className="av-poster" src="/about/portrait.webp" alt="Dhairya in profile, against a blue patterned wall" />
            {/* AV1 where the browser plays it (same quality, smaller file), H.264 everywhere else */}
            <video ref={vid} playsInline preload="metadata" onClick={toggle} onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)}
              aria-label="Intro video: Dhairya on how he designs and builds products">
              <source src="/about/intro-av1.mp4?v=1" type='video/mp4; codecs="av01.0.08M.10, mp4a.40.2"' />
              <source src="/about/intro.mp4?v=1" type="video/mp4" />
            </video>
            <button className="av-play" onClick={toggle} aria-pressed={playing}>
              <span className="av-play-dot" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M6.67 4.58v10.84L15.42 10z" /></svg></span>
              {playing ? 'Pause' : 'Watch the intro'}
            </button>
          </div>
        </div>
      </section>

      <section className="av-sec">
        <div className="av-head av-rv">
          <h2>My Journey</h2>
          <p>From a marketing degree to designing and building products.</p>
        </div>
        <ol className="av-ledger">
          {JOURNEY.map((s, i) => (
            <li key={s.where} className="av-rv" style={{ '--i': i } as CSSProperties}>
              <span className="av-mono">{s.when}</span>
              <b>{s.where}</b>
              <p>{s.line}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="av-sec av-pitch av-rv">
        <h2>One person, start to finish</h2>
        <p>I research, design and build, so nothing gets lost between handoffs. My own tools are used by real people: dMAT Prep reached 700+ applicants through word of mouth alone. Bring me a rough idea and you’ll work with the person who owns it, from the first sketch to the version in people’s hands.</p>
      </section>

      <section className="av-sec">
        <div className="av-head av-rv">
          <h2>What I hold to</h2>
          <p>Four ideas behind every screen I design, and everything I build.</p>
        </div>
        <ol className="av-beliefs">
          {BELIEFS.map((b, i) => (
            <li key={b.t} className="av-belief">
              <span className="av-mono">{String(i + 1).padStart(2, '0')} / {String(BELIEFS.length).padStart(2, '0')}</span>
              <h3>{b.t.split(' ').map((w, k) => <span key={k} className="av-w">{w} </span>)}</h3>
              <p>{b.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="av-sec av-end">
        <div className="av-card av-rv">
          <h2>Have an idea?<br />Let’s make it <em>real.</em></h2>
          <button className="av-btn av-btn-lg" onClick={start}>Start Project <Arrow /></button>
        </div>
        <div className="av-portrait av-rv"><img src="/about/portrait.webp" alt="" loading="lazy" /></div>
      </section>

      <SiteFooter bare />
      <SocialRail />
      <AskBox />
    </div>
  )
}
