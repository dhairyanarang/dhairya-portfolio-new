'use client'

// Case study, iteration 2. Learned from an editorial case-study layout (Ashish
// Tewari's Amble page): an oversized title with a one-line summary, one big
// staged cover, a facts row with column rules, then the story as rows with a
// sticky label on the left and a large statement on the right, a "live site"
// section that scrolls the real page, and a full-bleed card for the next project.
// Kept in our own look: grey frame, Lufga + Fustat, one purple, real screens only.

import { Fragment, useEffect, useRef, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import SiteNav from '@/app/components/SiteNav'
import SiteFooter from '@/app/components/SiteFooter'
import SocialRail from '@/app/components/SocialRail'
import AskBox from '@/app/components/AskBox'
import { go } from '@/app/lib/go'
import { PROJECTS, LIST, projectBySlug } from '../projects'
import { SHOWCASE } from '../showcase'
import { CASES } from '../cases'
import { Count } from './kit'
import Iteration from './Iteration'
import DeskMockup, { MOCKUPS } from '../DeskMockup'
import PosterVideo from '@/app/components/PosterVideo'

// the real page, scrolled inside a browser frame (only where a full-length capture exists)
const LIVE: Record<string, { desk: string; phone?: string }> = {}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

function Cover({ slug, tint }: { slug: string; tint: string }) {
  const p = projectBySlug(slug)!
  const l = LIST[slug]
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => { ref.current?.play().catch(() => {}) }, [])
  if (MOCKUPS[slug]) return <DeskMockup slug={slug} video={l.video} poster={l.poster} />
  if (l.video) return (
    <div className="cv-stage" style={{ background: tint }}>
      <div className="cv-window"><PosterVideo ref={ref} src={l.video} poster={l.poster} autoPlay priority /></div>
    </div>
  )
  const Hero = SHOWCASE[p.art].Hero
  return <div className="cv-stage cv-art"><Hero /></div>
}

function Words({ text }: { text: string }) {
  return <>{text.split(' ').map((w, i) => <span key={i} className="cv-w">{w} </span>)}</>
}

function Row({ label, statement, children, text, full }: { label: string; statement: string; text?: string; children?: ReactNode; full?: boolean }) {
  return (
    <section className={`cv-row${full ? ' cv-full' : ''}`}>
      <h2 className="cv-label"><span>{label}</span></h2>
      <div className="cv-body">
        <p className="cv-statement"><Words text={statement} /></p>
        {text && <p className="cv-text cv-rv">{text}</p>}
        {children && !full && <div className="cv-vis cv-rv">{children}</div>}
      </div>
      {children && full && <div className="cv-vis cv-rv">{children}</div>}
    </section>
  )
}

