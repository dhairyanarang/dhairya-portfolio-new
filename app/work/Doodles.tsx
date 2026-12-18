'use client'

// Line-art doodles for the bottom band of the Work page, one set per project.
// Every shape gets pathLength=1 so a set can draw itself in when its project
// comes into view. A light turbulence filter gives the strokes a hand-drawn wobble.

import type { ReactNode } from 'react'

const L = { pathLength: 1 } as const

// Each doodle is drawn in a 120×120 box.
const D: Record<string, ReactNode> = {
  // ── dMAT Prep ──
  pencil: <g>
    <path {...L} d="M18 98 L30 70 L84 16 Q90 11 96 17 L103 24 Q109 30 104 36 L50 90 Z" />
    <path {...L} d="M30 70 L50 90" /><path {...L} d="M76 24 L96 44" />
    <path {...L} d="M18 98 L24 84 L34 94 Z" className="ac" />
  </g>,
  stopwatch: <g>
    <circle {...L} cx="60" cy="66" r="38" />
    <path {...L} d="M52 20 H68 M60 20 V28" /><path {...L} d="M90 34 L97 27" />
    <path {...L} d="M60 66 L60 40" className="ac" /><path {...L} d="M60 66 L76 74" />
    <text x="60" y="94" className="hw">25:00</text>
  </g>,
  matrix: <g>
    <rect {...L} x="14" y="14" width="92" height="92" rx="4" />
    <path {...L} d="M37 14 V106 M60 14 V106 M83 14 V106 M14 37 H106 M14 60 H106 M14 83 H106" className="thin" />
    <rect {...L} x="64" y="41" width="15" height="15" className="ac" />
    <path {...L} d="M44 76 Q56 66 64 58" /><path {...L} d="M58 56 L65 57 L63 64" />
  </g>,
  latin: <g>
    <rect {...L} x="16" y="16" width="88" height="88" rx="4" />
    <path {...L} d="M38 16 V104 M60 16 V104 M82 16 V104 M16 38 H104 M16 60 H104 M16 82 H104" className="thin" />
    <text x="27" y="33" className="hw">A</text><text x="71" y="55" className="hw">C</text><text x="49" y="77" className="hw">E</text>
    <text x="93" y="99" className="hw">B</text>
    <rect {...L} x="62" y="62" width="18" height="18" rx="2" className="ac" /><text x="71" y="77" className="hw ac-t">?</text>
  </g>,
  sheet: <g>
    <path {...L} d="M26 12 H80 L96 28 V108 H26 Z" /><path {...L} d="M80 12 V28 H96" />
    {[36, 52, 68, 84].map((y, i) => <g key={y}>
      <circle {...L} cx="40" cy={y} r="5" className={i === 1 ? 'ac' : ''} /><circle {...L} cx="56" cy={y} r="5" />
      <circle {...L} cx="72" cy={y} r="5" className={i === 2 ? 'ac' : ''} /><circle {...L} cx="86" cy={y} r="5" className={i === 0 || i === 3 ? 'ac' : ''} />
    </g>)}
  </g>,
  mug: <g>
    <path {...L} d="M24 48 H80 V92 Q80 106 66 106 H38 Q24 106 24 92 Z" />
    <path {...L} d="M80 58 Q98 58 98 72 Q98 86 80 86" />
    <path {...L} d="M40 38 Q34 30 40 22 Q46 14 40 6" className="ac" /><path {...L} d="M58 38 Q52 30 58 22 Q64 14 58 6" />
  </g>,
  equation: <g>
    <text x="60" y="48" className="hw big">A + 8 = B</text>
    <text x="60" y="84" className="hw big">B ÷ 2 = 7</text>
    <path {...L} d="M18 96 Q60 106 102 94" className="ac" />
  </g>,

  // ── Notch ──
  macbook: <g>
    <path {...L} d="M16 22 Q16 16 22 16 H98 Q104 16 104 22 V84 H16 Z" />
    <path {...L} d="M48 16 V22 Q48 26 52 26 H68 Q72 26 72 22 V16" className="ac" />
    <path {...L} d="M6 84 H114 L108 94 H12 Z" />
    <path {...L} d="M50 84 Q60 88 70 84" className="thin" />
  </g>,
  clipboard: <g>
    <rect {...L} x="24" y="20" width="72" height="88" rx="8" />
    <path {...L} d="M44 20 V14 Q44 10 48 10 H72 Q76 10 76 14 V20 V26 H44 Z" />
    <path {...L} d="M38 48 H82 M38 64 H82 M38 80 H66" className="thin" />
    <path {...L} d="M70 86 L76 92 L88 78" className="ac" />
  </g>,
  headphones: <g>
    <path {...L} d="M20 74 V62 Q20 22 60 22 Q100 22 100 62 V74" />
    <rect {...L} x="14" y="66" width="18" height="34" rx="7" /><rect {...L} x="88" y="66" width="18" height="34" rx="7" />
    <path {...L} d="M50 54 V78 M58 48 V84 M66 58 V74 M74 52 V80" className="ac" />
  </g>,
  mic: <g>
    <rect {...L} x="44" y="12" width="32" height="54" rx="16" />
    <path {...L} d="M32 52 Q32 82 60 82 Q88 82 88 52" /><path {...L} d="M60 82 V102 M44 104 H76" />
    <path {...L} d="M54 28 H66 M54 38 H66" className="thin" />
    <path {...L} d="M98 32 Q106 42 98 52 M106 26 Q118 42 106 58" className="ac" />
  </g>,
  calendar: <g>
    <rect {...L} x="16" y="24" width="88" height="80" rx="10" />
    <path {...L} d="M16 46 H104" /><path {...L} d="M38 16 V32 M82 16 V32" />
    <text x="60" y="88" className="hw big">27</text>
    <circle {...L} cx="86" cy="64" r="5" className="ac" />
  </g>,
  hourglass: <g>
    <path {...L} d="M30 14 H90 M30 106 H90" />
    <path {...L} d="M38 14 Q38 46 60 60 Q82 46 82 14" /><path {...L} d="M38 106 Q38 74 60 60 Q82 74 82 106" />
    <path {...L} d="M48 100 Q60 86 72 100 Z" className="ac" /><path {...L} d="M60 62 V84" className="thin" />
  </g>,
  battery: <g>
    <rect {...L} x="12" y="38" width="86" height="44" rx="10" /><path {...L} d="M102 52 V68" />
    <path {...L} d="M60 44 L46 62 H60 L52 78 L72 56 H58 L64 44 Z" className="ac" />
  </g>,

  // ── Content Studio ──
  camera: <g>
    <rect {...L} x="14" y="30" width="66" height="44" rx="8" /><path {...L} d="M80 44 L104 32 V72 L80 60" />
    <circle {...L} cx="30" cy="46" r="5" className="ac" />
    <path {...L} d="M47 74 L30 112 M47 74 L64 112 M47 74 V112" className="thin" />
  </g>,
  clapper: <g>
    <rect {...L} x="16" y="46" width="88" height="58" rx="6" />
    <path {...L} d="M16 46 L22 24 L104 16 L104 38 Z" />
    <path {...L} d="M36 22 L30 44 M58 20 L52 42 M80 18 L74 40" className="thin" />
    <path {...L} d="M32 66 H72 M32 82 H56" className="ac" />
  </g>,
  phone: <g>
    <rect {...L} x="34" y="8" width="52" height="104" rx="12" />
    <path {...L} d="M52 16 H68" className="thin" />
    <path {...L} d="M52 46 V74 L76 60 Z" className="ac" />
    <path {...L} d="M44 96 H76" className="thin" /><circle {...L} cx="78" cy="82" r="3" />
  </g>,
  film: <g>
    <rect {...L} x="8" y="34" width="104" height="52" rx="4" />
    <path {...L} d="M8 46 H112 M8 74 H112" className="thin" />
    <path {...L} d="M38 46 V74 M70 46 V74" />
    {[16, 30, 46, 62, 78, 94, 106].map(x => <rect key={x} {...L} x={x - 3} y="38" width="5" height="4" className="thin" />)}
    <path {...L} d="M56 20 V100" className="ac" /><path {...L} d="M50 18 H62 L56 26 Z" className="ac" />
  </g>,
  waves: <g>
    <path {...L} d="M14 60 H24 L30 40 L38 82 L46 26 L54 94 L62 46 L70 72 L78 36 L86 84 L92 54 L96 60 H106" />
    <path {...L} d="M24 104 Q60 92 96 104" className="ac" />
  </g>,
  sparkle: <g>
    <path {...L} d="M54 14 Q58 46 90 50 Q58 54 54 86 Q50 54 18 50 Q50 46 54 14 Z" />
    <path {...L} d="M90 72 Q92 86 104 88 Q92 90 90 104 Q88 90 76 88 Q88 86 90 72 Z" className="ac" />
    <circle {...L} cx="26" cy="96" r="4" />
  </g>,
  bubble: <g>
    <path {...L} d="M16 30 Q16 16 30 16 H90 Q104 16 104 30 V64 Q104 78 90 78 H50 L30 96 V78 Q16 78 16 64 Z" />
    <path {...L} d="M34 38 H86 M34 56 H70" className="thin" />
    <path {...L} d="M78 52 L84 58 L94 46" className="ac" />
  </g>,

  // ── ERA Fit ──
  dumbbell: <g>
    <rect {...L} x="14" y="42" width="14" height="36" rx="4" /><rect {...L} x="28" y="34" width="12" height="52" rx="4" />
    <rect {...L} x="92" y="42" width="14" height="36" rx="4" /><rect {...L} x="80" y="34" width="12" height="52" rx="4" />
    <path {...L} d="M40 60 H80" /><path {...L} d="M52 56 V64 M60 56 V64 M68 56 V64" className="ac" />
  </g>,
  kettlebell: <g>
    <path {...L} d="M40 50 Q32 18 60 16 Q88 18 80 50" />
    <path {...L} d="M30 74 Q30 48 60 48 Q90 48 90 74 Q90 104 60 104 Q30 104 30 74 Z" />
    <text x="60" y="84" className="hw">24</text>
    <path {...L} d="M42 98 H78" className="ac" />
  </g>,
  watch: <g>
    <path {...L} d="M42 24 L46 6 H74 L78 24 M42 96 L46 114 H74 L78 96" className="thin" />
    <rect {...L} x="32" y="24" width="56" height="72" rx="16" />
    <path {...L} d="M60 74 Q44 62 44 52 Q44 44 52 44 Q57 44 60 50 Q63 44 68 44 Q76 44 76 52 Q76 62 60 74 Z" className="ac" />
  </g>,
  bottle: <g>
    <path {...L} d="M48 10 H72 V22 H48 Z" />
    <path {...L} d="M44 22 H76 Q84 30 84 44 V104 Q84 112 76 112 H44 Q36 112 36 104 V44 Q36 30 44 22 Z" />
    <path {...L} d="M36 64 Q48 58 60 64 Q72 70 84 64" className="ac" /><path {...L} d="M48 84 H72" className="thin" />
  </g>,
  shoe: <g>
    <path {...L} d="M10 82 Q12 54 26 46 L44 38 Q50 52 64 54 L96 64 Q110 68 110 80 V88 H10 Z" />
    <path {...L} d="M10 88 H110" /><path {...L} d="M46 50 L52 44 M54 54 L60 47 M62 56 L68 50" className="ac" />
  </g>,
  trophy: <g>
    <path {...L} d="M36 14 H84 V44 Q84 70 60 72 Q36 70 36 44 Z" />
    <path {...L} d="M36 24 Q16 24 18 40 Q20 54 38 54 M84 24 Q104 24 102 40 Q100 54 82 54" />
    <path {...L} d="M60 72 V90 M42 106 H78 L74 90 H46 Z" />
    <path {...L} d="M52 38 L58 44 L70 30" className="ac" />
  </g>,
  flame: <g>
    <path {...L} d="M60 108 Q28 104 30 74 Q32 52 52 36 Q48 54 62 58 Q58 30 76 14 Q74 40 88 56 Q100 72 92 90 Q84 108 60 108 Z" />
    <path {...L} d="M60 100 Q46 96 48 82 Q50 72 60 66 Q62 78 70 82 Q74 94 60 100 Z" className="ac" />
  </g>,
}

