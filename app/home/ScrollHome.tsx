'use client'

// The scroll home (lab only for now). It opens on a reel cut from the project
// walkthroughs. As you scroll, the reel shrinks into the gap in "Dhairya ___ Narang"
// while the name comes into focus (after shahstudios.xyz). Then everything at a
// glance: who I am, where I've worked, what I hold to, selected work, the archive
// and a way to start a project.
//
// variant 'board' keeps the dotted board frame (content scrolls inside it, like Work);
// variant 'page' is a plain full-width page.
//
// Smoothness: the reel only ever moves by transform (one uniform scale and a
// translate). The name is one layer whose blur and opacity change as you scroll;
// the browser blurs it on the GPU, so the text itself is never redrawn.

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useRouter } from 'next/navigation'
import SiteNav from '@/app/components/SiteNav'
import SiteFooter from '@/app/components/SiteFooter'
import SocialRail from '@/app/components/SocialRail'
import AskBox from '@/app/components/AskBox'
import { go } from '@/app/lib/go'
import { PROJECTS } from '@/app/work/projects'
import { JOURNEY, BELIEFS } from '@/app/about/AboutV2'
import { ITEMS } from '@/app/archive/items'
import './scroll-home.css'

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t: number) => 1 - Math.pow(1 - t, 3)

// the picture for each selected project, and its walkthrough for hover
const MEDIA: Record<string, { img: string; video?: string; phones?: string[] }> = {
  'dmat-prep': { img: '/work/dmat/landing.webp', video: '/work/dmat/walk.mp4' },
  'era-fit': { img: '', phones: ['/work/era/onboarding-1.webp', '/work/era/core-1.webp', '/work/era/core-4.webp'] },
  notch: { img: '/work/notch/walk-poster.webp', video: '/work/notch/walk-crop.mp4' },
  'content-studio': { img: '/work/studio/walk-poster.webp', video: '/work/studio/walk.mp4' },
}

function Arrow() {
  return <svg className="sh-arw" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
}

function Clock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
    const tick = () => setT(f.format(new Date()))
    tick(); const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return <span suppressHydrationWarning>{t ? `${t.replace(',', '')} IST` : ''}</span>
}

function Name() {
  return (
    <div className="sh-name">
      <div className="sh-row">
        <span className="sh-w">Dhairya</span>
        <span className="sh-slot" data-slot="" />
        <span className="sh-w">Narang</span>
      </div>
      <div className="sh-row sub"><span className="sh-w">Product designer</span></div>
    </div>
  )
}

function WorkRow({ p, i, onOpen }: { p: (typeof PROJECTS)[number]; i: number; onOpen: (e: MouseEvent, href: string) => void }) {
  const m = MEDIA[p.slug]
  const vid = useRef<HTMLVideoElement>(null)
  const href = `/work/${p.slug}`
  const enter = () => { const v = vid.current; if (v) { v.currentTime = 0; v.play().catch(() => {}) } }
  const leave = () => vid.current?.pause()
  return (
    <a className="sh-proj sh-rv" href={href} onClick={e => onOpen(e, href)} onMouseEnter={enter} onMouseLeave={leave} style={{ ['--d' as string]: `${i * 60}ms` }}>
      <div className="sh-media" style={{ background: p.tint }}>
        {m.phones ? (
          <div className="sh-phones">{m.phones.map(s => /* eslint-disable-next-line @next/next/no-img-element */ <img key={s} src={s} alt="" loading="lazy" />)}</div>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.img} alt="" loading="lazy" />
            {m.video && <video ref={vid} src={m.video} muted playsInline loop preload="none" aria-hidden="true" />}
          </>
        )}
      </div>
      <div className="sh-pinfo">
        <span className="sh-meta">{p.kind} · {p.platform} · {p.year}</span>
        <h3>{p.name}</h3>
        <p>{p.oneLiner}</p>
        <span className="sh-more">View case study <Arrow /></span>
      </div>
    </a>
  )
}

