'use client'

// Right-edge tab with the four ways to reach me. It bites into the grey board
// the same way the nav (top), tools (left) and chat (bottom) tabs do.
const LINKS = [
  { id: 'ig', label: 'Instagram', href: 'https://www.instagram.com/dhairya.svg', icon: '/social/instagram.svg' },
  { id: 'in', label: 'LinkedIn', href: 'https://www.linkedin.com/in/dhairya-narang/', icon: '/social/linkedin.svg' },
  { id: 'be', label: 'Behance', href: 'https://www.behance.net/dhairyanarang36', icon: '/social/behance.svg' },
  { id: 'mail', label: 'Email', href: 'mailto:dhairyanarang077@gmail.com', icon: '/social/gmail.png' },
]

export default function SocialRail() {
  return (
    <aside className="sr-rail" aria-label="Find me elsewhere">
      {LINKS.map(l => (
        <a key={l.id} href={l.href} target={l.href.startsWith('mailto') ? undefined : '_blank'} rel="noreferrer" aria-label={l.label}>
          <img src={l.icon} alt="" width={40} height={40} draggable={false} />
          <span className="sr-tip" aria-hidden="true">{l.label}</span>
        </a>
      ))}
    </aside>
  )
}