// Where each doodle sits in the band: left %, bottom px, size px, tilt deg.
type Spot = [string, number, number, number, number]
const SLOTS: [number, number, number, number][] = [[1.5, 30, 112, -7], [11, 112, 84, 6], [19.5, 14, 92, -4], [36, 128, 76, 5], [74.5, 104, 86, -5], [83, 16, 102, 4], [91.5, 92, 90, -3]]
const set = (names: string[]): Spot[] => names.map((n, i) => [n, ...SLOTS[i]] as Spot)
export const SETS: Record<string, Spot[]> = {
  dmat: set(['pencil', 'matrix', 'stopwatch', 'equation', 'latin', 'sheet', 'mug']),
  notch: set(['macbook', 'clipboard', 'mic', 'battery', 'headphones', 'calendar', 'hourglass']),
  studio: set(['camera', 'clapper', 'film', 'sparkle', 'phone', 'waves', 'bubble']),
  era: set(['dumbbell', 'kettlebell', 'shoe', 'flame', 'watch', 'bottle', 'trophy']),
}

export function Doodle({ name, className, style }: { name: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={`dd${className ? ' ' + className : ''}`} viewBox="0 0 120 120" style={style} aria-hidden="true">
      <g filter="url(#dd-wobble)">{D[name]}</g>
    </svg>
  )
}

export function DoodleDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter id="dd-wobble"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="2.6" /></filter>
    </svg>
  )
}

// One band per project, stacked; the active one draws itself in.
export default function DoodleBand({ active }: { active: string | null }) {
  return (
    <div className="dd-band" aria-hidden="true">
      <DoodleDefs />
      {Object.entries(SETS).map(([k, spots]) => (
        <div key={k} className={`dd-set${active === k ? ' on' : ''}`}>
          {spots.map(([n, left, bottom, size, rot], i) => (
            <Doodle key={n} name={n} style={{ left: `${left}%`, bottom, width: size, height: size, rotate: `${rot}deg`, ['--i' as string]: i }} />
          ))}
        </div>
      ))}
    </div>
  )
}
