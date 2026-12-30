'use client'

// The archive: older projects and extra screens floating at three depths, after
// shahstudios.xyz/Archive. The field drifts slowly; drag (or scroll) to look around.
// Far items are smaller and paler, near ones sharp. Only the three depth layers
// move each frame (one transform each), so it stays smooth with every image on.

import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import SiteNav from '@/app/components/SiteNav'
import SocialRail from '@/app/components/SocialRail'
import { go } from '@/app/lib/go'
import { GROUPS, ITEMS, groupOf, type Item } from './items'

const DEPTH = [0.5, 0.75, 1]            // far, middle, near: how much each layer moves
const SIZE = [150, 200, 260]            // longest side of a thumbnail, per layer
const PLANE = { w: 2600, h: 1800 }

// a fixed, even scatter: one item per grid cell, nudged inside its cell
function layout(items: Item[]) {
  const cols = 8, rows = Math.ceil(items.length / cols)
  const cw = PLANE.w / cols, ch = PLANE.h / rows
  let seed = 7
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const order = items.map((_, i) => i).sort(() => rnd() - 0.5)
  return order.map((idx, cell) => {
    const it = items[idx]
    const layer = cell % 3 === 0 ? 2 : cell % 3 === 1 ? 0 : 1
    const s = SIZE[layer], k = s / Math.max(it.w, it.h)
    const w = Math.round(it.w * k), h = Math.round(it.h * k)
    const c = cell % cols, r = Math.floor(cell / cols)
    const x = c * cw + rnd() * Math.max(0, cw - w * 0.6) + (r % 2 ? cw * 0.35 : 0)
    const y = r * ch + rnd() * Math.max(0, ch - h * 0.7)
    return { it, layer, x, y, w, h }
  })
}

