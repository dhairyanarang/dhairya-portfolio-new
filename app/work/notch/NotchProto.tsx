'use client'

import { useEffect, useRef, useState } from 'react'
import tpl from './main-dc-html'
import css from './main-dc-css'
import Logic from './main.logic'
import { mountDC } from './dc'
import { useProto } from '@/app/lib/prototype'

// The approved Notch prototype, running live. It is 1200×820 at design size and
// scales to fit its box. `crop` shows only the desktop (top 600px).
// `mac` puts the desktop inside a drawn MacBook (screen 1200×780) and moves the
// prototype controls into their own panel under the laptop.
// `rec` is the full-size desktop (1200×750) used to film the walkthrough video.
const MAC = { W: 1404, lid: { x: 80, w: 1244, h: 830 }, screen: { x: 102, y: 22 }, baseH: 26, gap: 56, controls: 214 }

export default function NotchProto({ crop = false, mac = false, rec = false, onReady }: { crop?: boolean; mac?: boolean; rec?: boolean; onReady?: (inst: any) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(1)
  const W = mac ? MAC.W : 1200
  useEffect(() => {
    if (!document.getElementById('dcn-css')) {
      const st = document.createElement('style'); st.id = 'dcn-css'; st.textContent = css; document.head.appendChild(st)
    }
    const m = mountDC(stage.current!, tpl, Logic as any)
    onReady?.(m.inst)
    const fit = () => setK(rec ? 1 : box.current!.clientWidth / W)
    fit()
    const ro = new ResizeObserver(fit); ro.observe(box.current!)
    return () => { ro.disconnect(); m.destroy() }
  }, [mac])

  if (mac) {
    const H = MAC.lid.h + MAC.baseH + MAC.gap + MAC.controls
    return (
      <div ref={box} className="np-macbox" style={{ position: 'relative', width: '100%', height: H * k }}>
        <div className="np-mac" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${k})`, transformOrigin: '0 0' }}>
          <div className="np-lid" style={{ left: MAC.lid.x, width: MAC.lid.w, height: MAC.lid.h }} />
          <div className="np-base" style={{ top: MAC.lid.h, height: MAC.baseH }}><i /></div>
          <div ref={stage} className="dcn dcn-mac" style={{ position: 'absolute', left: MAC.screen.x, top: MAC.screen.y, width: 1200 }} />
        </div>
      </div>
    )
  }
  const h = rec ? 750 : crop ? 600 : 820
  return (
    <div ref={box} className={`dcn-box${rec ? ' dcn-rec' : ''}`} style={{ position: 'relative', width: rec ? 1200 : '100%', height: h * k, overflow: 'hidden' }}>
      <div ref={stage} className="dcn" style={{ position: 'absolute', left: 0, top: 0, width: 1200, height: rec ? 750 : 820, transform: `scale(${k})`, transformOrigin: '0 0' }} />
    </div>
  )
}

// The "Try it" visual in the case study: in a MacBook by default, flat as before
// when Prototype → Notch prototype is set to Flat.
export function NotchTry() {
  const { notchFrame } = useProto()
  if (notchFrame === 'flat') return <div className="v-proto"><NotchProto /></div>
  return <div className="v-proto-mac"><NotchProto mac /></div>
}
