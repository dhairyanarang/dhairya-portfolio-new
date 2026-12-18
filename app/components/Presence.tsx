'use client'

// "N here now" pill for the home board. In the prototype the count is set from
// the Prototype panel; on the live site it comes from a realtime presence
// service (Liveblocks, PartyKit). Cursors are intentionally not shown.

import { useState } from 'react'
import { useProto } from '@/app/lib/prototype'

export const PEOPLE = [
  { name: 'Curious Otter', color: '#F24822' },
  { name: 'Quiet Fox', color: '#0D99FF' },
  { name: 'Swift Heron', color: '#14AE5C' },
  { name: 'Bold Panda', color: '#E8A21B' },
  { name: 'Calm Lynx', color: '#E5398F' },
  { name: 'Brave Koala', color: '#00A3A3' },
  { name: 'Sunny Moth', color: '#6E56CF' },
  { name: 'Kind Owl', color: '#7A5C3E' },
]

export function PresenceBadge() {
  const { visitors, showCount } = useProto()
  const [open, setOpen] = useState(false)
  const total = visitors + 1
  if (!showCount || total < 2) return null
  const shown = PEOPLE.slice(0, Math.min(visitors, 3))
  return (
    <div className="pr-badge" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button className="pr-badge-btn" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <span className="pr-stack">
          {shown.map(p => <i key={p.name} style={{ background: p.color }}>{p.name.split(' ')[1][0]}</i>)}
          {visitors > 3 && <i className="more">+{visitors - 3}</i>}
        </span>
        <span className="pr-live"><em />{total} here now</span>
      </button>
      {open && (
        <div className="pr-list" role="list">
          <div role="listitem"><i style={{ background: '#111' }}>Y</i>You</div>
          {PEOPLE.slice(0, visitors).map(p => <div key={p.name} role="listitem"><i style={{ background: p.color }}>{p.name.split(' ')[1][0]}</i>{p.name}</div>)}
        </div>
      )}
    </div>
  )
}
