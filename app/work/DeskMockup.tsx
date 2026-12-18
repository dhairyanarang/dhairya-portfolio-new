'use client'

// A project's screen recording playing on a laptop in a styled desk scene.
// The scenes were generated with the laptop screen as flat chroma green, then the
// green was removed; `quad` is that screen (tl, tr, br, bl) in % of the scene.
import { useEffect, useRef } from 'react'
import PosterVideo from '@/app/components/PosterVideo'

type Q = [number, number][]
export const MOCKUPS: Record<string, { scene: string; quad: Q; alt: string }> = {
  'dmat-prep': { scene: '/work/dmat-scene.webp', alt: 'dMAT Prep on a laptop on a study desk',
    quad: [[31.12, 21.875], [68.49, 21.875], [68.75, 55.566], [30.859, 55.566]] },
  'content-studio': { scene: '/work/studio-scene.webp', alt: 'Content Studio on a laptop on a creator’s desk',
    quad: [[32.357, 27.246], [67.513, 27.246], [67.708, 59.473], [32.227, 59.668]] },
}

export default function DeskMockup({ slug, video, poster, play = true, priority }: { slug: string; video?: string; poster?: string; play?: boolean; priority?: boolean }) {
  const m = MOCKUPS[slug]
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v || !play) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.3 })
    io.observe(v)
    return () => io.disconnect()
  }, [play])
  if (!m) return null
  const xs = m.quad.map(p => p[0]), ys = m.quad.map(p => p[1])
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  const poly = m.quad.map(([x, y]) => `${((x - x0) / (x1 - x0) * 100).toFixed(2)}% ${((y - y0) / (y1 - y0) * 100).toFixed(2)}%`).join(', ')
  return (
    <div className="dk">
      <div className="dk-in">
        <img className="dk-scene" src={m.scene} alt={m.alt} draggable={false} fetchPriority={priority ? 'high' : 'auto'} />
        <div className="dk-screen" style={{ left: `${x0}%`, top: `${y0}%`, width: `${x1 - x0}%`, height: `${y1 - y0}%`, clipPath: `polygon(${poly})` }}>
          {video ? <PosterVideo ref={ref} src={video} poster={poster} priority={priority} /> : poster && <img src={poster} alt="" />}
          <i className="dk-glare" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
