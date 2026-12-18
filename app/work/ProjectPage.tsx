'use client'

// A case study, visual first: hero panel, a two-sentence intro with the facts,
// the walkthrough video, then animated sections with one-line captions.

import { useRouter } from 'next/navigation'
import SiteNav from '@/app/components/SiteNav'
import SiteFooter from '@/app/components/SiteFooter'
import VideoBlock from '@/app/components/VideoBlock'
import { SHOWCASE } from './showcase'
import { PROJECTS, projectBySlug } from './projects'
import { go } from '@/app/lib/go'

export default function ProjectPage({ slug }: { slug: string }) {
  const router = useRouter()
  const p = projectBySlug(slug) ?? PROJECTS[0]
  const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length]
  const { Hero, Body } = SHOWCASE[p.art]
  const NextHero = SHOWCASE[next.art].Hero
  const facts = [['Year', p.year], ['Role', p.role], ['Platform', p.platform], [p.kind === 'Client work' ? 'Type' : 'Status', p.kind === 'Client work' ? 'Client work' : p.status]]

  return (
    <div className="pg-root cs">
      <SiteNav active="work" />

      <section className="cs-top pg-wrap">
        <button className="pj-back" onClick={() => go(router, '/work')}><span aria-hidden="true">←</span> All work</button>
        <div className="cs-hero" style={{ viewTransitionName: `cover-${p.slug}` }}><Hero text={p.headline} /></div>
      </section>

      <section className="cs-intro pg-wrap">
        <h1>{p.name}</h1>
        <div>
          <p className="cs-lede">{p.intro}</p>
          <dl className="cs-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {p.link && <a className="cs-live" href={p.link.href} target="_blank" rel="noreferrer">Visit {p.link.label} <span aria-hidden="true">↗</span></a>}
        </div>
      </section>

      <section className="cs-video pg-wrap">
        <VideoBlock key={p.slug} src={p.video} title={`${p.name} walkthrough`} label="Watch the walkthrough" />
      </section>

      <Body />

      {p.now && <p className="cs-now pg-wrap"><span>Now</span>{p.now}</p>}

      <section className="cs-next pg-wrap">
        <span className="cs-next-k">Next project</span>
        <a href={`/work/${next.slug}`} className="cs-next-card" onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); go(router, `/work/${next.slug}`) }}>
          <div className="cs-next-art"><NextHero /></div>
          <div className="cs-next-txt"><b>{next.name}</b><p>{next.oneLiner}</p><span>View project →</span></div>
        </a>
      </section>

      <SiteFooter line={p.kind === 'Client work' ? 'Building something similar?' : 'Want a tool like this built for you?'} />
    </div>
  )
}
