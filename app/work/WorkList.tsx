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

function Preview({ slug }: { slug: string }) {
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
  if (MOCKUPS[slug]) return <DeskMockup slug={slug} video={l.video} poster={l.poster} />
  if (l.video) return <video ref={ref} src={l.video} poster={l.poster} muted loop playsInline preload="metadata" />
  const Hero = SHOWCASE[p.art].Hero
  return <div className="wk-art"><Hero /></div>
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))

export default function WorkList() {
  const router = useRouter()
  const cards = useRef<(HTMLElement | null)[]>([])

  // as the next card slides up, the one underneath settles back a little
  useEffect(() => {
    let raf = 0
    const frame = () => {
      raf = 0
      const vh = innerHeight
      cards.current.forEach((c, i) => {
        const next = cards.current[i + 1]
        if (!c) return
        if (!next) { c.style.setProperty('--s', '0'); return }
        const stick = parseFloat(getComputedStyle(next).top) || 0
        const t = next.getBoundingClientRect().top
        c.style.setProperty('--s', clamp((vh - t) / Math.max(1, vh - stick)).toFixed(4))
      })
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(frame) }
    frame()
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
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
                  style={{ viewTransitionName: `cover-${p.slug}` }} aria-label={`Open the ${p.name} case study`}>
                  <Preview slug={p.slug} />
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
