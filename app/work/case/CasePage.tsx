'use client'

// A case study. It opens on a bento of real screens that assembles around the
// project's video (the same video the Work list showed, so the click carries
// straight into the page), then tells the story as chapters: why it mattered,
// what I did, what changed, each with a real visual.

import { Fragment, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import SiteNav from '@/app/components/SiteNav'
import SiteFooter from '@/app/components/SiteFooter'
import { go } from '@/app/lib/go'
import { PROJECTS, LIST, projectBySlug } from '../projects'
import { SHOWCASE } from '../showcase'
import { CASES } from '../cases'
import type { Case, Tile } from './types'
import { Count, Rise, useSeen } from './kit'
import { Doodle, DoodleDefs, SETS } from '../Doodles'
import Iteration from './Iteration'

function TileView({ t, i, cx, slug }: { t: Tile; i: number; cx: number; slug: string }) {
  const [x, y, w, h] = t.at
  const vref = useRef<HTMLVideoElement>(null)
  useEffect(() => { vref.current?.play().catch(() => {}) }, [])
  // tiles further from the hero arrive later
  const dist = Math.hypot(x + w / 2 - cx, (y + h / 2 - 2.5) * 1.6)
  const style = { gridColumn: `${x} / span ${w}`, gridRow: `${y} / span ${h}`, ['--td' as string]: `${0.35 + dist * 0.07}s` }
  const hero = 'hero' in t && t.hero
  const tone = 'tone' in t && t.tone ? ` t-${t.tone}` : ''
  const cls = `cb-tile k-${t.kind}${hero ? ' is-hero' : ''}${tone}`
  const bg = 'bg' in t && t.bg ? { background: t.bg } : {}
  return (
    <div className={cls} style={{ ...style, ...bg, ...(hero ? { viewTransitionName: `cover-${slug}` } : {}) }} data-i={i}>
      {t.kind === 'img' && <img src={t.src} alt="" style={{ objectPosition: t.pos, objectFit: t.fit ?? 'cover', padding: t.pad ? '8%' : undefined }} />}
      {t.kind === 'video' && <video ref={vref} src={t.src} poster={t.poster} muted loop playsInline autoPlay />}
      {t.kind === 'stat' && <><b><Count value={t.n} /></b><span>{t.l}</span></>}
      {t.kind === 'text' && <><p>{t.t}</p>{t.s && <span>{t.s}</span>}</>}
      {t.kind === 'swatch' && <div className="cb-sw">{t.colors.map(([c, n]) => <div key={c} style={{ background: c }}><span>{n}</span></div>)}</div>}
      {t.kind === 'node' && t.node}
    </div>
  )
}

function Bento({ c }: { c: Case }) {
  const hero = c.bento.find(t => 'hero' in t && t.hero)
  const cx = hero ? hero.at[0] + hero.at[2] / 2 : 6.5
  const [on, setOn] = useState(false)
  useEffect(() => { const r = requestAnimationFrame(() => setOn(true)); return () => cancelAnimationFrame(r) }, [])
  return (
    <section className={`cb${on ? ' on' : ''}`} style={c.bentoBg ? { ['--cb-bg' as string]: c.bentoBg } : undefined}>
      <div className="cb-grid">{c.bento.map((t, i) => <TileView key={i} t={t} i={i} cx={cx} slug={c.slug} />)}</div>
    </section>
  )
}

function ChapterView({ ch, n }: { ch: Case['chapters'][number]; n: number }) {
  const [ref, seen] = useSeen<HTMLElement>(0.12)
  const split = ch.layout === 'split'
  return (
    <section ref={ref} className={`cc ${split ? 'cc-split' : 'cc-wide'}${seen ? ' seen' : ''}`} id={ch.id}>
      <div className="cc-text">
        <span className="cc-k"><i>{String(n).padStart(2, '0')}</i>{ch.kicker}</span>
        <h2>{ch.title}</h2>
        <p>{ch.text}</p>
      </div>
      <div className="cc-vis">{ch.visual}</div>
    </section>
  )
}

function MoreCard({ slug }: { slug: string }) {
  const router = useRouter()
  const p = projectBySlug(slug)!
  const l = LIST[slug]
  const Hero = SHOWCASE[p.art].Hero
  return (
    <a className="cm-card" href={`/work/${p.slug}`} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); go(router, `/work/${p.slug}`) }}>
      <div className="cm-thumb">{l.poster ? <img src={l.poster} alt="" loading="lazy" /> : <Hero />}</div>
      <div className="cm-txt">
        <span className="cm-k">{p.kind} · {p.platform}</span>
        <b>{p.name}</b>
        <span className="cm-l">{p.oneLiner}</span>
      </div>
      <i className="cm-go" aria-hidden="true">→</i>
    </a>
  )
}