export default function CaseV2({ slug }: { slug: string }) {
  const router = useRouter()
  const root = useRef<HTMLDivElement>(null)
  const p = projectBySlug(slug) ?? PROJECTS[0]
  const c = CASES[p.slug]
  const at = PROJECTS.indexOf(p)
  const next = PROJECTS[(at + 1) % PROJECTS.length]
  const live = LIVE[p.slug]
  const tint = c.bentoBg ?? p.tint

  // one loop: cover settles in, statements ink in, live pages scroll with you
  useEffect(() => {
    const el = root.current!
    let raf = 0
    const frame = () => {
      raf = 0
      const vh = innerHeight
      const cover = el.querySelector<HTMLElement>('.cv-cover')
      if (cover) {
        const r = cover.getBoundingClientRect()
        cover.style.setProperty('--c', clamp((vh - r.top) / (vh * 0.9)).toFixed(4))
      }
      el.querySelectorAll<HTMLElement>('.cv-statement').forEach(s => {
        const r = s.getBoundingClientRect()
        const k = clamp((vh * 0.85 - r.top) / (vh * 0.45))
        const ws = s.querySelectorAll<HTMLElement>('.cv-w')
        const n = Math.round(k * ws.length)
        ws.forEach((w, i) => w.classList.toggle('on', i < n))
      })
      el.querySelectorAll<HTMLElement>('[data-scroll]').forEach(f => {
        const r = f.getBoundingClientRect()
        const k = clamp((vh * 0.75 - r.top) / (r.height + vh * 0.35))
        f.style.setProperty('--k', k.toFixed(4))
      })
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(frame) }
    frame()
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.15 })
    el.querySelectorAll('.cv-rv').forEach(n => io.observe(n))
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); io.disconnect() }
  }, [slug])

  const facts: [string, ReactNode, string?][] = [
    ['Project', c.name, p.oneLiner.split(',')[0].replace(/\.$/, '')],
    ['Role', p.role],
    ['Platform', p.platform],
    ['Year', p.year],
    c.link ? ['Live site', <a key="l" href={c.link.href} target="_blank" rel="noreferrer">{c.link.label}</a>] : ['Status', p.status],
  ]

  return (
    <div className="wk-root cv-root" ref={root} key={slug}>
      <div className="wk-frame" aria-hidden="true" />
      <SiteNav active="work" />

      <div className="cv-top">
        <button className="cv-back" onClick={() => go(router, '/work')}>All work</button>
        <span className="cv-mono">{String(at + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}</span>
      </div>

      <header className="cv-hero">
        {/* letters rise one by one; each word stays whole when the title wraps on a phone */}
        <h1 className="cv-title" aria-label={c.name}>{c.name.split(' ').map((word, w, all) => {
          const at = all.slice(0, w).join(' ').length + (w ? 1 : 0)
          return [w ? ' ' : null, <span key={w} className="cv-word" aria-hidden="true">{[...word].map((ch, i) => <span key={i} style={{ ['--i' as string]: at + i }}>{ch}</span>)}</span>]
        })}</h1>
        <div className="cv-sub">
          <p className="cv-lead">{c.intro}</p>
          <p className="cv-mono cv-kind">{p.kind}<br />{p.platform} · {p.year}</p>
        </div>
      </header>

      <figure className="cv-cover">
        <div className="cv-cover-in"><Cover slug={p.slug} tint={tint} /></div>
      </figure>

      <dl className="cv-facts">
        {facts.map(([k, v, s]) => <div key={k}><dt className="cv-mono">{k}</dt><dd>{v}{s && <span>{s}</span>}</dd></div>)}
      </dl>

      <div className="cv-story">
        <Row label="The brief" statement={c.glance.problem} text={p.brief} />
        <Row label="My approach" statement={c.glance.approach} />
        {c.chapters.filter(ch => ch.layout !== 'full').map(ch => (
          <Fragment key={ch.id}>
            <Row label={ch.kicker} statement={ch.title} text={ch.text}>{ch.visual}</Row>
            {c.iteration && c.iterationAfter === ch.id && <div className="cv-iter"><Iteration it={c.iteration} /></div>}
          </Fragment>
        ))}
        {c.iteration && !c.iterationAfter && <div className="cv-iter"><Iteration it={c.iteration} /></div>}
        {!c.noOutcome && <Row label="The outcome" statement={c.glance.outcome} text={c.resultsNote}>
          {c.wins && <ol className="cv-wins">{c.wins.map(w => <li key={w.t}><b>{w.t}</b><span>{w.d}</span></li>)}</ol>}
          {c.results && <div className="cv-results">{c.results.map(r => <div key={r.l}><b><Count value={r.n} /></b><span>{r.l}</span></div>)}</div>}
          {c.footnote && <p className="cv-foot">{c.footnote}</p>}
        </Row>}
        {/* full-width pieces (a live prototype) close the story, right before the next project */}
        {c.chapters.filter(ch => ch.layout === 'full').map(ch => <Row key={ch.id} full label={ch.kicker} statement={ch.title} text={ch.text}>{ch.visual}</Row>)}
      </div>

      {live && c.link && (
        <section className="cv-live">
          <div className="cv-live-head">
            <h2>The live site</h2>
            <div>
              <p>Desktop and phone, exactly as applicants see them.</p>
              <a href={c.link.href} target="_blank" rel="noreferrer">Visit {c.link.label} <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="cv-live-stage" style={{ background: tint }}>
            <div className="cv-browser" data-scroll>
              <div className="cv-bar"><i /><i /><i /><span>{c.link.label}</span></div>
              <div className="cv-scr"><img src={live.desk} alt={`${c.name} home page on desktop`} loading="lazy" /></div>
            </div>
            {live.phone && (
              <div className="cv-phone" data-scroll>
                <div className="cv-scr"><img src={live.phone} alt={`${c.name} home page on a phone`} loading="lazy" /></div>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="cv-next">
        <span className="cv-mono">Next project</span>
        <a className="cv-next-card" href={`/work/${next.slug}`} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); go(router, `/work/${next.slug}`) }}>
          <div className="cv-next-media"><Cover slug={next.slug} tint={CASES[next.slug].bentoBg ?? next.tint} /></div>
          <div className="cv-next-txt">
            <b>{next.name}</b>
            <span>{next.kind} · {next.platform}</span>
          </div>
          <i className="cv-next-go" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" /></svg></i>
        </a>
      </section>

      <SiteFooter />
      <SocialRail />
      <AskBox />
    </div>
  )
}
