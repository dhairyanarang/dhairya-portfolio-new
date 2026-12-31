'use client'

// Trial only: soft leaf shadows over the top-right of the page, and a calm
// wind-and-birds ambience. Both are switched from the Prototype panel and are
// off by default. The sound is generated live in the browser (no audio file):
// filtered noise for wind and leaves, short gliding tones for birds.

import { useEffect, useRef } from 'react'
import { useProto, setProto } from '@/app/lib/prototype'

export function LeafShadows() {
  const { leaves } = useProto()
  if (!leaves) return null
  // One soft canopy (its blur already grows with distance from the wall) that sways
  // slowly from the branch. Only transform animates, so the graphics card moves it
  // without repainting the page: no SVG filter, blend mode or fading layers (those
  // made every page stutter, Safari most of all).
  return (
    <div className="lv" aria-hidden="true">
      <div className="lv-sway"><img src="/fx/canopy.webp" alt="" decoding="async" /></div>
    </div>
  )
}

/* ---------- ambience ---------- */

type Engine = { ctx: AudioContext; master: GainNode; timers: number[]; stop: () => void; nudge: () => void }

function pinkNoise(ctx: AudioContext, seconds = 6) {
  const len = ctx.sampleRate * seconds, buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926
    }
  }
  return buf
}

function roomVerb(ctx: AudioContext) {
  const len = ctx.sampleRate * 2.2, buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2) }
  const v = ctx.createConvolver(); v.buffer = buf; return v
}

// Birds first: the chirps are the sound (peaking near -38 dBFS, the original level
// Dhairya liked). Under them only a faint, low, warm breath of wind; the high
// leaf rustle is gone, because any hiss reads as background noise.
const LEVEL = 0.7
const BIRDS = 1
const TREES = 0.3 // a faint, warm breath of wind under the birds; no hiss

// Set while the audio is actually playing, so the sound button can tell a
// visitor's first click (which starts the sound) from a click that turns it off.
export const audio = { running: false, startedAt: 0 }

function start(): Engine {
  const ctx = new AudioContext()
  const master = ctx.createGain(); master.gain.value = 0
  // a gentle limiter so nothing can ever spike, whatever the gusts and birds line up
  const limit = ctx.createDynamicsCompressor()
  limit.threshold.value = -10; limit.knee.value = 6; limit.ratio.value = 12; limit.attack.value = 0.003; limit.release.value = 0.25
  master.connect(limit).connect(ctx.destination)
  master.gain.setTargetAtTime(LEVEL, ctx.currentTime, 1.5)
  ctx.addEventListener('statechange', () => {
    const on = ctx.state === 'running'
    if (on && !audio.running) audio.startedAt = performance.now()
    audio.running = on
  })
  const timers: number[] = []
  const rnd = (a: number, b: number) => a + Math.random() * (b - a)

  // wind: two slow, wide bands of pink noise that swell in gusts
  const noise = pinkNoise(ctx)
  const trees = ctx.createGain(); trees.gain.value = TREES; trees.connect(master)
  const windBands = [{ f: 260, pan: -0.6 }, { f: 340, pan: 0.6 }].map(({ f, pan }) => {
    const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true; src.loopStart = rnd(0, 2)
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.1
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320
    const g = ctx.createGain(); g.gain.value = 0.02
    const p = ctx.createStereoPanner(); p.pan.value = pan
    src.connect(bp).connect(lp).connect(g).connect(p).connect(trees); src.start(0, rnd(0, 5))
    return { bp, g }
  })
  const gust = () => {
    if (ctx.state !== 'running') { timers.push(window.setTimeout(gust, rnd(6000, 12000))); return }
    const t = ctx.currentTime, k = rnd(0.35, 1)
    windBands.forEach(({ bp, g }, i) => {
      // mostly near-silent air, with an occasional soft swell (never a steady roar)
      const swell = Math.random() < 0.35 ? k : k * 0.25
      g.gain.setTargetAtTime(0.012 + 0.05 * swell, t + i * 0.6, rnd(2.5, 4))
      bp.frequency.setTargetAtTime(220 + 160 * swell, t + i * 0.6, rnd(3, 5))
    })
    timers.push(window.setTimeout(gust, rnd(6000, 12000)))
  }
  gust()

  // birds: short phrases from a few directions, softened by distance and a little room
  const verb = roomVerb(ctx), wet = ctx.createGain(); wet.gain.value = 0.32
  const air = ctx.createBiquadFilter(); air.type = 'lowpass'; air.frequency.value = 6500
  const birdBus = ctx.createGain(); birdBus.gain.value = 0.32 * BIRDS
  birdBus.connect(air).connect(master); air.connect(verb).connect(wet).connect(master)

  const note = (t: number, f0: number, f1: number, f2: number, dur: number, vol: number, pan: number) => {
    const o = ctx.createOscillator(); o.type = 'sine'
    const vib = ctx.createOscillator(); vib.frequency.value = rnd(28, 55)
    const vd = ctx.createGain(); vd.gain.value = rnd(40, 140)
    vib.connect(vd).connect(o.frequency)
    o.frequency.setValueAtTime(f0, t)
    o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.35)
    o.frequency.exponentialRampToValueAtTime(f2, t + dur)
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.2))
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    const p = ctx.createStereoPanner(); p.pan.value = pan
    o.connect(g).connect(p).connect(birdBus)
    o.start(t); vib.start(t); o.stop(t + dur + 0.05); vib.stop(t + dur + 0.05)
  }
  const singers = [
    // quick twitter: a run of rising chirps
    (t: number, pan: number, vol: number) => { const n = Math.round(rnd(3, 7)), base = rnd(3000, 4200); for (let i = 0; i < n; i++) note(t + i * rnd(0.09, 0.14), base, base * 1.35, base * 0.9, rnd(0.06, 0.09), vol, pan) },
    // two-note whistle, like a call and fall
    (t: number, pan: number, vol: number) => { const b = rnd(2200, 2900); note(t, b, b * 1.08, b * 1.02, 0.28, vol * 0.8, pan); note(t + 0.36, b * 1.12, b * 0.9, b * 0.78, 0.34, vol * 0.8, pan) },
    // soft trill
    (t: number, pan: number, vol: number) => { const b = rnd(4200, 5200); for (let i = 0; i < 10; i++) note(t + i * 0.045, b, b * 1.06, b * 0.97, 0.035, vol * 0.55, pan) },
  ]
  let singT = 0
  const later = (ms: number) => { clearTimeout(singT); singT = window.setTimeout(sing, ms); timers.push(singT) }
  const sing = () => {
    // while the page is out of view the context is suspended: skip, so birds don't pile up and burst out on return
    if (ctx.state !== 'running') { later(rnd(4000, 11000)); return }
    const t = ctx.currentTime + 0.05, who = Math.floor(Math.random() * singers.length)
    singers[who](t, rnd(-0.8, 0.8), rnd(0.02, 0.05))
    if (Math.random() < 0.2) singers[Math.floor(Math.random() * singers.length)](t + rnd(0.8, 1.6), rnd(-0.8, 0.8), rnd(0.02, 0.05))
    later(rnd(4000, 11000))
  }
  // a soft chirp shortly after the sound starts (or wakes up), so it's clear it's on
  const nudge = () => later(rnd(450, 800))
  nudge()

  const stop = () => {
    timers.forEach(clearTimeout)
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.4)
    window.setTimeout(() => ctx.close().catch(() => {}), 1600)
  }
  return { ctx, master, timers, stop, nudge }
}