export default function CasePage({ slug }: { slug: string }) {
  const router = useRouter()
  const p = projectBySlug(slug) ?? PROJECTS[0]
  const c = CASES[p.slug]
  const at = PROJECTS.indexOf(p)
  const more = [1, 2].map(k => PROJECTS[(at + k) % PROJECTS.length].slug)
  const doodles = SETS[p.art] ?? []

  return (
    <div className="pg-root cs2">
      <SiteNav active="work" />
      <DoodleDefs />

      <div className="cs2-back pg-wrap">
        <button className="pj-back" onClick={() => go(router, '/work')}><span aria-hidden="true">←</span> All work</button>
      </div>

      <Bento c={c} />

      <section className="ct pg-wrap">
        <Rise className="ct-l">
          <span className="ct-k">{p.kind} · {p.year}</span>
          <h1>{c.name}</h1>
          <p className="ct-tag">{c.tagline}</p>
        </Rise>
        <Rise className="ct-r" delay={0.1}>
          <p className="ct-intro">{c.intro}</p>
          <dl className="ct-facts">{c.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {c.link && <a className="ct-live" href={c.link.href} target="_blank" rel="noreferrer">Visit {c.link.label} <span aria-hidden="true">↗</span></a>}
        </Rise>
        <div className="ct-doodles" aria-hidden="true">
          {doodles.slice(0, 3).map(([n], i) => <Doodle key={n} name={n} className="on" style={{ ['--i' as string]: i }} />)}
        </div>
      </section>

      <section className="cg pg-wrap" aria-label="At a glance">
        {([['The problem', c.glance.problem], ['What I did', c.glance.approach], ['The outcome', c.glance.outcome]] as const).map(([k, v], i) => (
          <Rise key={k} className="cg-cell" delay={i * 0.08}><span>{k}</span><p>{v}</p></Rise>
        ))}
      </section>

      <div className="cs2-body">
        {c.chapters.map((ch, i) => (
          <Fragment key={ch.id}>
            <ChapterView ch={ch} n={i + 1} />
            {c.iteration && c.iterationAfter === ch.id && <Iteration it={c.iteration} />}
          </Fragment>
        ))}
        {c.iteration && !c.iterationAfter && <Iteration it={c.iteration} />}
      </div>

      {c.results && (
        <section className="cr">
          <div className="pg-wrap">
            <span className="cc-k"><i>→</i>Results</span>
            <div className="cr-grid" style={{ ['--n' as string]: c.results.length }}>
              {c.results.map((r, i) => <Rise key={r.l} delay={i * 0.08} className="cr-cell"><b><Count value={r.n} /></b><span>{r.l}</span></Rise>)}
            </div>
            {c.resultsNote && <p className="cr-note">{c.resultsNote}</p>}
          </div>
        </section>
      )}

      {c.note && <p className="cs2-small pg-wrap">{c.note}</p>}

      <section className="cm pg-wrap">
        <h2>More work</h2>
        <div className="cm-grid">{more.map(m => <MoreCard key={m} slug={m} />)}</div>
      </section>

      <SiteFooter line={p.kind === 'Client work' ? 'Building something similar?' : 'Want a tool like this built for you?'} />
    </div>
  )
}
