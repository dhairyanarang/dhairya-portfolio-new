'use client'

// dhairya.work home, FigJam-style board.
// • Infinite canvas: trackpad pan, pinch / ⌘+scroll zoom at the cursor, space or
//   hand tool to drag, middle-mouse pan, two-finger touch pan + pinch.
// • Dot grid that scales with zoom and fades levels in and out, like FigJam.
// • Visitor tools: move, hand, marker, sticky note, text, stamps, stickers,
//   with undo / redo. Visitor marks are saved in this browser only.
// • Hero sentence with tilted image chips that straighten and preview on hover.

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import SiteNav from './SiteNav'
import SocialRail from './SocialRail'
import AskBox from './AskBox'
import BoardGames from './BoardGames'
import './board-games.css'
import { getStroke } from 'perfect-freehand'
import gsap from 'gsap'
import { go } from '@/app/lib/go'

/* ───────────── constants ───────────── */
const GRID = 15          // world px between dots at 100%
const MIN_GAP = 9        // smallest on-screen dot spacing before a level fades out
const MIN_Z = 0.1
const MAX_Z = 8
const STORE = 'dn-home-board-v2'
const ZOOM_STEPS = [0.1, 0.15, 0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.25, 1.5, 2, 3, 4, 6, 8]

type Tool = 'select' | 'hand' | 'pen' | 'sticky' | 'text' | 'stamp' | 'sticker'
type Kind = 'sticky' | 'text' | 'stroke' | 'stamp' | 'sticker'
type Item = {
  id: string; kind: Kind; x: number; y: number; w: number; h: number
  color?: string; text?: string; d?: string; variant?: string; rot?: number; size?: number
}
type Pos = Record<string, { x: number; y: number }>

const PEN_COLORS = ['#1E1E1E', '#8549FB', '#F24822', '#FFA629', '#14AE5C', '#0D99FF']
const STICKY_COLORS = ['#FFE58F', '#FFC793', '#FFC4E1', '#D9C6FF', '#AFDBFF', '#B8EFC4', '#E9E9E9']
const STICKERS = ['hi', 'wow', 'arrow'] as const

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const uid = () => Math.random().toString(36).slice(2, 10)

function pathFromStroke(pts: number[][]) {
  if (pts.length < 2) return ''
  const f = (n: number) => n.toFixed(2)
  let d = `M ${f(pts[0][0])} ${f(pts[0][1])} Q`
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i]
    const [x1, y1] = pts[(i + 1) % pts.length]
    d += ` ${f(x0)} ${f(y0)} ${f((x0 + x1) / 2)} ${f((y0 + y1) / 2)}`
  }
  return d + ' Z'
}

/* ───────────── small visual pieces ───────────── */
/* Stamps in FigJam's style: a coloured glyph with a thick white sticker edge. */
const THUMB = 'M23 29.5 31 13.8c1.6-3 5.4-2.1 5.6 1.2L36 25.5h10.2c3.6 0 5.7 3.4 4.5 6.5l-5 14.8c-.8 2.4-3 3.9-5.5 3.9H23Z'
const CUFF = 'M11.5 28.5h8.5v23h-8.5a2 2 0 0 1-2-2v-19a2 2 0 0 1 2-2Z'
function Thumb({ fill, line }: { fill: string; line: string }) {
  return (
    <g strokeLinejoin="round">
      <path d={THUMB} fill={fill} stroke="#fff" strokeWidth="6" paintOrder="stroke" />
      <path d={CUFF} fill={fill} stroke="#fff" strokeWidth="6" paintOrder="stroke" />
      <path d="M37 32.5h12M36 38.5h11M35 44.5h9.5" fill="none" stroke={line} strokeWidth="2" strokeLinecap="round" />
    </g>
  )
}
function StampArt({ kind }: { kind: string }) {
  if (kind.startsWith('emoji:')) return <span className="hc-emoji">{kind.slice(6)}</span>
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" className="hc-stamp-svg">
      {kind === 'like' && <Thumb fill="#5DAE62" line="#3F8A45" />}
      {kind === 'dislike' && <g transform="rotate(180 32 32)"><Thumb fill="#7EA3F4" line="#5A80D6" /></g>}
      {kind === 'love' && <path d="M32 52S10 39.5 10 24.5C10 17.6 15.3 12.5 21.8 12.5c4.3 0 8 2.3 10.2 5.8 2.2-3.5 5.9-5.8 10.2-5.8 6.5 0 11.8 5.1 11.8 12 0 15-22 27.5-22 27.5Z" fill="#E8847A" stroke="#fff" strokeWidth="6" strokeLinejoin="round" paintOrder="stroke" />}
      {kind === 'star' && <path d="m32 9.5 6.6 13.6 14.9 2.1-10.8 10.5 2.6 14.8L32 43.4l-13.3 7.1 2.6-14.8-10.8-10.5 14.9-2.1Z" fill="#F2C744" stroke="#fff" strokeWidth="6" strokeLinejoin="round" paintOrder="stroke" />}
      {kind === 'plus1' && <text x="31" y="47" textAnchor="middle" fontSize="44" fontWeight="700" fill="#9747FF" stroke="#fff" strokeWidth="6" strokeLinejoin="round" paintOrder="stroke" fontFamily="Lufga, sans-serif" letterSpacing="-2">+1</text>}
      {kind === 'question' && <text x="32" y="54" textAnchor="middle" fontSize="60" fontWeight="700" fill="#D8492B" stroke="#fff" strokeWidth="6" strokeLinejoin="round" paintOrder="stroke" fontFamily="Lufga, sans-serif" transform="rotate(-6 32 32)">?</text>}
      {kind === 'avatar' && <g><circle cx="32" cy="32" r="21" fill="#5DAE62" stroke="#fff" strokeWidth="4.5" /><text x="32" y="40.5" textAnchor="middle" fontSize="23" fontWeight="500" fill="#fff" fontFamily="Fustat Variable, sans-serif">D</text></g>}
      {kind === 'sticker' && <g strokeLinejoin="round"><path d="M41 12.6A21 21 0 1 0 51.4 23Z" fill="#F2C744" stroke="#fff" strokeWidth="5" paintOrder="stroke" /><path d="M41 12.6 51.4 23c-4.8-1.8-9.6-.4-12 2.6.8-4.6.2-8.6 1.6-13Z" fill="#7A6A2A" stroke="#fff" strokeWidth="3" paintOrder="stroke" /></g>}
      {kind === 'check' && <g><circle cx="32" cy="32" r="21" fill="#5DAE62" stroke="#fff" strokeWidth="4.5" /><path d="m22 32.5 7 7 13-14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>}
    </svg>
  )
}

/* Toolbar illustrations, drawn after FigJam's tray: a white marker and a stack of stickies. */
function MarkerArt({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 40 96" width="40" height="96" aria-hidden="true">
      <defs>
        <linearGradient id="mk-body" x1="0" x2="1">
          <stop offset="0" stopColor="#FFFFFF" /><stop offset=".55" stopColor="#F6F6F6" /><stop offset="1" stopColor="#D4D4D4" />
        </linearGradient>
      </defs>
      <path d="M8 40c0-6 7.6-20.5 9.6-26h4.8c2 5.5 9.6 20 9.6 26v56H8Z" fill="url(#mk-body)" stroke="#CFCFCF" strokeWidth=".8" />
      <path d="M17.6 14 20 4.5l2.4 9.5Z" fill={color} stroke={color} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M8 40h24" stroke="#E2E2E2" strokeWidth="1" />
    </svg>
  )
}
function StickyStackArt({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
      <g transform="rotate(-9 32 40)"><rect x="9" y="17" width="44" height="44" rx="2" fill={color} /><rect x="9" y="17" width="44" height="44" rx="2" fill="#000" opacity=".1" /></g>
      <g transform="rotate(-4 32 40)"><rect x="11" y="14" width="44" height="44" rx="2" fill={color} /><rect x="11" y="14" width="44" height="44" rx="2" fill="#000" opacity=".05" /></g>
      <path d="M24 10h31v44H14V20.5C14 14.7 18.2 10 24 10Z" fill={color} />
      <path d="M14 20.5C14 14.7 18.2 10 24 10c-3.2 2.6-4 6.8-2.6 10.9-2.4-1.3-5.1-1.4-7.4-.4Z" fill="#fff" opacity=".55" />
      <path d="M55 10v44H14" fill="none" stroke="#000" strokeOpacity=".06" />
    </svg>
  )
}

