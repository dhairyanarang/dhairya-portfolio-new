'use client'

// The picture for a project, exactly as the Work page shows it: dMAT Prep and Content Studio
// play their recordings on a laptop in a desk scene, Notch plays its recording over its poster,
// ERA Fit shows its art. Videos play only while at least a third of the card is on screen.
import { useEffect, useRef } from 'react'
import { PROJECTS, LIST } from './projects'
import { SHOWCASE } from './showcase'
import DeskMockup, { MOCKUPS } from './DeskMockup'
import PosterVideo from '@/app/components/PosterVideo'

export default function WorkPreview({ slug, first }: { slug: string; first?: boolean }) {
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