// True only while this page is the one in front of you: the tab is showing AND the
// browser window has focus. Switching tabs, minimising, or moving to another app
// all count as "not looking".
export function pageInView() {
  return typeof document !== 'undefined' && document.visibilityState === 'visible' && document.hasFocus()
}

// a video playing with its sound on (the About intro): the ambience steps aside for it
const talking = () => typeof document !== 'undefined' && [...document.querySelectorAll('video')].some(v => !v.muted && !v.paused && !v.ended)

export function Ambience() {
  const { sound } = useProto()
  const eng = useRef<Engine | null>(null)
  useEffect(() => {
    if (!sound) { eng.current?.stop(); eng.current = null; audio.running = false; return }
    const fade = (to: number, t = 0.35) => { const e = eng.current; if (e) e.master.gain.setTargetAtTime(to, e.ctx.currentTime, t) }
    // The engine is only built inside the visitor's first click, tap or key press
    // (or once one has happened on this page), so its audio starts running straight
    // away, the same as turning the sound off and on. A context made before that
    // would sit suspended, and the first chirp could be up to 11s away.
    let gestured = !!navigator.userActivation?.hasBeenActive
    // Safari only lets audio start from inside the gesture itself, and can leave a
    // context "suspended" or "interrupted". So, inside the gesture: resume whatever
    // state it is in, and play one silent sample, which is what unlocks output.
    const unlock = (ctx: AudioContext) => {
      try { const b = ctx.createBuffer(1, 1, ctx.sampleRate), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0) } catch { /* ignore */ }
    }
    const go = (fromGesture = false) => {
      if (!pageInView()) return
      let fresh = false
      if (!eng.current) {
        if (!gestured) return
        eng.current = start()
        audio.startedAt = performance.now()
        fresh = true
      }
      const e = eng.current
      if (fromGesture && (fresh || e.ctx.state !== 'running')) unlock(e.ctx)
      if (e.ctx.state !== 'running') { audio.startedAt = performance.now(); e.ctx.resume().then(() => e.nudge(), () => {}) }
      fade(talking() ? 0 : LEVEL, 0.8)
    }
    const onGesture = () => { gestured = true; go(true) }
    // fade out, then suspend the audio entirely while the page isn't in front of you
    let sleepT = 0
    const sleep = () => {
      fade(0, 0.12)
      clearTimeout(sleepT)
      sleepT = window.setTimeout(() => { if (!pageInView()) eng.current?.ctx.suspend().catch(() => {}) }, 450)
    }
    const check = () => (pageInView() ? go() : sleep())
    // media events don't bubble, so listen in the capture phase
    const onMedia = () => { if (eng.current && pageInView()) fade(talking() ? 0 : LEVEL, talking() ? 0.15 : 0.8) }
    const MEDIA = ['play', 'playing', 'pause', 'ended', 'volumechange'] as const
    MEDIA.forEach(n => document.addEventListener(n, onMedia, true))
    go()
    // Browsers never let a page make sound before the visitor's first click, tap or
    // key press, so the sound starts on that first interaction. Listen in the
    // capture phase: the home board stops pointer events from bubbling.
    const GESTURES = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'touchend', 'click', 'keydown'] as const
    GESTURES.forEach(n => window.addEventListener(n, onGesture, true))
    document.addEventListener('visibilitychange', check)
    window.addEventListener('blur', check)
    window.addEventListener('focus', check)
    window.addEventListener('pagehide', sleep)
    return () => {
      clearTimeout(sleepT)
      MEDIA.forEach(n => document.removeEventListener(n, onMedia, true))
      GESTURES.forEach(n => window.removeEventListener(n, onGesture, true))
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('blur', check); window.removeEventListener('focus', check); window.removeEventListener('pagehide', sleep)
    }
  }, [sound])
  // a video playing with sound (the showreel, the About intro) pauses while you look away
  // and carries on when you come back
  useEffect(() => {
    const quiet = () => {
      if (pageInView()) {
        document.querySelectorAll<HTMLVideoElement>('video[data-held-away]').forEach(v => { delete v.dataset.heldAway; if (v.paused) v.play().catch(() => {}) })
        return
      }
      document.querySelectorAll('video').forEach(v => { if (!v.muted && !v.paused) { v.dataset.heldAway = '1'; v.pause() } })
    }
    document.addEventListener('visibilitychange', quiet); window.addEventListener('blur', quiet); window.addEventListener('focus', quiet)
    return () => { document.removeEventListener('visibilitychange', quiet); window.removeEventListener('blur', quiet); window.removeEventListener('focus', quiet) }
  }, [])
  useEffect(() => () => { eng.current?.stop(); eng.current = null }, [])
  return null
}