export default function ArchiveField() {
  const router = useRouter()
  const spots = useMemo(() => layout(ITEMS), [])
  const [filter, setFilter] = useState<string | null>(null)
  const [open, setOpen] = useState<Item | null>(null)
  const view = useRef<HTMLDivElement>(null)
  const layers = useRef<(HTMLDivElement | null)[]>([])
  const cam = useRef({ x: 0, y: 0, vx: 0, vy: 0, drag: false, moved: 0, t: 0, tx: NaN, ty: NaN })

  useEffect(() => {
    const el = view.current!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const c = cam.current
    let raf = 0, last = performance.now(), visible = true
    const bounds = () => ({ x: Math.max(0, PLANE.w - el.clientWidth) / 2, y: Math.max(0, PLANE.h - el.clientHeight) / 2 })
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      c.t += dt
      if (!c.drag && !isNaN(c.tx)) {
        c.x += (c.tx - c.x) * Math.min(1, dt * 2.2); c.y += (c.ty - c.y) * Math.min(1, dt * 2.2)
        if (Math.abs(c.tx - c.x) + Math.abs(c.ty - c.y) < 2) c.tx = c.ty = NaN
      } else if (!c.drag) {
        // a slow, wandering drift, plus whatever glide is left from a drag
        const dx = still ? 0 : Math.cos(c.t * 0.07) * 14, dy = still ? 0 : Math.sin(c.t * 0.05) * 9
        c.x += (c.vx + dx) * dt; c.y += (c.vy + dy) * dt
        c.vx *= Math.pow(0.04, dt); c.vy *= Math.pow(0.04, dt)
      }
      const b = bounds()
      if (Math.abs(c.x) > b.x) { c.x = Math.sign(c.x) * b.x; c.vx *= -0.3 }
      if (Math.abs(c.y) > b.y) { c.y = Math.sign(c.y) * b.y; c.vy *= -0.3 }
      layers.current.forEach((l, i) => {
        if (l) l.style.transform = `translate3d(${(-PLANE.w / 2 + el.clientWidth / 2 - c.x * DEPTH[i]).toFixed(1)}px,${(-PLANE.h / 2 + el.clientHeight / 2 - c.y * DEPTH[i]).toFixed(1)}px,0)`
      })
      raf = visible ? requestAnimationFrame(tick) : 0
    }
    raf = requestAnimationFrame(tick)
    const vis = () => { visible = document.visibilityState === 'visible'; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }
    document.addEventListener('visibilitychange', vis)

    let px = 0, py = 0, lt = 0
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      c.drag = true; c.moved = 0; c.tx = c.ty = NaN; px = e.clientX; py = e.clientY; lt = performance.now(); c.vx = c.vy = 0
    }
    const move = (e: PointerEvent) => {
      if (!c.drag) return
      const dx = e.clientX - px, dy = e.clientY - py, n = performance.now(), dt = Math.max(8, n - lt) / 1000
      c.moved += Math.abs(dx) + Math.abs(dy)
      if (c.moved > 6) el.classList.add('dragging')
      c.x -= dx; c.y -= dy; c.vx = -dx / dt * 0.6; c.vy = -dy / dt * 0.6
      px = e.clientX; py = e.clientY; lt = n
    }
    const up = () => { c.drag = false; el.classList.remove('dragging') }
    const wheel = (e: WheelEvent) => { e.preventDefault(); c.tx = c.ty = NaN; c.x += e.deltaX * 0.9; c.y += e.deltaY * 0.9 }
    el.addEventListener('pointerdown', down)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up); addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis)
      el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move)
      removeEventListener('pointerup', up); removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel)
    }
  }, [])

  // a drag that moved more than a few pixels is not a click
  const pick = (it: Item) => { if (cam.current.moved > 6) return; setOpen(it) }

  const group = open ? groupOf(open.g) : null
  const siblings = open ? ITEMS.filter(i => i.g === open.g) : []
  const step = useCallback((d: number) => {
    if (!open) return
    const s = ITEMS.filter(i => i.g === open.g), i = s.findIndex(x => x.id === open.id)
    setOpen(s[(i + d + s.length) % s.length])
  }, [open])
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [open, step])

  return (
    <div className="wk-root ar-root">
      <div className="wk-frame" aria-hidden="true" />
      <SiteNav active="work" />
      <header className="ar-head">
        <h1>Archive</h1>
        <p>Older projects, early sprints and screens that didn’t make the case studies. Drag to look around, and open anything.</p>
        <div className="ar-chips" role="group" aria-label="Show one project">
          <button className={filter === null ? 'on' : ''} aria-pressed={filter === null} onClick={() => setFilter(null)}>Everything</button>
          {GROUPS.map(g => <button key={g.id} className={filter === g.id ? 'on' : ''} aria-pressed={filter === g.id} onClick={() => setFilter(f => f === g.id ? null : g.id)}>{g.name}</button>)}
        </div>
      </header>

      <div className={`ar-view${filter ? ' quiet' : ''}`} ref={view}>
        {[0, 1, 2].map(L => (
          <div key={L} className={`ar-layer l${L}`} ref={n => { layers.current[L] = n }} style={{ width: PLANE.w, height: PLANE.h }}>
            {spots.filter(s => s.layer === L).map(s => (
              <button key={s.it.id} className={`ar-item${filter && filter !== s.it.g ? ' dim' : ''}`} style={{ left: s.x, top: s.y, width: s.w, height: s.h }}
                onClick={() => pick(s.it)} aria-label={`${groupOf(s.it.g).name}: ${s.it.label}`} tabIndex={filter && filter !== s.it.g ? -1 : 0}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/archive/${s.it.id}.webp`} alt="" width={s.w} height={s.h} decoding="async" draggable={false} />
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* picking a project lays its pieces out in the middle, over the quietened field */}
      {filter && (
        <div className="ar-set" key={filter} role="list" aria-label={`${groupOf(filter).name} pieces`}>
          {ITEMS.filter(i => i.g === filter).map((it, i) => (
            <button key={it.id} role="listitem" className="ar-piece" style={{ ['--d' as string]: `${i * 45}ms`, aspectRatio: `${it.w} / ${it.h}` }} onClick={() => setOpen(it)} aria-label={`${groupOf(it.g).name}: ${it.label}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/archive/${it.id}.webp`} alt="" />
              <span>{it.label}</span>
            </button>
          ))}
          <button className="ar-clear" onClick={() => setFilter(null)}>Show everything</button>
        </div>
      )}

      {open && group && (
        <div className="ar-box" role="dialog" aria-modal="true" aria-label={`${group.name}: ${open.label}`} onClick={e => { if (e.target === e.currentTarget) setOpen(null) }}>
          <div className="ar-card">
            <div className="ar-pic">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={open.id} src={open.full} alt={`${group.name}, ${open.label}`} onLoad={e => { const i = e.currentTarget; i.classList.toggle('tall', i.naturalHeight > i.naturalWidth * 2) }} />
            </div>
            <div className="ar-info">
              <span className="ar-k">{open.label}</span>
              <h2>{group.name}</h2>
              <p>{group.note}</p>
              <a className="ar-go" href={group.href} onClick={e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(router, group.href) }}>Open the case study <i aria-hidden="true">→</i></a>
              {siblings.length > 1 && (
                <div className="ar-nav">
                  <button onClick={() => step(-1)} aria-label="Previous screen">←</button>
                  <span>{siblings.findIndex(x => x.id === open.id) + 1} of {siblings.length}</span>
                  <button onClick={() => step(1)} aria-label="Next screen">→</button>
                </div>
              )}
            </div>
            <button className="ar-x" onClick={() => setOpen(null)} aria-label="Close">×</button>
          </div>
        </div>
      )}
      <SocialRail />
    </div>
  )
}
