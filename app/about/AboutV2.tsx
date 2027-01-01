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
const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

function Arrow() {
  return <span className="av-arw" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" /></svg></span>
}

export default function AboutV2() {
  const router = useRouter()
  const root = useRef<HTMLDivElement>(null)
  const reel = useRef<HTMLElement>(null)
  const vid = useRef<HTMLVideoElement>(null)
  const media = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const clock = useRef<HTMLSpanElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const userPaused = useRef(false)   // paused by the visitor: never resume on our own
  const autoPaused = useRef(false)   // paused by us while muted and out of view
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [dur, setDur] = useState(0)
  const [held, setHeld] = useState(false)  // stopped by the visitor, at the end, or the browser refused to start it

  // one scroll loop drives the reel and the beliefs
  useEffect(() => {
    const el = root.current!
    let raf = 0
    const frame = () => {
      raf = 0
      const vh = innerHeight
      if (reel.current && media.current && box.current && vid.current) {
        // read everything first, then write
        const r = reel.current.getBoundingClientRect()
        const m = media.current.getBoundingClientRect(), b = box.current.getBoundingClientRect()
        const p = clamp(-r.top / ((r.height - vh) * 0.75))
        // the visible card, from its resting place to the whole frame
        // (on a phone the card stays a 16:9 card in the middle of the screen)
        const g = innerWidth > 900 ? p : 0
        const rx = (b.left - m.left) * (1 - g), ry = (b.top - m.top) * (1 - g)
        const rw = b.width + (m.width - b.width) * g, rh = b.height + (m.height - b.height) * g
        // on a laptop the film always fills the card, whatever its shape, with no black bars (the
        // edges are trimmed instead); on a phone, where the card is 16:9, it shows the whole picture.
        // Moved by transform only
        const cw = innerWidth > 900 ? Math.max(rw, rh * 16 / 9) : Math.min(rw, rh * 16 / 9), ch = cw * 9 / 16
        const s = media.current.style
        reel.current.style.setProperty('--p', p.toFixed(4))
        s.setProperty('--rx', `${rx.toFixed(1)}px`); s.setProperty('--ry', `${ry.toFixed(1)}px`)
        s.setProperty('--rw', `${rw.toFixed(1)}px`); s.setProperty('--rh', `${rh.toFixed(1)}px`)
        s.setProperty('--cy', `${(ry + (rh - ch) / 2).toFixed(1)}px`); s.setProperty('--ch', `${ch.toFixed(1)}px`)
        vid.current.style.transform = `translate3d(${(rx + (rw - cw) / 2).toFixed(2)}px, ${(ry + (rh - ch) / 2).toFixed(2)}px, 0) scale(${(cw / m.width).toFixed(5)})`
        // muted, it rests while out of view; with sound on it keeps going as you scroll
        const v = vid.current, show = r.bottom > 0 && r.top < vh
        if (!show && v.muted && !v.paused) { autoPaused.current = true; v.pause() }
        if (show && autoPaused.current && v.paused) { autoPaused.current = false; v.play().catch(() => {}) }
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

  // the intro starts on its own. With sound if the browser allows it (you've already
  // clicked somewhere on the site), muted otherwise, with an Unmute button
  useEffect(() => {
    const v = vid.current!
    const muted = () => { v.muted = true; return v.play().catch(() => setHeld(true)) }
    if (navigator.userActivation?.hasBeenActive) { v.muted = false; v.play().catch(muted) } else muted()
    // the progress bar follows the film every frame while it plays
    let raf = 0
    const tick = () => {
      const d = v.duration || 0
      if (fill.current) fill.current.style.transform = `scaleX(${d ? v.currentTime / d : 0})`
      if (clock.current) clock.current.textContent = fmt(v.currentTime)
      track.current?.setAttribute('aria-valuenow', String(Math.round(v.currentTime)))
      raf = v.paused ? 0 : requestAnimationFrame(tick)
    }
    const run = () => { if (!raf) raf = requestAnimationFrame(tick) }
    // the file may have loaded before the page came alive
    const meta = () => { if (v.duration) setDur(v.duration) }
    meta(); v.addEventListener('durationchange', meta)
    v.addEventListener('play', run); v.addEventListener('seeked', tick); v.addEventListener('timeupdate', run)
    return () => { v.pause(); cancelAnimationFrame(raf); v.removeEventListener('durationchange', meta); v.removeEventListener('play', run); v.removeEventListener('seeked', tick); v.removeEventListener('timeupdate', run) }
  }, [])

  // click the film to pause; again to carry on (after the end it starts over)
  const toggle = () => {
    const v = vid.current
    if (!v) return
    if (!v.paused) { userPaused.current = true; v.pause(); return }
    userPaused.current = false; autoPaused.current = false
    if (v.ended) v.currentTime = 0
    v.play().catch(() => {})
  }
  const toggleSound = () => {
    const v = vid.current
    if (!v) return
    v.muted = !v.muted
    if (!v.muted && v.paused && !userPaused.current) v.play().catch(() => {})
  }
  // scrub: press on the bar and drag
  const scrub = (e: React.PointerEvent<HTMLDivElement>) => {
    const v = vid.current, el = e.currentTarget
    if (!v || !v.duration) return
    const seek = (x: number) => { const r = el.getBoundingClientRect(); v.currentTime = clamp((x - r.left) / r.width) * v.duration }
    el.setPointerCapture(e.pointerId); seek(e.clientX)
    const move = (ev: PointerEvent) => seek(ev.clientX)
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up) }
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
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
      <section className="av-reel" ref={reel}>
        <div className="av-stick">
          <div className="av-meta">
            <b>Dhairya Narang</b>
            <span>Product Designer</span>
            <span>Working with clients worldwide</span>
          </div>
          <div className={`av-media${held ? ' is-held' : ''}`} ref={media}>
            <div className="av-box" ref={box} aria-hidden="true" />
            {/* AV1 where the browser plays it (same quality, smaller file), H.264 everywhere else */}
            <video ref={vid} playsInline preload="auto" poster="/about/intro-poster.webp" onClick={toggle}
              onPlay={() => { setPlaying(true); setHeld(false) }} onPause={e => { setPlaying(false); setHeld(userPaused.current || e.currentTarget.ended) }} onVolumeChange={e => setMuted(e.currentTarget.muted)}
              aria-label="Intro video: Dhairya on how he designs and builds products">
              <source src="/about/intro-av1.mp4?v=1" type='video/mp4; codecs="av01.0.08M.10, mp4a.40.2"' />
              <source src="/about/intro.mp4?v=1" type="video/mp4" />
            </video>
            {muted && <button className="av-unmute" onClick={toggleSound}>Unmute</button>}
            {held && <button className="av-play" onClick={toggle} aria-label="Play the intro">
              <span className="av-play-dot" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M6.67 4.58v10.84L15.42 10z" /></svg></span>
              Play
            </button>}
            {/* the controls: on hover, or while stopped */}
            <div className="av-ctrl">
              <button className="av-ic" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
                <svg viewBox="0 0 20 20" aria-hidden="true">{playing ? <path d="M6 4.5h2.6v11H6zM11.4 4.5H14v11h-2.6z" /> : <path d="M6.67 4.58v10.84L15.42 10z" />}</svg>
              </button>
              <span className="av-time" ref={clock}>0:00</span>
              <div className="av-track" ref={track} onPointerDown={scrub} role="slider" aria-label="Seek" aria-valuenow={0} aria-valuemin={0} aria-valuemax={Math.round(dur)} tabIndex={0}
                onKeyDown={e => { const v = vid.current; if (!v) return; if (e.key === 'ArrowRight') v.currentTime += 5; if (e.key === 'ArrowLeft') v.currentTime -= 5 }}>
                <span className="av-fill" ref={fill} />
              </div>
              <span className="av-time">{fmt(dur)}</span>
              <button className="av-ic" onClick={toggleSound} aria-label={muted ? 'Unmute' : 'Mute'}>
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" />{muted ? <path className="ln" d="M13 7.5l5 5M18 7.5l-5 5" /> : <path className="ln" d="M13.2 7.2a4 4 0 0 1 0 5.6M15.6 5a7 7 0 0 1 0 10" />}</svg>
              </button>
            </div>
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

      <SiteFooter />
      <SocialRail />
      <AskBox />
    </div>
  )
}
