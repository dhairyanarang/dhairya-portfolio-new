'use client'

// The Work page, from Dhairya's Figma pass (Dec 2026, node 48:845). A plain
// heading, then one card per project that sticks under the nav while the next
// one slides up over it (stacking cards). dMAT Prep and Content Studio play
// their recordings on a laptop in a desk scene; the others show their video or art.

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import SiteNav from '@/app/components/SiteNav'
import SiteFooter from '@/app/components/SiteFooter'
import SocialRail from '@/app/components/SocialRail'
import AskBox from '@/app/components/AskBox'
import { go } from '@/app/lib/go'
import { PROJECTS, LIST } from './projects'
import { SHOWCASE } from './showcase'
import DeskMockup, { MOCKUPS } from './DeskMockup'
import PosterVideo from '@/app/components/PosterVideo'

function Preview({ slug, first }: { slug: string; first?: boolean }) {
  const p = PROJECTS.find(x => x.slug === slug)!
  const l = LIST[slug]
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.35 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  if (MOCKUPS[slug]) return <DeskMockup slug={slug} video={l.video} poster={l.poster} priority={first} />
  if (l.video) return <PosterVideo ref={ref} src={l.video} poster={l.poster} priority={first} />
  const Hero = SHOWCASE[p.art].Hero
  return <div className="wk-art"><Hero /></div>
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))

export default function WorkList() {
  const router = useRouter()
  const cards = useRef<(HTMLElement | null)[]>([])

  // As the next card slides up, the one underneath settles back a little.
  // Reads all positions first, then writes only transform and opacity straight
  // onto the card and its dimmer (no inherited CSS variable, no read after write),
  // so a scroll frame never forces the browser to restyle a whole card.
  useEffect(() => {
    let raf = 0
    let sticks: number[] = []
    const measure = () => { sticks = cards.current.map(c => (c ? parseFloat(getComputedStyle(c).top) || 0 : 0)) }
    const frame = () => {
      raf = 0
      const vh = innerHeight
      const list = cards.current
      const tops = list.map(c => (c ? c.getBoundingClientRect().top : 0))
      const ss = list.map((c, i) => (c && list[i + 1] ? clamp((vh - tops[i + 1]) / Math.max(1, vh - sticks[i + 1])) : 0))
      list.forEach((c, i) => {
        if (!c) return
        const inner = c.firstElementChild as HTMLElement | null
        const dim = inner?.querySelector<HTMLElement>(':scope > .wl-dim')
        if (inner) inner.style.transform = ss[i] ? `scale(${(1 - ss[i] * 0.045).toFixed(4)})` : ''
        if (dim) dim.style.opacity = (ss[i] * 0.06).toFixed(4)
      })
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(frame) }
    const resize = () => { measure(); on() }
    measure(); frame()
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', resize)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', resize); cancelAnimationFrame(raf) }
  }, [])

  const open = (slug: string) => go(router, `/work/${slug}`)

  return (
    <div className="wk-root wl-root">
      <div className="wk-frame" aria-hidden="true" />
      <SiteNav active="work" />

      <header className="wl-head">
        <span className="wk-k">//Work</span>
        <h1>Selected Work</h1>
      </header>

      <main className="wl-stack">
        {PROJECTS.map((p, i) => {
          const l = LIST[p.slug]
          return (
            <section key={p.slug} className="wl-card" style={{ ['--i' as string]: i }} ref={el => { cards.current[i] = el }}>
              <div className="wl-in">
                <a className="wk-media wl-media" href={`/work/${p.slug}`} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); open(p.slug) }}
                  aria-label={`Open the ${p.name} case study`}>
                  <Preview slug={p.slug} first={i === 0} />
                  <span className="wk-open">View case study <i aria-hidden="true">→</i></span>
                </a>
                <div className="wl-info">
                  <div>
                    <span className="wk-num">/{String(i + 1).padStart(2, '0')}</span>
                    <h2><a href={`/work/${p.slug}`} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); open(p.slug) }}>{l.title ?? p.name}</a></h2>
                  </div>
                  <div>
                    {l.lines.map(t => <p key={t}>{t}</p>)}
                    <div className="wk-tags">{l.tags.map(t => <span key={t}>{t}</span>)}</div>
                  </div>
                </div>
                <i className="wl-dim" aria-hidden="true" />
              </div>
            </section>
          )
        })}
      </main>

      <div className="wl-foot"><SiteFooter line="Want something like this for your product?" /></div>
      <SocialRail />
      <AskBox />
    </div>
  )
}
