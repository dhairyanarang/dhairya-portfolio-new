'use client'

// A small bar that only exists on the lab copy. The full-scroll and canvas home
// versions are switched off for now (their code is kept); this links the trial pages.
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import './lab.css'

export default function LabBar() {
  const path = usePathname()
  const [open, setOpen] = useState(true)
  useEffect(() => { if (innerWidth < 640) setOpen(false) }, [])
  return (
    <div className={`lab-bar${open ? '' : ' shut'}`} role="region" aria-label="Lab controls">
      <button className="lab-tag" onClick={() => setOpen(o => !o)} aria-expanded={open}>Lab</button>
      {open && <>
        <Link className={`lab-link${path === '/' ? ' on' : ''}`} href="/">Scroll home</Link>
        <Link className={`lab-link${path === '/archive' ? ' on' : ''}`} href="/archive">Archive</Link>
      </>}
    </div>
  )
}