/* ---------- sound button for the nav: three dots when off, three moving bars when on ---------- */

export function SoundButton() {
  const { sound } = useProto()
  const bars = useRef<(SVGRectElement | null)[]>([])
  const amp = useRef(sound ? 1 : 0)
  useEffect(() => {
    let raf = 0
    const t0 = performance.now()
    const D = 3 // dot size, also the bar width
    const draw = (now: number) => {
      amp.current += ((sound ? 1 : 0) - amp.current) * 0.1
      const t = (now - t0) / 1000
      bars.current.forEach((r, i) => {
        if (!r) return
        // each bar breathes at its own pace, like a quiet level meter
        const lvl = 0.55 + 0.45 * Math.sin(t * (2.1 + i * 0.7) + i * 1.9) * Math.sin(t * (1.3 + i * 0.4) + i)
        const h = D + (14 - D) * amp.current * (0.3 + 0.7 * Math.abs(lvl))
        r.setAttribute('height', h.toFixed(2)); r.setAttribute('y', (8 - h / 2).toFixed(2))
        // bars thin out as they rise: 3px dots become 1.6px lines
        const w = D - 1.4 * amp.current
        r.setAttribute('width', w.toFixed(2)); r.setAttribute('x', ([4, 11, 18][i] - w / 2).toFixed(2)); r.setAttribute('rx', (w / 2).toFixed(2))
      })
      if (sound || amp.current > 0.01) raf = requestAnimationFrame(draw)
      else bars.current.forEach((r, i) => {
        r?.setAttribute('height', String(D)); r?.setAttribute('y', String(8 - D / 2))
        r?.setAttribute('width', '3'); r?.setAttribute('x', String([4, 11, 18][i] - 1.5)); r?.setAttribute('rx', '1.5')
      })
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [sound])
  return (
    <button type="button" className={`sn-sound${sound ? ' is-playing' : ''}`} onClick={() => { if (sound && performance.now() - audio.startedAt < 800) return; setProto({ sound: !sound }) }}
      aria-pressed={sound} aria-label={sound ? 'Turn ambient sound off' : 'Turn ambient sound on'} title={sound ? 'Sound on' : 'Sound off'}>
      <svg viewBox="0 0 22 16" width="22" height="16" aria-hidden="true">
        {[4, 11, 18].map((x, i) => <rect key={x} ref={el => { bars.current[i] = el }} x={x - 1.5} y={6.5} width={3} height={3} rx={1.5} />)}
      </svg>
    </button>
  )
}