export default function ScrollHome({ variant }: { variant: 'board' | 'page' }) {
  const router = useRouter()
  const root = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLElement>(null)
  const film = useRef<HTMLDivElement>(null)
  const reel = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  const open = (e: MouseEvent, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault(); go(router, href)
  }

  // the reel: measure where the slot is, then each frame place the film between
  // "covers the stage" and "sits in the slot"
  useEffect(() => {
    const sec = hero.current!, f = film.current!, el = root.current!
    const slot = el.querySelector<HTMLElement>('.sh-name [data-slot]')!
    const name = el.querySelector<HTMLElement>('.sh-name')!
    const meta = el.querySelector<HTMLElement>('.sh-meta-row')!
    let raf = 0, geo = { sx: 0, sy: 0, w: 0, h: 0, s0: 1, cx: 0, cy: 0 }
    let lastBlur = -1
    const measure = () => {
      // the slot's box inside the sticky stage, at rest
      const stage = sec.querySelector<HTMLElement>('.sh-stage')!
      // the name always fits the stage, clear of the social rail
      name.style.fontSize = ''
      const base = parseFloat(getComputedStyle(name).fontSize)
      const room = stage.clientWidth - (stage.clientWidth < 700 ? 32 : 150)
      const wide = Math.max(...[...name.querySelectorAll<HTMLElement>('.sh-row')].map(r => {
        const kids = [...r.children] as HTMLElement[], cs = getComputedStyle(r), gap = parseFloat(cs.columnGap) || 0
        if (cs.flexDirection === 'column') return Math.max(...kids.map(k => k.offsetWidth))
        return kids.reduce((w, k) => w + k.offsetWidth, 0) + gap * (kids.length - 1)
      }))
      if (wide > room) name.style.fontSize = (base * room / wide).toFixed(2) + 'px'
      const sr = stage.getBoundingClientRect(), r = slot.getBoundingClientRect()
      const w = r.width, h = r.height
      // at the start the reel nearly fills the board, just under the nav
      const narrow = sr.width < 700
      const side = narrow ? 10 : 18, top = narrow ? 66 : 70, foot = narrow ? 90 : 18
      const W0 = Math.min(sr.width - side * 2, (sr.height - top - foot) * (w / h))
      const H0 = W0 * (h / w)
      geo = { sx: r.left - sr.left + w / 2, sy: r.top - sr.top + h / 2, w, h, s0: W0 / w, cx: sr.width / 2, cy: narrow ? sr.height * 0.44 : top + H0 / 2 }
      // the small details sit just under the name, like a film slate
      const nb = name.getBoundingClientRect()
      meta.style.top = (nb.bottom - sr.top + (narrow ? 22 : 34)) + 'px'
      f.style.width = w + 'px'; f.style.height = h + 'px'
      f.style.left = (geo.sx - w / 2) + 'px'; f.style.top = (geo.sy - h / 2) + 'px'
      frame()
    }
    const frame = () => {
      raf = 0
      const r = sec.getBoundingClientRect(), vh = innerHeight
      const p = clamp(-r.top / Math.max(1, r.height - vh))
      const k = ease(clamp(p / 0.62))                      // shrink over the first 62%
      const s = geo.s0 + (1 - geo.s0) * k
      const dx = (geo.cx - geo.sx) * (1 - k), dy = (geo.cy - geo.sy) * (1 - k)
      f.style.transform = `translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0) scale(${s.toFixed(4)})`
      sec.style.setProperty('--k', k.toFixed(4))
      meta.style.opacity = clamp((p - 0.36) / 0.22).toFixed(3)
      // while the reel is the cinema screen, the ask bar and the rail step aside
      el.classList.toggle('sh-cine', k < 0.55)
      // the name arrives out of a heavy blur and settles as the reel lands
      const a = clamp((p - 0.06) / 0.2), b = clamp((p - 0.1) / 0.55)
      // the blur moves in 2px steps, so the browser re-blurs a few dozen times, not every frame
      const blur = Math.round(36 * Math.pow(1 - b, 1.6) / 2) * 2
      name.style.opacity = a.toFixed(3)
      if (blur !== lastBlur) { name.style.filter = blur ? `blur(${blur}px)` : 'none'; lastBlur = blur }
      name.style.transform = `scale(${(1 + 0.05 * (1 - b)).toFixed(4)})`
      // play only while the reel can be seen
      const v = reel.current
      if (v) { const show = r.bottom > 0 && r.top < vh; if (show && v.paused) v.play().catch(() => {}); if (!show && !v.paused) v.pause() }
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(frame) }
    measure()
    document.fonts?.ready.then(measure)
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', measure)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', measure); cancelAnimationFrame(raf) }
  }, [variant])

  // pick one file by how many pixels the screen really has: 720p for phones,
  // 1080p for most laptops, 1440p for large or high-density screens
  useEffect(() => {
    const v = reel.current; if (!v) return
    const px = innerWidth * Math.min(2, devicePixelRatio || 1)
    v.src = innerWidth < 900 ? '/home/reel-720.mp4?v=7' : px > 2200 ? '/home/reel-1440.mp4?v=7' : '/home/reel.mp4?v=7'
    v.play().catch(() => {})
  }, [])

  // sections fade up once as they arrive
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.15, rootMargin: '0px 0px -6% 0px' })
    root.current!.querySelectorAll('.sh-rv').forEach(n => io.observe(n))
    return () => io.disconnect()
  }, [variant])

  const strip = ITEMS.filter((_, i) => i % 2 === 0).slice(0, 14)

  return (
    <div className={`sh-root sh-${variant}${variant === 'board' ? ' wk-root' : ''}`} ref={root}>
      {variant === 'board' && <div className="wk-frame" aria-hidden="true" />}
      <SiteNav active="home" />

      <section className="sh-hero" ref={hero} aria-label="Dhairya Narang, product designer">
        <div className="sh-stage">
          <Name />
          <div className="sh-film" ref={film}>
            <video ref={reel} poster="/home/reel-poster.webp?v=7" muted playsInline loop autoPlay preload="auto" aria-label="Showreel: design process, ERA Fit, dMAT Prep, Notch and Content Studio" />
            <button className="sh-unmute" onClick={() => { const v = reel.current; if (!v) return; v.muted = !v.muted; setMuted(v.muted); if (!v.muted) v.play().catch(() => {}) }} aria-pressed={!muted}>{muted ? 'Unmute' : 'Mute'}</button>
          </div>
          <div className="sh-meta-row" aria-hidden="true">
            <span className="m-l">28.61° N / 77.21° E</span>
            <span className="m-c"><Clock /></span>
            <span className="m-r">Design / Build</span>
            <span className="m-list">Product design<br />AI workflows<br />Working prototypes</span>
          </div>
        </div>
      </section>

      <main className="sh-body">
        <section className="sh-sec sh-intro">
          <h2 className="sh-big sh-rv">I turn napkin sketches into products people love using.</h2>
          <div className="sh-intro-side sh-rv">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/about/portrait.webp" alt="Dhairya Narang" loading="lazy" />
            <div>
              <p>I’m Dhairya, a product designer in Delhi. I taught myself design after a marketing degree, then shipped 8+ products for clients across fitness, HR, SaaS and law. Today I design AI workflows at AlphaLaw.</p>
              <p>Outside work I build my own tools with Claude Code, from the first sketch to the version people use every day.</p>
              <a className="sh-link" href="/about" onClick={e => open(e, '/about')}>More about me <Arrow /></a>
            </div>
          </div>
        </section>

        <section className="sh-sec sh-journey">
          <span className="sh-k sh-rv">Where I’ve worked</span>
          <ol>
            {JOURNEY.map((j, i) => (
              <li key={j.where} className="sh-rv" style={{ ['--d' as string]: `${i * 70}ms` }}>
                <span className="when">{j.when}</span><b>{j.where}</b><span className="line">{j.line}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="sh-sec sh-beliefs">
          <span className="sh-k sh-rv">What I hold to</span>
          <div className="sh-bgrid">
            {BELIEFS.map((b, i) => (
              <div key={b.t} className="sh-belief sh-rv" style={{ ['--d' as string]: `${i * 80}ms` }}>
                <h3>{b.t}</h3><p>{b.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="sh-sec sh-work">
          <div className="sh-headrow sh-rv">
            <span className="sh-k">Selected work</span>
            <a className="sh-link" href="/work" onClick={e => open(e, '/work')}>All work <Arrow /></a>
          </div>
          <div className="sh-projs">
            {PROJECTS.map((p, i) => <WorkRow key={p.slug} p={p} i={i} onOpen={open} />)}
          </div>
        </section>

        <section className="sh-sec sh-arch">
          <div className="sh-headrow sh-rv">
            <div>
              <span className="sh-k">The archive</span>
              <h2 className="sh-mid">Older projects, early sprints and screens that didn’t make the case studies.</h2>
            </div>
            <a className="sh-link" href="/archive" onClick={e => open(e, '/archive')}>Explore the archive <Arrow /></a>
          </div>
          <a className="sh-strip" href="/archive" onClick={e => open(e, '/archive')} aria-label="Explore the archive">
            <div className="sh-track">
              {[...strip, ...strip].map((it, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={`/archive/${it.id}.webp`} alt="" loading="lazy" style={{ aspectRatio: `${it.w} / ${it.h}` }} />
              ))}
            </div>
          </a>
        </section>

        <section className="sh-sec sh-cta sh-rv">
          <h2>Have an idea?<br />Let’s make it <em>real.</em></h2>
          <p>Tell me what you’re making. I reply by email within a day or two.</p>
          <div className="sh-btns">
            <a className="sh-btn pri" href="/contact#book" onClick={e => open(e, '/contact#book')}>Book a call <Arrow /></a>
            <a className="sh-btn" href="/contact" onClick={e => open(e, '/contact')}>Send a message</a>
          </div>
        </section>
      </main>

      <div className="sh-foot"><SiteFooter /></div>
      <SocialRail />
      <AskBox />
    </div>
  )
}
