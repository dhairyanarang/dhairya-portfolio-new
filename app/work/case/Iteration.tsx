'use client'

// How a project changed between versions: a short timeline, optional lessons
// (what I saw, what I changed), and a drag-to-compare of real before/after screens.

import { useRef, useState, type PointerEvent as RPE } from 'react'
import type { Case } from './types'
import { useSeen } from './kit'

type It = NonNullable<Case['iteration']>

function Compare({ c }: { c: NonNullable<It['compare']>[number] }) {
  const [x, setX] = useState(50)
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef(false)
  const at = (e: RPE) => {
    const r = box.current!.getBoundingClientRect()
    setX(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)))
  }
  return (
    <div className={`ci-cmp${c.dark ? ' dark' : ''}`} ref={box}
      onPointerDown={e => { drag.current = true; (e.target as Element).setPointerCapture?.(e.pointerId); at(e) }}
      onPointerMove={e => { if (drag.current) at(e) }}
      onPointerUp={() => { drag.current = false }} onPointerCancel={() => { drag.current = false }}>
      <img src={c.after} alt={c.afterLabel} draggable={false} />
      <img src={c.before} alt={c.beforeLabel} draggable={false} className="ci-before" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }} />
      <span className="ci-tag l" style={{ opacity: x > 12 ? 1 : 0 }}>{c.beforeLabel}</span>
      <span className="ci-tag r" style={{ opacity: x < 88 ? 1 : 0 }}>{c.afterLabel}</span>
      <div className="ci-bar" style={{ left: `${x}%` }} aria-hidden="true"><i><svg viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5" /></svg></i></div>
      <input type="range" min={0} max={100} value={Math.round(x)} onChange={e => setX(+e.target.value)} aria-label={`Compare ${c.beforeLabel} with ${c.afterLabel}`} />
    </div>
  )
}

export default function Iteration({ it }: { it: It }) {
  const [ref, seen] = useSeen<HTMLElement>(0.1)
  const [tab, setTab] = useState(0)
  const cmp = it.compare ?? []
  return (
    <section ref={ref} className={`ci${it.subtle ? ' subtle' : ''}${seen ? ' seen' : ''}`} id="iteration">
      <div className="ci-head">
        <span className="cc-k"><i>↻</i>{it.kicker ?? 'Iteration'}</span>
        <h2>{it.title}</h2>
        <p>{it.text}</p>
      </div>

      <ol className="ci-steps" style={{ ['--n' as string]: it.steps.length }}>
        {it.steps.map((s, i) => (
          <li key={s.title} className={s.mark ? 'mark' : undefined} style={{ ['--i' as string]: i }}>
            <span className="ci-dot" aria-hidden="true" />
            <span className="ci-when">{s.when}</span>
            <b>{s.title}</b>
            {s.text && <p>{s.text}</p>}
          </li>
        ))}
      </ol>

      {it.lessons && (
        <div className="ci-lessons">
          {it.lessons.map((l, i) => (
            <div key={l.t} className="ci-lesson" style={{ ['--i' as string]: i }}>
              <b>{l.t}</b>
              <div className="ci-ba"><span>Before</span><p>{l.before}</p></div>
              <div className="ci-ba after"><span>After</span><p>{l.after}</p></div>
            </div>
          ))}
        </div>
      )}

      {cmp.length > 0 && (
        <div className="ci-vis">
          {cmp.length > 1 && (
            <div className="ci-tabs" role="tablist">
              {cmp.map((c, i) => <button key={c.name} role="tab" aria-selected={i === tab} className={i === tab ? 'on' : ''} onClick={() => setTab(i)}>{c.name}</button>)}
            </div>
          )}
          <Compare key={tab} c={cmp[tab]} />
          <p className="ci-hint">Drag to compare{cmp[tab].note ? ` · ${cmp[tab].note}` : ''}</p>
        </div>
      )}
    </section>
  )
}