/* FigJam's stamp wheel: eight stamps around an emoji hub. Clockwise from the top. */
const WHEEL = ['like', 'plus1', 'star', 'question', 'dislike', 'sticker', 'avatar', 'love'] as const
const WHEEL_LABEL: Record<string, string> = { like: 'Thumbs up', plus1: 'Plus one', star: 'Star', question: 'Question', dislike: 'Thumbs down', sticker: 'Stickers', avatar: 'My stamp', love: 'Heart' }
const EMOJIS = ['😂', '🙏', '👌', '🔥', '👀', '🎉', '😍', '🤯', '👏', '💯', '🚀', '✨', '🤝', '😅', '🙌', '❤️']
const R_OUT = 116, R_IN = 50
function sector(i: number) {
  const a0 = ((-90 + i * 45 - 22.5) * Math.PI) / 180, a1 = ((-90 + i * 45 + 22.5) * Math.PI) / 180
  const r1 = R_IN + 4, r2 = R_OUT - 6
  const p = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`
  return `M${p(r1, a0)} L${p(r2, a0)} A${r2} ${r2} 0 0 1 ${p(r2, a1)} L${p(r1, a1)} A${r1} ${r1} 0 0 0 ${p(r1, a0)} Z`
}
function StampWheel({ x, y, current, onPick, onSticker, onClose }: { x: number; y: number; current: string; onPick: (s: string) => void; onSticker: () => void; onClose: () => void }) {
  const [hover, setHover] = useState<number | null>(null)
  const [emoji, setEmoji] = useState(false)
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); emoji ? setEmoji(false) : onClose() } }
    window.addEventListener('keydown', k, true)
    return () => window.removeEventListener('keydown', k, true)
  }, [emoji, onClose])
  const pick = (i: number) => { const s = WHEEL[i]; if (s === 'sticker') onSticker(); else onPick(s) }
  return (
    <div className="hc-wheel" style={{ left: x, top: y }} role="menu" aria-label="Stamps" onPointerDown={e => e.stopPropagation()}>
      {emoji ? (
        <div className="hc-emoji-panel">
          <div className="hc-emoji-head"><button onClick={() => setEmoji(false)} aria-label="Back to stamps">‹</button><span>Emoji</span></div>
          <div className="hc-emoji-grid">
            {EMOJIS.map(e => <button key={e} role="menuitem" aria-label={e} className={current === `emoji:${e}` ? 'on' : undefined} onClick={() => onPick(`emoji:${e}`)}>{e}</button>)}
          </div>
        </div>
      ) : (
        <>
          <svg viewBox={`${-R_OUT} ${-R_OUT} ${R_OUT * 2} ${R_OUT * 2}`} width={R_OUT * 2} height={R_OUT * 2}>
            <circle r={R_OUT} fill="#fff" />
            {WHEEL.map((s, i) => (
              <path key={s} d={sector(i)} className={`hc-seg${hover === i ? ' hov' : ''}${current === s ? ' on' : ''}`}
                role="menuitem" aria-label={WHEEL_LABEL[s]} tabIndex={0}
                onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(h => (h === i ? null : h))}
                onClick={() => pick(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') pick(i) }} />
            ))}
            <circle r={R_IN} className={`hc-seg hub${hover === 8 ? ' hov' : ''}`} role="menuitem" aria-label="Emoji" tabIndex={0}
              onPointerEnter={() => setHover(8)} onPointerLeave={() => setHover(h => (h === 8 ? null : h))}
              onClick={() => setEmoji(true)} onKeyDown={e => { if (e.key === 'Enter') setEmoji(true) }} />
          </svg>
          {WHEEL.map((s, i) => {
            const a = ((-90 + i * 45) * Math.PI) / 180, r = (R_IN + R_OUT) / 2 + 1
            return (
              <span key={s} className={`hc-wheel-art${hover === i ? ' hov' : ''}`} style={{ '--x': `${r * Math.cos(a)}px`, '--y': `${r * Math.sin(a)}px`, '--d': `${i * 18}ms` } as CSSProperties}>
                <StampArt kind={s} />
              </span>
            )
          })}
          <span className={`hc-wheel-hub${hover === 8 ? ' hov' : ''}`} aria-hidden="true">
            <i style={{ left: 8, top: 4 }}>😂</i><i style={{ left: 34, top: 2 }}>🙏</i><i style={{ left: 2, top: 30 }}>👌</i><i style={{ left: 40, top: 28 }}>🔥</i><i style={{ left: 22, top: 36 }}>👀</i>
          </span>
        </>
      )}
    </div>
  )
}

function Tip({ label, k }: { label: string; k?: string }) {
  return <span className="hc-tip" aria-hidden="true">{label}{k && <kbd>{k}</kbd>}</span>
}

function StickerArt({ kind }: { kind: string }) {
  if (kind === 'hi') return (
    <svg viewBox="0 0 120 100" width="100%" height="100%" aria-hidden="true">
      <path d="M14 10h92a10 10 0 0 1 10 10v44a10 10 0 0 1-10 10H48L26 92V74H14A10 10 0 0 1 4 64V20a10 10 0 0 1 10-10Z" fill="#fff" stroke="#1E1E1E" strokeWidth="4" strokeLinejoin="round" />
      <text x="60" y="55" textAnchor="middle" fontSize="34" fontWeight="800" fill="#1E1E1E" fontFamily="Lufga, sans-serif">Hi!</text>
    </svg>
  )
  if (kind === 'wow') return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
      <path d="M60 4l10 20 21-9-2 23 23 4-15 17 15 17-23 4 2 23-21-9-10 20-10-20-21 9 2-23-23-4 15-17L6 42l23-4-2-23 21 9Z" fill="#FFC22E" stroke="#1E1E1E" strokeWidth="4" strokeLinejoin="round" />
      <text x="60" y="70" textAnchor="middle" fontSize="28" fontWeight="800" fill="#1E1E1E" fontFamily="Lufga, sans-serif">Wow</text>
    </svg>
  )
  return (
    <svg viewBox="0 0 120 80" width="100%" height="100%" aria-hidden="true">
      <path d="M8 60C30 18 70 10 102 34" fill="none" stroke="#8549FB" strokeWidth="7" strokeLinecap="round" />
      <path d="M86 18l18 16-22 8" fill="none" stroke="#8549FB" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const I = {
  select: <svg viewBox="0 0 20 20"><path d="M11.6417 13.1333C11.7664 12.7886 11.9655 12.4756 12.2247 12.2163C12.4839 11.9571 12.797 11.7581 13.1417 11.6333L17.9 9.9C18.0375 9.82427 18.1509 9.71123 18.227 9.57391C18.3031 9.43658 18.3388 9.28055 18.3301 9.12379C18.3214 8.96703 18.2686 8.81592 18.1777 8.68787C18.0869 8.55982 17.9617 8.46003 17.8167 8.4L3.65 2.56667C3.49856 2.50605 3.33266 2.49121 3.17287 2.52399C3.01307 2.55677 2.86641 2.63572 2.75107 2.75107C2.63572 2.86641 2.55677 3.01307 2.52399 3.17287C2.49121 3.33266 2.50605 3.49856 2.56667 3.65L8.4 17.8167C8.4647 17.9709 8.57429 18.102 8.71453 18.1931C8.85477 18.2842 9.01916 18.331 9.18634 18.3274C9.35352 18.3238 9.51575 18.27 9.65194 18.1729C9.78813 18.0759 9.89199 17.9402 9.95 17.7833L11.6417 13.1333Z" /></svg>,
  hand: <svg viewBox="0 0 20 20"><path d="M15 9.16667V5C15 4.55797 14.8244 4.13405 14.5118 3.82149C14.1993 3.50893 13.7754 3.33333 13.3333 3.33333C12.8913 3.33333 12.4674 3.50893 12.1548 3.82149C11.8423 4.13405 11.6667 4.55797 11.6667 5" /><path d="M11.6667 8.33333V3.33333C11.6667 2.89131 11.4911 2.46738 11.1785 2.15482C10.8659 1.84226 10.442 1.66667 10 1.66667C9.55797 1.66667 9.13405 1.84226 8.82149 2.15482C8.50893 2.46738 8.33333 2.89131 8.33333 3.33333V5" /><path d="M8.33333 8.75V5C8.33333 4.55797 8.15774 4.13405 7.84518 3.82149C7.53262 3.50893 7.10869 3.33333 6.66667 3.33333C6.22464 3.33333 5.80072 3.50893 5.48816 3.82149C5.17559 4.13405 5 4.55797 5 5V11.6667" /><path d="M15 6.66667C15 6.22464 15.1756 5.80072 15.4882 5.48816C15.8007 5.17559 16.2246 5 16.6667 5C17.1087 5 17.5326 5.17559 17.8452 5.48816C18.1577 5.80072 18.3333 6.22464 18.3333 6.66667V11.6667C18.3333 13.4348 17.631 15.1305 16.3807 16.3807C15.1305 17.631 13.4348 18.3333 11.6667 18.3333H10C7.66667 18.3333 6.25 17.6167 5.00833 16.3833L2.00833 13.3833C1.72161 13.0658 1.56799 12.6501 1.57927 12.2225C1.59055 11.7948 1.76587 11.3878 2.06893 11.0858C2.372 10.7838 2.77958 10.6099 3.20731 10.6002C3.63504 10.5904 4.05014 10.7455 4.36667 11.0333L5.83333 12.5" /></svg>,
  pen: <svg viewBox="0 0 24 24"><path d="m14.5 5.5 4 4M4 20l1-4.5L15.8 4.7a1.8 1.8 0 0 1 2.5 0l1 1a1.8 1.8 0 0 1 0 2.5L8.5 19 4 20Z" /></svg>,
  sticky: <svg viewBox="0 0 20 20"><path d="M17.5 7.5C17.5006 7.23592 17.449 6.97434 17.348 6.73033C17.247 6.48632 17.0987 6.26473 16.9117 6.07833L13.9217 3.08833C13.7353 2.90127 13.5137 2.75297 13.2697 2.65199C13.0257 2.55101 12.7641 2.49935 12.5 2.5H4.16667C3.72464 2.5 3.30072 2.67559 2.98816 2.98816C2.67559 3.30072 2.5 3.72464 2.5 4.16667V15.8333C2.5 16.2754 2.67559 16.6993 2.98816 17.0118C3.30072 17.3244 3.72464 17.5 4.16667 17.5H15.8333C16.2754 17.5 16.6993 17.3244 17.0118 17.0118C17.3244 16.6993 17.5 16.2754 17.5 15.8333V7.5Z" /><path d="M12.5 2.5V6.66667C12.5 6.88768 12.5878 7.09964 12.7441 7.25592C12.9004 7.4122 13.1123 7.5 13.3333 7.5H17.5" /></svg>,
  text: <svg viewBox="0 0 20 20"><path d="M10 3.33333V16.6667" /><path d="M3.33333 5.83333V4.16667C3.33333 3.94565 3.42113 3.73369 3.57741 3.57741C3.73369 3.42113 3.94565 3.33333 4.16667 3.33333H15.8333C16.0543 3.33333 16.2663 3.42113 16.4226 3.57741C16.5789 3.73369 16.6667 3.94565 16.6667 4.16667V5.83333" /><path d="M7.5 16.6667H12.5" /></svg>,
  stamp: <svg viewBox="0 0 20 20"><path d="M11.6667 10.8333V7.08333C11.6667 5.83333 12.5 5.83333 12.5 4.16667C12.5 3.50363 12.2366 2.86774 11.7678 2.3989C11.2989 1.93006 10.663 1.66667 10 1.66667C9.33696 1.66667 8.70107 1.93006 8.23223 2.3989C7.76339 2.86774 7.5 3.50363 7.5 4.16667C7.5 5.83333 8.33333 5.83333 8.33333 7.08333V10.8333" /><path d="M16.6667 12.9167C16.6667 12.3641 16.4472 11.8342 16.0565 11.4435C15.6658 11.0528 15.1359 10.8333 14.5833 10.8333H5.41667C4.86413 10.8333 4.33423 11.0528 3.94353 11.4435C3.55283 11.8342 3.33333 12.3641 3.33333 12.9167V14.1667C3.33333 14.3877 3.42113 14.5996 3.57741 14.7559C3.73369 14.9122 3.94565 15 4.16667 15H15.8333C16.0543 15 16.2663 14.9122 16.4226 14.7559C16.5789 14.5996 16.6667 14.3877 16.6667 14.1667V12.9167Z" /><path d="M4.16667 18.3333H15.8333" /></svg>,
  sticker: <svg viewBox="0 0 24 24"><path d="M12 3.2c1.4 0 2 1.3 3.2 1.6 1.3.3 2.5-.4 3.5.6s.3 2.2.6 3.5c.3 1.2 1.6 1.8 1.6 3.2s-1.3 2-1.6 3.2c-.3 1.3.4 2.5-.6 3.5s-2.2.3-3.5.6c-1.2.3-1.8 1.6-3.2 1.6s-2-1.3-3.2-1.6c-1.3-.3-2.5.4-3.5-.6s-.3-2.2-.6-3.5C4.5 14 3.2 13.4 3.2 12s1.3-2 1.6-3.2c.3-1.3-.4-2.5.6-3.5s2.2-.3 3.5-.6C10 4.5 10.6 3.2 12 3.2Z" /></svg>,
  minus: <svg viewBox="0 0 24 24"><path d="M6 12h12" /></svg>,
  plus: <svg viewBox="0 0 24 24"><path d="M6 12h12M12 6v12" /></svg>,
  undo: <svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></svg>,
  redo: <svg viewBox="0 0 24 24"><path d="m15 14 5-5-5-5" /><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" /></svg>,
}


/* Plain-text editor that React never re-renders while the visitor types. */
function Editable({ text, editing, onDone, ph }: { text?: string; editing: boolean; onDone: (t: string) => void; ph: string }) {
  const r = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => { if (r.current && !editing) r.current.innerText = text || '' }, [text, editing])
  useEffect(() => {
    const el = r.current
    if (!editing || !el) return
    el.focus()
    const range = document.createRange(); range.selectNodeContents(el); range.collapse(false)
    const s = window.getSelection(); s?.removeAllRanges(); s?.addRange(range)
  }, [editing])
  return <div ref={r} className="hc-edit" contentEditable={editing ? 'plaintext-only' : false} suppressContentEditableWarning
    onBlur={e => editing && onDone(e.currentTarget.innerText)} data-ph={ph} />
}

/* Hero chip: a tilted image that straightens and previews on hover. */
function Chip({ src, rot, label, sub }: { src: string; rot: number; label: string; sub: string }) {
  return (
    <span className="hc-chip" style={{ '--r': `${rot}deg` } as CSSProperties} tabIndex={0} aria-label={label}
      onPointerEnter={e => { const r = e.currentTarget.getBoundingClientRect(), z = r.height / 112; e.currentTarget.classList.toggle('below', r.top < 330 * z + 90) }}>
      <img className="hc-chip-img" src={src} alt="" draggable={false} />
      <span className="hc-preview" aria-hidden="true">
        <img src={src} alt="" draggable={false} />
        <span className="hc-preview-cap"><b>{label}</b><span>{sub}</span></span>
      </span>
    </span>
  )
}

/* Movable board objects owned by the page (none for now: the hero is fixed). */
const SYS_START: Pos = {}

export default function HomeCanvas() {
  const router = useRouter()
  const rootRef = useRef<HTMLDivElement>(null)
  const vpRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLCanvasElement>(null)
  const liveRef = useRef<SVGPathElement>(null)
  const marqueeRef = useRef<HTMLDivElement>(null)
  const ghostRef = useRef<HTMLDivElement>(null)
  const lastPtr = useRef({ x: -1, y: -1 })
  const zoomLabelRef = useRef<HTMLButtonElement>(null)

  const view = useRef({ x: 0, y: 0, z: 1 })
  const [tool, setToolState] = useState<Tool>('select')
  const [items, setItems] = useState<Item[]>([])
  const [sys, setSys] = useState<Pos>(SYS_START)
  const [sel, setSel] = useState<string[]>([])
  const [editing, setEditing] = useState<string | null>(null)
  const [penColor, setPenColor] = useState(PEN_COLORS[0])
  const [penSize, setPenSize] = useState(4)
  const [stickyColor, setStickyColor] = useState(STICKY_COLORS[0])
  const [stamp, setStamp] = useState<string>('like')
  const [sticker, setSticker] = useState<string>('hi')
  const [zoomMenu, setZoomMenu] = useState(false)
  const [wheel, setWheel] = useState<{ x: number; y: number } | null>(null)
  const [spaceDown, setSpaceDown] = useState(false)
  const [panning, setPanning] = useState(false)
  const [hint, setHint] = useState(true)
  const [toast, setToast] = useState('')
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)

  // refs mirror state for the event handlers set up once
  const S = useRef({ tool, items, sys, sel, editing, penColor, penSize, stickyColor, stamp, sticker, wheel, space: false })
  S.current = { ...S.current, tool, items, sys, sel, editing, penColor, penSize, stickyColor, stamp, sticker, wheel }

  const hist = useRef<{ stack: Item[][]; i: number }>({ stack: [[]], i: 0 })

  /* ───── no swipe-to-go-back on the board ─────
     A two-finger horizontal swipe on a trackpad is the browser's "back" gesture. On the board
     that swipe should pan the canvas, always: on first load, after coming back from another
     page, and mid page-transition (when wheel events land on the page itself, not the board).
     overscroll-behavior-x on the page root turns the gesture off in Chrome, Edge and Safari;
     the window-level guard catches any horizontal swipe the board's own handler didn't. */
  useEffect(() => {
    const html = document.documentElement, body = document.body
    const prev = [html.style.overscrollBehaviorX, body.style.overscrollBehaviorX]
    html.style.overscrollBehaviorX = 'none'; body.style.overscrollBehaviorX = 'none'
    const guard = (e: WheelEvent) => {
      if (e.defaultPrevented || e.ctrlKey) return
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && !(e.target as HTMLElement | null)?.closest?.('.hc-scroll')) e.preventDefault()
    }
    window.addEventListener('wheel', guard, { passive: false })
    return () => { html.style.overscrollBehaviorX = prev[0]; body.style.overscrollBehaviorX = prev[1]; window.removeEventListener('wheel', guard) }
  }, [])

  /* ───── persistence + history ───── */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE)
      if (raw) { const saved = JSON.parse(raw) as Item[]; if (Array.isArray(saved)) { setItems(saved); hist.current = { stack: [saved], i: 0 } } }
    } catch { /* storage unavailable */ }
  }, [])
  const save = (next: Item[]) => { try { localStorage.setItem(STORE, JSON.stringify(next)) } catch { /* ignore */ } }
  const toastTimer = useRef(0)
  const say = useCallback((m: string) => { setToast(m); clearTimeout(toastTimer.current); toastTimer.current = window.setTimeout(() => setToast(''), 2600) }, [])
  const firstMark = useRef(false)
  const commit = useCallback((next: Item[]) => {
    const h = hist.current
    h.stack = h.stack.slice(0, h.i + 1); h.stack.push(next); if (h.stack.length > 60) h.stack.shift(); h.i = h.stack.length - 1
    setItems(next); save(next); setCanUndo(h.i > 0); setCanRedo(false)
    if (!firstMark.current && next.length) { firstMark.current = true; say('Your marks stay in this browser. Only you can see them.') }
  }, [say])
  const undo = useCallback(() => { const h = hist.current; if (h.i <= 0) return; h.i--; const s = h.stack[h.i]; setItems(s); save(s); setSel([]); setCanUndo(h.i > 0); setCanRedo(true) }, [])
  const redo = useCallback(() => { const h = hist.current; if (h.i >= h.stack.length - 1) return; h.i++; const s = h.stack[h.i]; setItems(s); save(s); setCanUndo(true); setCanRedo(h.i < h.stack.length - 1) }, [])

  const setTool = useCallback((t: Tool) => { setToolState(t); setZoomMenu(false); if (t !== 'stamp') setWheel(null); if (t !== 'select') setSel([]) }, [])
  // the wheel opens above the stamp button, or at the cursor when E is pressed
  const openWheel = useCallback((at?: { x: number; y: number }) => {
    setToolState('stamp'); setSel([]); setZoomMenu(false)
    if (at) { const W = window.innerWidth, H = window.innerHeight; setWheel({ x: clamp(at.x, 128, W - 128), y: clamp(at.y, 128, H - 150) }); return }
    const b = rootRef.current?.querySelector<HTMLElement>('[data-tool-btn="stamp"]')?.getBoundingClientRect()
    if (b) setWheel({ x: clamp(b.right + 20 + 116, 128, window.innerWidth - 128), y: clamp(b.top + b.height / 2, 128, window.innerHeight - 128) })
  }, [])

  /* ───── viewport: transform, grid, zoom helpers ───── */
  const settleTimer = useRef(0)
  const apply = useCallback(() => {
    const w = worldRef.current, vp = vpRef.current, cv = gridRef.current
    if (!w || !vp || !cv) return
    const { x, y, z } = view.current
    // will-change only while moving: once idle the browser re-rasterises text sharply
    w.style.willChange = 'transform'
    w.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${z})`
    w.style.setProperty('--z', String(z))
    clearTimeout(settleTimer.current)
    settleTimer.current = window.setTimeout(() => { w.style.willChange = 'auto' }, 160)
    if (zoomLabelRef.current) zoomLabelRef.current.textContent = `${Math.round(z * 100)}%`
    // dot grid
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = vp.clientWidth, H = vp.clientHeight
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr) }
    const ctx = cv.getContext('2d')!
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height)
    const gap = GRID * z
    const levels: { g: number; a: number }[] = []
    if (gap >= MIN_GAP) levels.push({ g: gap, a: 1 })
    else {
      const L = Math.log2(MIN_GAP / gap)
      const coarse = gap * 2 ** Math.ceil(L)
      const fine = coarse / 2
      const t = clamp((fine - MIN_GAP / 2) / (MIN_GAP / 2), 0, 1)
      levels.push({ g: coarse, a: 1 })
      if (t > 0.02) levels.push({ g: fine, a: t * t * (3 - 2 * t) })
    }
    const size = Math.max(1, Math.round(1.6 * dpr))
    for (const { g, a } of levels) {
      ctx.fillStyle = `rgba(204, 204, 204, ${a})`
      const gx = g * dpr, ox = ((x * dpr) % gx + gx) % gx, oy = ((y * dpr) % gx + gx) % gx
      for (let px = ox; px < cv.width + gx; px += gx) {
        const rx = Math.round(px - size / 2)
        for (let py = oy; py < cv.height + gx; py += gx) ctx.fillRect(rx, Math.round(py - size / 2), size, size)
      }
    }
  }, [])

  const toWorld = (sx: number, sy: number) => { const { x, y, z } = view.current; return { x: (sx - x) / z, y: (sy - y) / z } }
  const vpRect = () => vpRef.current!.getBoundingClientRect()

  const zoomAt = useCallback((sx: number, sy: number, nz: number) => {
    const v = view.current; nz = clamp(nz, MIN_Z, MAX_Z)
    const wx = (sx - v.x) / v.z, wy = (sy - v.y) / v.z
    v.z = nz; v.x = sx - wx * nz; v.y = sy - wy * nz
  }, [])

  const anim = useRef<gsap.core.Tween | null>(null)
  const stopAnim = () => { anim.current?.kill(); anim.current = null }

  // smooth zoom keeping a screen point fixed (buttons, keys, mouse-wheel steps)
  const zoomTo = useCallback((nz: number, sx?: number, sy?: number, dur = 0.28) => {
    stopAnim()
    const r = vpRect(); const ax = sx ?? r.width / 2, ay = sy ?? r.height / 2
    const v = view.current, z0 = v.z, z1 = clamp(nz, MIN_Z, MAX_Z)
    const wx = (ax - v.x) / z0, wy = (ay - v.y) / z0
    const p = { t: 0 }
    anim.current = gsap.to(p, { t: 1, duration: dur, ease: 'power2.out', onUpdate: () => {
      const z = z0 * (z1 / z0) ** p.t; v.z = z; v.x = ax - wx * z; v.y = ay - wy * z; apply()
    } })
  }, [apply])

  // fly the camera to a world point at a zoom (Contact, zoom to fit, 100%)
  const flyTo = useCallback((cx: number, cy: number, z1: number, dur = 0.7) => {
    stopAnim()
    const r = vpRect(), v = view.current
    const z0 = v.z, c0 = { x: (r.width / 2 - v.x) / z0, y: (r.height / 2 - v.y) / z0 }
    z1 = clamp(z1, MIN_Z, MAX_Z)
    const p = { t: 0 }
    anim.current = gsap.to(p, { t: 1, duration: dur, ease: 'power3.inOut', onUpdate: () => {
      const z = z0 * (z1 / z0) ** p.t, wx = c0.x + (cx - c0.x) * p.t, wy = c0.y + (cy - c0.y) * p.t
      v.z = z; v.x = r.width / 2 - wx * z; v.y = r.height / 2 - wy * z; apply()
    } })
  }, [apply])

  const contentBounds = useCallback(() => {
    const w = worldRef.current!, v = view.current
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    w.querySelectorAll<HTMLElement>(':scope > .hc-hero, :scope > .hcg-shelf, :scope > [data-id]').forEach(el => {
      const r = el.getBoundingClientRect(), o = vpRect()
      x0 = Math.min(x0, (r.left - o.left - v.x) / v.z); y0 = Math.min(y0, (r.top - o.top - v.y) / v.z)
      x1 = Math.max(x1, (r.right - o.left - v.x) / v.z); y1 = Math.max(y1, (r.bottom - o.top - v.y) / v.z)
    })
    return { x0, y0, x1, y1 }
  }, [])
  const zoomToFit = useCallback(() => {
    const b = contentBounds(), r = vpRect()
    const z = Math.min((r.width - 120) / (b.x1 - b.x0), (r.height - 200) / (b.y1 - b.y0), 1)
    flyTo((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, z, 0.6)
  }, [contentBounds, flyTo])
  const stepZoom = useCallback((dir: 1 | -1) => {
    const z = view.current.z
    const next = dir > 0 ? ZOOM_STEPS.find(s => s > z + 0.001) ?? MAX_Z : [...ZOOM_STEPS].reverse().find(s => s < z - 0.001) ?? MIN_Z
    zoomTo(next)
  }, [zoomTo])
  const heroFit = useCallback(() => {
    const r = vpRect()
    // Figma (Dec 2026): the hero block (note + four lines, ~1200 x 494) sits 20px right of
    // centre and 40px above it. The block spans world y -88…406 and x 0…1200.
    const narrow = r.width < 640
    const side = narrow ? 10 : 132, vpad = narrow ? 230 : 300
    const z = clamp(Math.min(1, (r.width - side * 2) / 1200, (r.height - vpad) / 520), MIN_Z, 1)
    return narrow ? { cx: 600, cy: 159, z } : { cx: 600 - 20 / z, cy: 159 + 40 / z, z }
  }, [])

  /* ───── initial camera ───── */
  useLayoutEffect(() => {
    const r = vpRect(), f = heroFit(), v = view.current
    v.z = f.z; v.x = r.width / 2 - f.cx * f.z; v.y = r.height / 2 - f.cy * f.z
    apply()
    const onResize = () => apply()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [apply, heroFit])

  /* ───── wheel, gestures, keys, pointers ───── */
  useEffect(() => {
    const vp = vpRef.current!, root = rootRef.current!
    let wheelTarget: { x: number; y: number } | null = null

    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest('.hc-scroll')) return
      e.preventDefault()
      setHint(false)
      const r = vpRect(), sx = e.clientX - r.left, sy = e.clientY - r.top
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? r.height : 1
      const dx = e.deltaX * k, dy = e.deltaY * k
      if (e.ctrlKey || e.metaKey) {
        // pinch on a trackpad arrives as ctrl+wheel with small deltas; a mouse wheel with ⌘/ctrl as big steps
        if (Math.abs(dy) < 40) { stopAnim(); zoomAt(sx, sy, view.current.z * Math.exp(-dy * 0.0105)); apply() }
        else zoomTo(view.current.z * (dy < 0 ? 1.25 : 0.8), sx, sy, 0.2)
        return
      }
      let px = dx, py = dy
      if (e.shiftKey && !dx) { px = dy; py = 0 }
      const v = view.current
      const coarse = Math.abs(py) >= 40 && Number.isInteger(py) && !px
      if (!coarse) { stopAnim(); wheelTarget = null; v.x -= px; v.y -= py; apply(); return }
      // mouse wheel: ease the step instead of jumping
      const base = wheelTarget ?? { x: v.x, y: v.y }
      wheelTarget = { x: base.x - px, y: base.y - py }
      anim.current?.kill()
      anim.current = gsap.to(v, { x: wheelTarget.x, y: wheelTarget.y, duration: 0.25, ease: 'power2.out', onUpdate: apply, onComplete: () => { wheelTarget = null } })
    }
    root.addEventListener('wheel', onWheel, { passive: false })

    // Safari trackpad pinch
    let gz = 1
    const gs = (e: Event) => { e.preventDefault(); gz = view.current.z }
    const gc = (e: Event) => {
      e.preventDefault(); const g = e as Event & { scale: number; clientX: number; clientY: number }
      const r = vpRect(); zoomAt(g.clientX - r.left, g.clientY - r.top, gz * g.scale); apply()
    }
    root.addEventListener('gesturestart', gs); root.addEventListener('gesturechange', gc)

    const typing = () => { const a = document.activeElement as HTMLElement | null; return !!a && (a.isContentEditable || a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') }
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if (mod && (e.key === '=' || e.key === '+')) { e.preventDefault(); stepZoom(1); return }
      if (mod && e.key === '-') { e.preventDefault(); stepZoom(-1); return }
      if (typing()) { if (e.key === 'Escape') (document.activeElement as HTMLElement).blur(); return }
      if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return }
      if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return }
      if (e.code === 'Space') { e.preventDefault(); if (!S.current.space) { S.current.space = true; setSpaceDown(true) } return }
      if (e.shiftKey && e.code === 'Digit0') { e.preventDefault(); zoomTo(1); return }
      if (e.shiftKey && e.code === 'Digit1') { e.preventDefault(); zoomToFit(); return }
      if (mod) return
      if (e.key.toLowerCase() === 'e') { const p = lastPtr.current; openWheel(p.x >= 0 ? p : undefined); return }
      const map: Record<string, Tool> = { v: 'select', h: 'hand', s: 'sticky', t: 'text', k: 'sticker' }
      const t = map[e.key.toLowerCase()]
      if (t) { setTool(t); return }
      if (e.key === 'Escape') { setSel([]); setTool('select'); return }
      const { sel: ids, items: its } = S.current
      if ((e.key === 'Backspace' || e.key === 'Delete') && ids.length) {
        e.preventDefault(); const next = its.filter(i => !ids.includes(i.id)); if (next.length !== its.length) commit(next); setSel([]); return
      }
      if (e.key.startsWith('Arrow') && ids.length) {
        e.preventDefault(); const st = e.shiftKey ? 10 : 1
        const dx = e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0, dy = e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0
        commit(its.map(i => ids.includes(i.id) ? { ...i, x: i.x + dx, y: i.y + dy } : i))
      }
    }
    const onKeyUp = (e: KeyboardEvent) => { if (e.code === 'Space') { S.current.space = false; setSpaceDown(false) } }
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp)

    /* pointers */
    type Mode =
      | { m: 'pan'; sx: number; sy: number; vx: number; vy: number }
      | { m: 'move'; sx: number; sy: number; start: Record<string, { x: number; y: number; sys: boolean }>; moved: boolean; hitId: string; additive: boolean }
      | { m: 'marquee'; sx: number; sy: number; base: string[] }
      | { m: 'pen'; pts: number[][] }
      | { m: 'place'; sx: number; sy: number }
      | { m: 'pinch' }
      | null
    let mode: Mode = null
    const touches = new Map<number, { x: number; y: number }>()
    let pinch: { d: number; z: number; wx: number; wy: number } | null = null

    const local = (e: PointerEvent) => { const r = vpRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
    const elFor = (id: string) => worldRef.current!.querySelector<HTMLElement>(`[data-id="${id}"]`)

    const beginPinch = () => {
      const [a, b] = [...touches.values()]
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, v = view.current
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: v.z, wx: (mx - v.x) / v.z, wy: (my - v.y) / v.z }
      if (mode?.m === 'pen' && liveRef.current) liveRef.current.setAttribute('d', '')
      mode = { m: 'pinch' }
    }

    const onDown = (e: PointerEvent) => {
      if (e.button === 2) return
      const target = e.target as HTMLElement
      if (target.closest('[contenteditable]:not([contenteditable="false"])')) return
      if (target.closest('.kc, .hcg')) return // keys and games take their own clicks; the board doesn't pan
      stopAnim(); setZoomMenu(false)
      if (S.current.wheel) { setWheel(null); return }
      const p = local(e)
      if (e.pointerType === 'touch') { touches.set(e.pointerId, p); if (touches.size === 2) { beginPinch(); return } }
      const { tool: t, space } = S.current
      if (e.button === 1 || t === 'hand' || space) {
        e.preventDefault(); const v = view.current; mode = { m: 'pan', sx: p.x, sy: p.y, vx: v.x, vy: v.y }; setPanning(true); setHint(false); return
      }
      if (t === 'pen') {
        const w = toWorld(p.x, p.y); mode = { m: 'pen', pts: [[w.x, w.y, e.pressure || 0.5]] }; return
      }
      if (t === 'sticky' || t === 'text' || t === 'stamp' || t === 'sticker') { mode = { m: 'place', sx: p.x, sy: p.y }; return }
      // select tool
      const hit = target.closest<HTMLElement>('[data-id]')
      if (hit && worldRef.current!.contains(hit)) {
        const id = hit.dataset.id!
        let ids = S.current.sel
        const additive = e.shiftKey
        if (additive) ids = ids.includes(id) ? ids : [...ids, id]
        else if (!ids.includes(id)) ids = [id]
        setSel(ids)
        const start: Record<string, { x: number; y: number; sys: boolean }> = {}
        for (const i of ids) {
          const it = S.current.items.find(o => o.id === i)
          if (it) start[i] = { x: it.x, y: it.y, sys: false }
          else if (S.current.sys[i]) start[i] = { ...S.current.sys[i], sys: true }
        }
        mode = { m: 'move', sx: p.x, sy: p.y, start, moved: false, hitId: id, additive }
        return
      }
      if (e.pointerType === 'touch') { const v = view.current; mode = { m: 'pan', sx: p.x, sy: p.y, vx: v.x, vy: v.y }; return }
      const base = e.shiftKey ? S.current.sel : []
      if (!e.shiftKey) setSel([])
      mode = { m: 'marquee', sx: p.x, sy: p.y, base }
    }

    const onMove = (e: PointerEvent) => {
      const p = local(e)
      lastPtr.current = { x: e.clientX, y: e.clientY }
      const g = ghostRef.current
      if (g) {
        const over = (e.target as HTMLElement | null)?.closest?.('.hc-viewport') && !S.current.wheel && e.pointerType === 'mouse'
        g.style.opacity = over ? '1' : '0'
        g.style.transform = `translate(${p.x}px, ${p.y}px)`
      }
      if (e.pointerType === 'touch' && touches.has(e.pointerId)) {
        touches.set(e.pointerId, p)
        if (pinch && touches.size >= 2) {
          const [a, b] = [...touches.values()]
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
          const nz = clamp(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, MIN_Z, MAX_Z)
          const v = view.current; v.z = nz; v.x = mx - pinch.wx * nz; v.y = my - pinch.wy * nz; apply(); return
        }
      }
      if (!mode) return
      if (mode.m === 'pan') { const v = view.current; v.x = mode.vx + (p.x - mode.sx); v.y = mode.vy + (p.y - mode.sy); apply(); return }
      if (mode.m === 'pen') {
        const w = toWorld(p.x, p.y); mode.pts.push([w.x, w.y, e.pressure || 0.5])
        const outline = getStroke(mode.pts, { size: S.current.penSize, thinning: 0.45, smoothing: 0.55, streamline: 0.45, simulatePressure: e.pointerType !== 'pen' })
        liveRef.current?.setAttribute('d', pathFromStroke(outline)); liveRef.current?.setAttribute('fill', S.current.penColor)
        return
      }
      if (mode.m === 'move') {
        const z = view.current.z, dx = (p.x - mode.sx) / z, dy = (p.y - mode.sy) / z
        if (!mode.moved && Math.hypot(p.x - mode.sx, p.y - mode.sy) < 3) return
        if (!mode.moved) { mode.moved = true; rootRef.current!.classList.add('hc-dragging') }
        for (const [id, s] of Object.entries(mode.start)) { const el = elFor(id); if (el) el.style.transform = `translate(${s.x + dx}px, ${s.y + dy}px)` }
        return
      }
      if (mode.m === 'marquee') {
        const mq = marqueeRef.current!, x0 = Math.min(mode.sx, p.x), y0 = Math.min(mode.sy, p.y), w = Math.abs(p.x - mode.sx), h = Math.abs(p.y - mode.sy)
        if (w < 3 && h < 3) return
        mq.style.display = 'block'; mq.style.transform = `translate(${x0}px, ${y0}px)`; mq.style.width = `${w}px`; mq.style.height = `${h}px`
        const r = vpRect(), hits: string[] = []
        worldRef.current!.querySelectorAll<HTMLElement>(':scope > [data-id]').forEach(el => {
          const b = el.getBoundingClientRect(), bx = b.left - r.left, by = b.top - r.top
          if (bx < x0 + w && bx + b.width > x0 && by < y0 + h && by + b.height > y0) hits.push(el.dataset.id!)
        })
        setSel([...new Set([...mode.base, ...hits])])
      }
    }

    const onUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        touches.delete(e.pointerId)
        if (mode?.m === 'pinch') { if (touches.size < 2) { pinch = null; mode = null } return }
      }
      const p = local(e)
      const m = mode; mode = null
      setPanning(false)
      rootRef.current!.classList.remove('hc-dragging')
      if (!m) return
      if (m.m === 'pen') {
        liveRef.current?.setAttribute('d', '')
        if (m.pts.length < 2) m.pts.push([m.pts[0][0] + 0.5, m.pts[0][1] + 0.5, 0.5])
        const outline = getStroke(m.pts, { size: S.current.penSize, thinning: 0.45, smoothing: 0.55, streamline: 0.45, simulatePressure: e.pointerType !== 'pen' })
        if (!outline.length) return
        const xs = outline.map(q => q[0]), ys = outline.map(q => q[1])
        const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys)
        const d = pathFromStroke(outline.map(([a, b]) => [a - x0, b - y0]))
        commit([...S.current.items, { id: uid(), kind: 'stroke', x: x0, y: y0, w: x1 - x0, h: y1 - y0, d, color: S.current.penColor }])
        return
      }
      if (m.m === 'place') {
        if (Math.hypot(p.x - m.sx, p.y - m.sy) > 6) return
        const w = toWorld(p.x, p.y), t = S.current.tool, id = uid()
        let it: Item
        if (t === 'sticky') it = { id, kind: 'sticky', x: w.x - 110, y: w.y - 110, w: 220, h: 220, color: S.current.stickyColor, text: '' }
        else if (t === 'text') it = { id, kind: 'text', x: w.x, y: w.y - 18, w: 0, h: 0, text: '' }
        else if (t === 'stamp') it = { id, kind: 'stamp', x: w.x - 32, y: w.y - 32, w: 64, h: 64, variant: S.current.stamp }
        else it = { id, kind: 'sticker', x: w.x - 80, y: w.y - 80, w: 160, h: 160, variant: S.current.sticker, rot: Math.round(Math.random() * 16 - 8) }
        commit([...S.current.items, it])
        if (t === 'sticky' || t === 'text') { setEditing(id); setSel([id]); setToolState('select') }
        else { setSel([]); }
        return
      }
      if (m.m === 'move') {
        if (!m.moved) {
          if (!m.additive) setSel([m.hitId])
          return
        }
        // a drag must not also count as a click on links inside the object
        rootRef.current!.classList.add('hc-was-drag'); setTimeout(() => rootRef.current?.classList.remove('hc-was-drag'), 0)
        const z = view.current.z, dx = (p.x - m.sx) / z, dy = (p.y - m.sy) / z
        const sysNext = { ...S.current.sys }; let sysChanged = false, itemChanged = false
        const its = S.current.items.map(i => { const s = m.start[i.id]; if (s && !s.sys) { itemChanged = true; return { ...i, x: s.x + dx, y: s.y + dy } } return i })
        for (const [id, s] of Object.entries(m.start)) if (s.sys) { sysNext[id] = { x: s.x + dx, y: s.y + dy }; sysChanged = true }
        if (sysChanged) setSys(sysNext)
        if (itemChanged) commit(its)
        return
      }
      if (m.m === 'marquee') { marqueeRef.current!.style.display = 'none' }
    }

    const onDbl = (e: MouseEvent) => {
      if (S.current.tool !== 'select') return
      const hit = (e.target as HTMLElement).closest<HTMLElement>('[data-id]')
      const it = hit && S.current.items.find(i => i.id === hit.dataset.id)
      if (it && (it.kind === 'sticky' || it.kind === 'text')) { setSel([it.id]); setEditing(it.id) }
    }
    const onClickCap = (e: MouseEvent) => { if (root.classList.contains('hc-was-drag')) { e.preventDefault(); e.stopPropagation() } }
    root.addEventListener('click', onClickCap, true)
    vp.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    vp.addEventListener('dblclick', onDbl)
    return () => {
      root.removeEventListener('wheel', onWheel); root.removeEventListener('gesturestart', gs); root.removeEventListener('gesturechange', gc)
      window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKeyUp)
      vp.removeEventListener('pointerdown', onDown); window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); vp.removeEventListener('dblclick', onDbl); root.removeEventListener('click', onClickCap, true)
    }
  }, [apply, commit, openWheel, redo, setTool, stepZoom, undo, zoomAt, zoomTo, zoomToFit])

  useEffect(() => { const t = setTimeout(() => setHint(false), 12000); return () => clearTimeout(t) }, [])
  useEffect(() => {
    const reset = () => { hist.current = { stack: [[]], i: 0 }; setItems([]); save([]); setSel([]); setCanUndo(false); setCanRedo(false); const f = heroFit(); flyTo(f.cx, f.cy, f.z, 0.6) }
    window.addEventListener('proto:reset-board', reset)
    return () => window.removeEventListener('proto:reset-board', reset)
  }, [flyTo, heroFit])

  /* ───── editing text ───── */
  const finishEdit = (id: string, raw: string) => {
    const text = raw.replace(/\n$/, '')
    setEditing(null)
    const its = S.current.items, it = its.find(i => i.id === id)
    if (!it) return
    if (!text.trim() && it.kind === 'text') { commit(its.filter(i => i.id !== id)); setSel([]); return }
    if (text !== it.text) commit(its.map(i => i.id === id ? { ...i, text } : i))
  }

  /* ───── nav actions ───── */
  const goContact = () => go(router, '/contact')
  const goHome = () => { const f = heroFit(); flyTo(f.cx, f.cy, f.z, 0.8) }

  /* ───── render helpers ───── */
  const selCls = (id: string) => (sel.includes(id) ? ' is-sel' : '')
  const sysStyle = (id: string): CSSProperties => ({ transform: `translate(${sys[id].x}px, ${sys[id].y}px)` })
  const itemStyle = (i: Item): CSSProperties => ({ transform: `translate(${i.x}px, ${i.y}px)`, width: i.kind === 'text' ? undefined : i.w, height: i.kind === 'text' ? undefined : i.h })
  const clickable = (fn: () => void) => ({ onClick: () => { if (!rootRef.current?.classList.contains('hc-was-drag')) fn() } })

  const optionBar: ReactNode = (() => {
    if (tool === 'pen') return (
      <div className="hc-opts" role="group" aria-label="Marker options">
        {PEN_COLORS.map(c => <button key={c} className={`hc-swatch${penColor === c ? ' on' : ''}`} style={{ background: c }} aria-label={`Colour ${c}`} onClick={() => setPenColor(c)} />)}
        <span className="hc-opt-div" />
        {[4, 10].map(s => <button key={s} className={`hc-size${penSize === s ? ' on' : ''}`} aria-label={s === 4 ? 'Thin' : 'Thick'} onClick={() => setPenSize(s)}><i style={{ height: s === 4 ? 3 : 7 }} /></button>)}
      </div>
    )
    if (tool === 'sticky') return (
      <div className="hc-opts" role="group" aria-label="Sticky colour">
        {STICKY_COLORS.map(c => <button key={c} className={`hc-swatch sq${stickyColor === c ? ' on' : ''}`} style={{ background: c }} aria-label={`Sticky ${c}`} onClick={() => setStickyColor(c)} />)}
      </div>
    )
    if (tool === 'sticker') return (
      <div className="hc-opts" role="group" aria-label="Stickers">
        {STICKERS.map(s => <button key={s} className={`hc-pick big${sticker === s ? ' on' : ''}`} aria-label={s} onClick={() => setSticker(s)}><StickerArt kind={s} /></button>)}
      </div>
    )
    return null
  })()

  const cursorTool = spaceDown ? 'hand' : tool

  return (
    <div ref={rootRef} className={`hc-root${panning ? ' hc-panning' : ''}${wheel ? ' has-wheel' : ''}`} data-tool={cursorTool}>
      <div ref={vpRef} className="hc-viewport">
        <canvas ref={gridRef} className="hc-grid" aria-hidden="true" />
        <div ref={worldRef} className="hc-world">
          {/* Hero */}
          <div className="hc-hero">
            <h1 className="hc-sr">Dhairya Narang, Product Designer</h1>
            <p className="hc-line">Hey! I am <span className="hc-name">Dhairya<svg className="hc-squiggle" viewBox="0 0 230 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 9c14-9 26-9 38 1s24 9 36 0 24-8 36 1 24 9 36 0 24-9 36 0 24 7 44 -2" /></svg></span>, <Chip src="/home/chip-me.webp" rot={-7} label="That’s me" sub="Dhairya Narang, Delhi" /> I am a Product</p>
            <p className="hc-line">Designer, working at the intersection of</p>
            <p className="hc-line">People<Chip src="/home/chip-people.webp" rot={5.5} label="People" sub="Placeholder image" />, Products <Chip src="/home/chip-products.webp" rot={-4.6} label="Products" sub="Placeholder image" /> and</p>
            <p className="hc-line">Technology<Chip src="/home/chip-tech.webp" rot={-5.5} label="Technology" sub="Placeholder image" />.</p>
            <div className="hc-note" aria-hidden="true">
              <p>Craziest guy you<br />will ever meet.</p>
              {/* The brush arrow is Dhairya's own stroke (a transparent PNG); a mask draws it in along its path. */}
              <svg className="hc-arrow" viewBox="0 0 526 224">
                <defs>
                  <mask id="hc-arrow-m" maskUnits="userSpaceOnUse" x="0" y="0" width="526" height="224">
                    <path className="m1" pathLength={1} d="M2 74 C8 77 15.3 78.0 19 80 C22.7 82.0 26.3 86.2 30 89 C33.7 91.8 37.2 94.3 41 97 C44.8 99.7 49.0 102.5 53 105 C57.0 107.5 61.0 109.5 65 112 C69.0 114.5 73.2 117.7 77 120 C80.8 122.3 84.2 124.0 88 126 C91.8 128.0 96.0 130.0 100 132 C104.0 134.0 108.0 136.0 112 138 C116.0 140.0 119.8 142.3 124 144 C128.2 145.7 132.8 146.5 137 148 C141.2 149.5 144.8 151.5 149 153 C153.2 154.5 157.5 156.0 162 157 C166.5 158.0 171.3 158.5 176 159 C180.7 159.5 185.3 160.2 190 160 C194.7 159.8 199.7 159.2 204 158 C208.3 156.8 212.0 155.2 216 153 C220.0 150.8 224.8 148.3 228 145 C231.2 141.7 233.2 137.2 235 133 C236.8 128.8 238.0 124.5 239 120 C240.0 115.5 240.3 110.7 241 106 C241.7 101.3 243.0 96.7 243 92 C243.0 87.3 241.3 82.7 241 78 C240.7 73.3 241.0 68.7 241 64 C241.0 59.3 240.8 54.7 241 50 C241.2 45.3 240.8 40.3 242 36 C243.2 31.7 245.2 27.3 248 24 C250.8 20.7 255.0 17.7 259 16 C263.0 14.3 267.5 14.0 272 14 C276.5 14.0 281.7 14.8 286 16 C290.3 17.2 294.0 19.3 298 21 C302.0 22.7 306.0 24.0 310 26 C314.0 28.0 318.0 30.5 322 33 C326.0 35.5 330.0 38.5 334 41 C338.0 43.5 342.3 45.3 346 48 C349.7 50.7 352.3 54.2 356 57 C359.7 59.8 364.3 62.0 368 65 C371.7 68.0 374.5 72.0 378 75 C381.5 78.0 385.5 80.0 389 83 C392.5 86.0 395.5 89.8 399 93 C402.5 96.2 406.7 98.8 410 102 C413.3 105.2 415.8 109.0 419 112 C422.2 115.0 425.7 117.0 429 120 C432.3 123.0 435.8 126.7 439 130 C442.2 133.3 444.8 136.7 448 140 C451.2 143.3 454.7 146.7 458 150 C461.3 153.3 464.7 156.7 468 160 C471.3 163.3 474.7 166.5 478 170 C481.3 173.5 484.8 177.3 488 181 C493 187 503 198 512 210" />
                    <path className="m2" pathLength={1} d="M510 208 L452 211" />
                    <path className="m3" pathLength={1} d="M510 208 L496 154" />
                  </mask>
                </defs>
                <image href="/home/arrow-brush.png" width="526" height="224" mask="url(#hc-arrow-m)" />
              </svg>
            </div>
          </div>

          {/* Games */}
          <BoardGames />

          {/* Visitor items */}
          {items.map(i => {
            const isEd = editing === i.id
            if (i.kind === 'sticky') return (
              <div key={i.id} data-id={i.id} className={`hc-obj hc-sticky${selCls(i.id)}${isEd ? ' is-ed' : ''}`} style={{ ...itemStyle(i), background: i.color }}>
                <Editable text={i.text} editing={isEd} onDone={t => finishEdit(i.id, t)} ph="Write something" />
                <span className="hc-sticky-by">You</span>
              </div>
            )
            if (i.kind === 'text') return (
              <div key={i.id} data-id={i.id} className={`hc-obj hc-text${selCls(i.id)}${isEd ? ' is-ed' : ''}`} style={itemStyle(i)}>
                <Editable text={i.text} editing={isEd} onDone={t => finishEdit(i.id, t)} ph="Type something" />
              </div>
            )
            if (i.kind === 'stroke') return (
              <div key={i.id} data-id={i.id} className={`hc-obj hc-stroke${selCls(i.id)}`} style={itemStyle(i)}>
                <svg width={i.w} height={i.h} viewBox={`0 0 ${i.w} ${i.h}`}><path d={i.d} fill={i.color} /></svg>
              </div>
            )
            if (i.kind === 'stamp') return (
              <div key={i.id} data-id={i.id} className={`hc-obj hc-stamp${selCls(i.id)}`} style={itemStyle(i)}><StampArt kind={i.variant!} /></div>
            )
            return (
              <div key={i.id} data-id={i.id} className={`hc-obj hc-sticker-obj hc-pop${selCls(i.id)}`} style={itemStyle(i)}>
                <div style={{ rotate: `${i.rot || 0}deg`, width: '100%', height: '100%' }}><StickerArt kind={i.variant!} /></div>
              </div>
            )
          })}

          <svg className="hc-live" aria-hidden="true"><path ref={liveRef} /></svg>
        </div>
        <div ref={marqueeRef} className="hc-marquee" />
      </div>

      <SiteNav active="home" onHome={goHome} onContact={goContact} />
      <SocialRail />

      {/* Tools, docked on the left (move, hand | stamp, text, sticky) */}
      <div className="hc-toolbar-wrap">
        <div className="hc-toolbar" role="toolbar" aria-label="Canvas tools" aria-orientation="vertical">
          <button className={`hc-tb${tool === 'select' ? ' on' : ''}`} aria-label="Move (V)" aria-pressed={tool === 'select'} onClick={() => setTool('select')}>{I.select}<Tip label="Move" k="V" /></button>
          <button className={`hc-tb${tool === 'hand' ? ' on' : ''}`} aria-label="Hand tool (H)" aria-pressed={tool === 'hand'} onClick={() => setTool('hand')}>{I.hand}<Tip label="Hand tool" k="H" /></button>
          <span className="hc-tb-div" />
          <button data-tool-btn="stamp" className={`hc-tb${tool === 'stamp' || tool === 'sticker' ? ' on' : ''}`} aria-label="Stamp (E)" aria-pressed={tool === 'stamp' || tool === 'sticker'} aria-expanded={!!wheel}
            onClick={() => (wheel ? setWheel(null) : openWheel())}>{I.stamp}<Tip label="Stamp" k="E" /></button>
          <button className={`hc-tb${tool === 'text' ? ' on' : ''}`} aria-label="Text (T)" aria-pressed={tool === 'text'} onClick={() => setTool('text')}>{I.text}<Tip label="Text" k="T" /></button>
          <button className={`hc-tb${tool === 'sticky' ? ' on' : ''}`} aria-label="Sticky note (S)" aria-pressed={tool === 'sticky'} onClick={() => setTool('sticky')}>{I.sticky}<Tip label="Sticky note" k="S" /></button>
        </div>
        {optionBar}
      </div>

      {wheel && <StampWheel x={wheel.x} y={wheel.y} current={stamp}
        onPick={s => { setStamp(s); setWheel(null) }}
        onSticker={() => { setWheel(null); setToolState('sticker') }}
        onClose={() => setWheel(null)} />}

      {/* the chosen stamp follows the cursor, as in FigJam */}
      <div ref={ghostRef} className={`hc-ghost${tool === 'stamp' ? ' on' : ''}`} aria-hidden="true"><span><StampArt kind={stamp} /></span></div>

      {/* Undo / redo + zoom, bottom right */}
      <div className="hc-corner">
        <div className="hc-pill">
          <button aria-label="Undo" disabled={!canUndo} onClick={undo}>{I.undo}<Tip label="Undo" k="⌘Z" /></button>
          <button aria-label="Redo" disabled={!canRedo} onClick={redo}>{I.redo}<Tip label="Redo" k="⇧⌘Z" /></button>
        </div>
        <div className="hc-pill hc-zoom">
          <button aria-label="Zoom out" onClick={() => stepZoom(-1)}>{I.minus}<Tip label="Zoom out" k="⌘−" /></button>
          <button ref={zoomLabelRef} className="hc-zoom-val" aria-label="Zoom options" aria-expanded={zoomMenu} onClick={() => setZoomMenu(o => !o)}>100%</button>
          <button aria-label="Zoom in" onClick={() => stepZoom(1)}>{I.plus}<Tip label="Zoom in" k="⌘+" /></button>
          {zoomMenu && (
            <div className="hc-menu" role="menu">
              <button role="menuitem" onClick={() => { stepZoom(1); setZoomMenu(false) }}>Zoom in<kbd>⌘+</kbd></button>
              <button role="menuitem" onClick={() => { stepZoom(-1); setZoomMenu(false) }}>Zoom out<kbd>⌘−</kbd></button>
              <button role="menuitem" onClick={() => { zoomToFit(); setZoomMenu(false) }}>Zoom to fit<kbd>⇧1</kbd></button>
              <button role="menuitem" onClick={() => { zoomTo(0.5); setZoomMenu(false) }}>Zoom to 50%</button>
              <button role="menuitem" onClick={() => { zoomTo(1); setZoomMenu(false) }}>Zoom to 100%<kbd>⇧0</kbd></button>
              <button role="menuitem" onClick={() => { zoomTo(2); setZoomMenu(false) }}>Zoom to 200%</button>
            </div>
          )}
        </div>
      </div>

      {/* Ask about Dhairya, bottom centre */}
      <AskBox />

      <div className={`hc-toast${toast ? ' on' : ''}`} role="status">{toast}</div>
    </div>
  )
}
