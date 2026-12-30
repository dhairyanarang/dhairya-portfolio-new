'use client'

import { useRouter } from 'next/navigation'
import { go } from '@/app/lib/go'
import { SoundButton } from './Atmosphere'
import { IS_LAB } from '@/app/lib/lab'

type Page = 'home' | 'work' | 'about' | 'contact'

// Top-centre navigation shared by the home board and the content pages.
// Pages can take over Home / Contact (the board flies its camera instead).
export default function SiteNav({ active, onHome, onContact }: { active: Page; onHome?: () => void; onContact?: () => void }) {
  const router = useRouter()
  const items: { id: Page; label: string; go: () => void }[] = [
    { id: 'home', label: IS_LAB ? 'Home' : 'Home Canvas',   // the lab's home is no longer the canvas
      go: onHome ?? (() => go(router, '/')) },
    { id: 'work', label: 'Work', go: () => go(router, '/work') },
    { id: 'about', label: 'About', go: () => go(router, '/about') },
    { id: 'contact', label: 'Contact', go: onContact ?? (() => go(router, '/contact')) },
  ]
  return (
    <>
    <nav className="sn-nav" aria-label="Main">
      {items.map(i => (
        <button key={i.id} className={active === i.id ? 'on' : undefined} aria-current={active === i.id ? 'page' : undefined} onClick={i.go}>{i.label}</button>
      ))}
      {/* always shown, so a visitor who turned sound off can turn it back on */}
      <SoundButton />
    </nav>
    </>
  )
}
