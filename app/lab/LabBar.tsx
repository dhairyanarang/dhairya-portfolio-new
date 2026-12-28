'use client'

// A small switcher that only exists on the lab copy: pick which home page to try.
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useLab, setLab, type HomeMode } from '@/app/lib/lab'
import './lab.css'

const MODES: [HomeMode, string][] = [['board', 'Board scroll'], ['scroll', 'Full scroll'], ['canvas', 'Canvas (live)']]

export default function LabBar() {
  const { home } = useLab()
  const path = usePathname()
  const [open, setOpen] = useState(true)
  useEffect(() => { if (innerWidth < 640) setOpen(false) }, [])
  return (
    <div className={`lab-bar${open ? '' : ' shut'}`} role="region" aria-label="Lab controls">
      <button className="lab-tag" onClick={() => setOpen(o => !o)} aria-expanded={open}>Lab</button>
      {open && <>
        <span className="lab-k">Home</span>
        <div className="lab-seg">
          {MODES.map(([m, t]) => (
            <button key={m} aria-pressed={home === m} className={home === m ? 'on' : ''} onClick={() => { setLab({ home: m }); if (path !== '/') location.href = '/' }}>{t}</button>
          ))}
        </div>
        <Link className={`lab-link${path === '/archive' ? ' on' : ''}`} href="/archive">Archive</Link>
      </>}
    </div>
  )
}
