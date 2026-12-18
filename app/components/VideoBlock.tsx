'use client'

// A page video that plays full width and, once the visitor has started it,
// docks to the bottom-right corner when its slot scrolls out of view (and
// flies back when the slot returns). One <video> element is reused, so the
// playback never restarts. The move is a FLIP animation: measure, switch, invert, play.

import { useCallback, useEffect, useRef, useState } from 'react'
import { useProto, SAMPLE_VIDEO, SAMPLE_POSTER } from '@/app/lib/prototype'

const fmt = (s: number) => { if (!isFinite(s)) return '0:00'; const m = Math.floor(s / 60); return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}` }
const ease = 'cubic-bezier(.22, .8, .2, 1)'

export default function VideoBlock({ src, poster, title, label = 'Watch' }: { src?: string; poster?: string; title: string; label?: string }) {
  const proto = useProto()
  const file = src ?? (proto.sampleVideo ? SAMPLE_VIDEO : undefined)
  const still = poster ?? (src ? undefined : SAMPLE_POSTER)

  const slotRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<HTMLDivElement>(null)
  const vRef = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)   // the visitor pressed play (sound on)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [docked, setDocked] = useState(false)
  const [time, setTime] = useState({ t: 0, d: 0 })
  const dismissed = useRef(false)
  const inView = useRef(true)
  const S = useRef({ started, playing, docked, dock: proto.dock })
  S.current = { started, playing, docked, dock: proto.dock }

  /* FLIP between the slot and the corner */
  const move = useCallback((toDock: boolean, animate = true) => {
    const el = playerRef.current
    if (!el || S.current.docked === toDock) return
    const first = el.getBoundingClientRect()
    el.classList.toggle('vb-docked', toDock)
    S.current.docked = toDock
    setDocked(toDock)
    if (!animate) return
    const last = el.getBoundingClientRect()
    const sx = first.width / last.width
    el.animate(
      [{ transform: `translate(${first.left - last.left}px, ${first.top - last.top}px) scale(${sx})` }, { transform: 'none' }],
      { duration: 520, easing: ease },
    )
  }, [])

  const shouldDock = () => {
    const { dock, started: st, playing: pl } = S.current
    if (dismissed.current || dock === 'off') return false
    return dock === 'always' || (st && pl)
  }

  /* watch the slot */
  useEffect(() => {
    const slot = slotRef.current
    if (!slot || !file) return
    const io = new IntersectionObserver(([e]) => {
      const visible = e.intersectionRatio > 0.3
      inView.current = visible
      const v = vRef.current
      if (visible) {
        dismissed.current = false
        move(false)
        if (v && !S.current.started && v.paused) v.play().catch(() => {})
      } else {
        if (shouldDock()) move(true)
        else if (v && !S.current.started) v.pause() // stop the silent preview off-screen
      }
    }, { threshold: [0, 0.3, 0.6] })
    io.observe(slot)
    return () => io.disconnect()
  }, [file, move])

  // the dock rule can change while the slot is off-screen (prototype panel, play/pause)
  useEffect(() => {
    if (inView.current) return
    if (shouldDock()) move(true)
    else if (S.current.docked && proto.dock === 'off') move(false, false)
  }, [proto.dock, started, playing, move])

  const watch = () => {
    const v = vRef.current; if (!v) return
    if (!started) { v.currentTime = 0; v.loop = false; v.muted = false; setMuted(false); setStarted(true) }
    v.play().catch(() => { v.muted = true; setMuted(true); v.play().catch(() => {}) })
  }
  const toggle = () => { const v = vRef.current; if (!v) return; if (!started) return watch(); v.paused ? v.play() : v.pause() }
  const toggleMute = () => { const v = vRef.current; if (!v) return; v.muted = !v.muted; setMuted(v.muted) }
  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const v = vRef.current; if (!v || !isFinite(v.duration)) return
    const r = e.currentTarget.getBoundingClientRect(); v.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * v.duration
  }
  const close = () => {
    const v = vRef.current; v?.pause()
    dismissed.current = true
    const el = playerRef.current
    if (!el) return
    el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px) scale(.96)' }], { duration: 220, easing: 'ease-in' }).onfinish = () => move(false, false)
  }
  const back = () => slotRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  const full = () => { const el = playerRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null; (el?.requestFullscreen?.() ?? el?.webkitRequestFullscreen?.()) }

  if (!file) return (
    <div className="vb-slot vb-empty" aria-label={`${title}: video coming soon`}>
      <span className="vb-empty-ic"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5Z" /></svg></span>
      <b>Video coming soon</b>
      <span>{title}</span>
    </div>
  )

  const pct = time.d ? (time.t / time.d) * 100 : 0
  return (
    <div className="vb-slot" ref={slotRef}>
      <div ref={playerRef} className={`vb-player${started ? ' is-started' : ''}${playing ? ' is-playing' : ''}${docked ? ' vb-docked' : ''}`} onDoubleClick={full}>
        <video ref={vRef} src={file} poster={still} muted playsInline autoPlay loop preload="metadata"
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onEnded={() => { setPlaying(false); setStarted(false); const v = vRef.current; if (v) { v.loop = true; v.muted = true; setMuted(true) } }}
          onTimeUpdate={e => setTime({ t: e.currentTarget.currentTime, d: e.currentTarget.duration })}
          onLoadedMetadata={e => setTime({ t: 0, d: e.currentTarget.duration })}
          onClick={toggle} />

        {/* before play: a quiet preview with one clear action */}
        {!started && (
          <button className="vb-watch" onClick={watch}>
            <span className="vb-watch-ic"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5Z" /></svg></span>
            <span className="vb-watch-txt"><b>{label}</b><small>{fmt(time.d)} · sound on</small></span>
          </button>
        )}

        {/* controls once playing */}
        {started && (
          <div className="vb-bar">
            <button className="vb-ic" aria-label={playing ? 'Pause' : 'Play'} onClick={toggle}>
              {playing ? <svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" /></svg> : <svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5Z" className="fill" /></svg>}
            </button>
            <div className="vb-scrub" onPointerDown={seek} role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(time.d)} aria-valuenow={Math.round(time.t)}>
              <i style={{ width: `${pct}%` }} />
            </div>
            <span className="vb-time">{fmt(time.t)} / {fmt(time.d)}</span>
            <button className="vb-ic" aria-label={muted ? 'Unmute' : 'Mute'} onClick={toggleMute}>
              {muted ? <svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4ZM16 9.5l5 5M21 9.5l-5 5" /></svg> : <svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4ZM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" /></svg>}
            </button>
            <button className="vb-ic vb-only-full" aria-label="Full screen" onClick={full}><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg></button>
          </div>
        )}

        {/* docked chrome */}
        <div className="vb-dock-ui" aria-hidden={!docked}>
          <button className="vb-ic" aria-label="Back to the video" onClick={back}><svg viewBox="0 0 24 24"><path d="M9 15 4 20M4 14v6h6M15 9l5-5M20 10V4h-6" /></svg></button>
          <span className="vb-dock-title">{title}</span>
          <button className="vb-ic" aria-label="Close video" onClick={close}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </div>
        <i className="vb-progress" style={{ width: `${pct}%` }} aria-hidden="true" />
      </div>
    </div>
  )
}
