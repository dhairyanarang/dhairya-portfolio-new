'use client'

// Socials as mechanical keycaps, sitting on the board under the hero.
// Press goes down fast and springs back up, with a small synthesized click
// (no audio files). Links open on release, like a real key.

import { useRef, useState, type CSSProperties, type ReactNode } from 'react'

type Key = { dx?: number; id: string; label: string; href?: string; note: string; side: 'up' | 'down'; cap: string; top: string; glyph: ReactNode; ink?: string; flat?: boolean }

const KEYS: Key[] = [
  // mail: the current Gmail mark on a light key (Figma pass, Dec 2026)
  { id: 'mail', label: 'Email Dhairya', href: 'mailto:dhairyanarang077@gmail.com', side: 'down', cap: '#C3C5CC', top: 'linear-gradient(160deg, #FFFFFF 8%, #E9EAEE 92%)',
    note: 'say hi, pitch a project\ndhairyanarang077@gmail.com', dx: -58, flat: true,
    glyph: <svg viewBox="52 42 88 66" style={{ width: 40, height: 30 }}>
      <path fill="#4285F4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6" />
      <path fill="#34A853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15" />
      <path fill="#FBBC04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2" />
      <path fill="#EA4335" d="M72 74V48l24 18 24-18v26L96 92" />
      <path fill="#C5221F" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2" />
    </svg> },
  { id: 'ig', label: 'Instagram', href: 'https://www.instagram.com/dhairya.svg', side: 'up',
    cap: 'linear-gradient(rgba(0,0,0,.28), rgba(0,0,0,.28)), linear-gradient(44.67deg, #F6B53B 0%, #EE5A3A 30%, #D62D79 62%, #7F3BE0 100%)',
    top: 'linear-gradient(44.24deg, #F6B53B 0%, #EE5A3A 30%, #D62D79 62%, #7F3BE0 100%)',
    note: 'building in public, one reel at a time',
    glyph: <svg viewBox="0 0 46 46"><path fill="#fff" d="M23.0019 3C17.5702 3 16.8885 3.02375 14.7551 3.12083C12.6259 3.21833 11.1726 3.55542 9.90091 4.05C8.58547 4.56083 7.46963 5.24417 6.35795 6.35625C5.24544 7.46792 4.5621 8.58375 4.04959 9.89875C3.55376 11.1708 3.21625 12.6246 3.12042 14.7529C3.025 16.8862 3 17.5683 3 23C3 28.4317 3.02417 29.1112 3.12083 31.2446C3.21875 33.3738 3.55584 34.8271 4.05001 36.0987C4.56127 37.4142 5.24461 38.53 6.3567 39.6417C7.46796 40.7542 8.58381 41.4392 9.89841 41.95C11.1709 42.4446 12.6247 42.7817 14.7535 42.8792C16.8868 42.9762 17.5681 43 22.9994 43C28.4315 43 29.1111 42.9762 31.2445 42.8792C33.3737 42.7817 34.8287 42.4446 36.1012 41.95C37.4162 41.4392 38.5304 40.7542 39.6416 39.6417C40.7541 38.53 41.4375 37.4142 41.95 36.0992C42.4417 34.8271 42.7792 33.3733 42.8792 31.245C42.975 29.1117 43 28.4317 43 23C43 17.5683 42.975 16.8867 42.8792 14.7533C42.7792 12.6242 42.4417 11.1708 41.95 9.89917C41.4375 8.58375 40.7541 7.46792 39.6416 6.35625C38.5291 5.24375 37.4166 4.56042 36.0999 4.05C34.8249 3.55542 33.3707 3.21833 31.2415 3.12083C29.1082 3.02375 28.429 3 22.9956 3H23.0019ZM21.2077 6.60417C21.7402 6.60333 22.3344 6.60417 23.0019 6.60417C28.3419 6.60417 28.9749 6.62333 31.0836 6.71917C33.0336 6.80833 34.092 7.13417 34.797 7.40792C35.7303 7.77042 36.3958 8.20375 37.0954 8.90375C37.7954 9.60375 38.2287 10.2704 38.592 11.2037C38.8658 11.9079 39.192 12.9662 39.2808 14.9162C39.3766 17.0246 39.3975 17.6579 39.3975 22.9954C39.3975 28.3329 39.3766 28.9662 39.2808 31.0746C39.1916 33.0246 38.8658 34.0829 38.592 34.7871C38.2295 35.7204 37.7954 36.385 37.0954 37.0846C36.3953 37.7846 35.7308 38.2179 34.797 38.5804C34.0928 38.8554 33.0336 39.1804 31.0836 39.2696C28.9753 39.3654 28.3419 39.3862 23.0019 39.3862C17.6614 39.3862 17.0285 39.3654 14.9201 39.2696C12.9701 39.1796 11.9118 38.8537 11.2063 38.58C10.273 38.2175 9.60632 37.7842 8.90631 37.0842C8.2063 36.3842 7.77297 35.7192 7.40963 34.7854C7.13588 34.0813 6.80962 33.0229 6.72087 31.0729C6.62504 28.9646 6.60587 28.3312 6.60587 22.9904C6.60587 17.6496 6.62504 17.0196 6.72087 14.9113C6.81004 12.9613 7.13588 11.9029 7.40963 11.1979C7.77213 10.2646 8.2063 9.59792 8.90631 8.89792C9.60632 8.19792 10.273 7.76458 11.2063 7.40125C11.9113 7.12625 12.9701 6.80125 14.9201 6.71167C16.7651 6.62833 17.4802 6.60333 21.2077 6.59917V6.60417ZM33.6778 9.925C32.3528 9.925 31.2778 10.9987 31.2778 12.3242C31.2778 13.6492 32.3528 14.7242 33.6778 14.7242C35.0028 14.7242 36.0778 13.6492 36.0778 12.3242C36.0778 10.9992 35.0028 9.92417 33.6778 9.92417V9.925ZM23.0019 12.7292C17.3297 12.7292 12.7309 17.3279 12.7309 23C12.7309 28.6721 17.3297 33.2687 23.0019 33.2687C28.674 33.2687 33.2711 28.6721 33.2711 23C33.2711 17.3279 28.674 12.7292 23.0019 12.7292ZM23.0019 16.3333C26.6836 16.3333 29.6686 19.3179 29.6686 23C29.6686 26.6817 26.6836 29.6667 23.0019 29.6667C19.3198 29.6667 16.3351 26.6817 16.3351 23C16.3351 19.3179 19.3198 16.3333 23.0019 16.3333Z" /></svg> },
  { id: 'in', label: 'LinkedIn', href: 'https://www.linkedin.com/in/dhairya-narang/', side: 'down', cap: '#1D4FA8', top: 'linear-gradient(160deg, #3A76DA, #2A61C6)',
    note: 'work updates and the long posts live here',
    glyph: <svg viewBox="0 0 32 40" style={{ width: 32, height: 40 }}><path fill="#fff" d="M0.529352 14.6336H7.1707V35.9986H0.529352V14.6336ZM3.84514 4C5.96395 4 7.68609 5.72516 7.68609 7.84767C7.68609 9.97018 5.96395 11.6995 3.84654 11.6995C2.82729 11.6973 1.85041 11.2908 1.12956 10.569C0.408715 9.84714 0.00258264 8.86869 0 7.84767C-3.00349e-07 7.34203 0.0994871 6.84136 0.292775 6.37426C0.486063 5.90717 0.76936 5.48282 1.12647 5.12547C1.48358 4.76813 1.9075 4.4848 2.37398 4.29168C2.84047 4.09857 3.34039 3.99945 3.84514 4ZM11.3175 14.6336H17.6754V17.5536H17.7633C18.6489 15.8746 20.811 14.1033 24.0485 14.1033C30.7611 14.1033 32 18.5288 32 24.2807V36H25.3754V25.6071C25.3754 23.1306 25.3307 19.9405 21.9311 19.9405C18.4813 19.9405 17.9505 22.6409 17.9505 25.4252V35.9944H11.3273V14.6294L11.3175 14.6336Z" /></svg> },
  { id: 'be', label: 'Behance', href: 'https://www.behance.net/dhairyanarang36', side: 'up', cap: '#171717', top: 'linear-gradient(160deg, #3A3A3A, #262626)',
    note: 'more visuals over here',
    glyph: <span className="kc-text be">Bē</span> },
  { id: 'cv', label: 'Download resume', side: 'down', cap: '#4608C1', top: 'linear-gradient(160deg, #8549FB 8%, #5915DF 92%)',
    note: 'grab my resume', dx: 16,
    glyph: <svg viewBox="0 0 46 46"><path d="M23 8.625V34.5M12.9375 24.9167L23 34.9792L33.0625 24.9167" fill="none" stroke="#fff" strokeWidth="4.025" strokeLinecap="round" strokeLinejoin="round" /></svg> },
]

// a soft, short "thock": a filtered noise tick plus a low body
let ac: AudioContext | null = null
function click(down: boolean) {
  try {
    ac ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    const t = ac.currentTime
    const len = Math.floor(ac.sampleRate * 0.03)
    const buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
    const n = ac.createBufferSource(); n.buffer = buf
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = down ? 2400 : 3400; f.Q.value = 0.9
    const g = ac.createGain(); g.gain.value = down ? 0.22 : 0.1
    n.connect(f).connect(g).connect(ac.destination); n.start(t)
    if (down) {
      const o = ac.createOscillator(), og = ac.createGain()
      o.type = 'sine'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.05)
      og.gain.setValueAtTime(0.16, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.07)
      o.connect(og).connect(ac.destination); o.start(t); o.stop(t + 0.08)
    }
  } catch { /* no audio */ }
}

export default function Keycaps({ onToast }: { onToast?: (msg: string) => void }) {
  const [down, setDown] = useState<string | null>(null)
  const pressed = useRef<string | null>(null)

  const press = (k: Key) => { pressed.current = k.id; setDown(k.id); click(true) }
  const release = (k: Key, fire: boolean) => {
    if (pressed.current !== k.id) return
    pressed.current = null; setDown(null); click(false)
    if (!fire) return
    setTimeout(() => {
      if (k.id === 'mail') { navigator.clipboard?.writeText('dhairyanarang077@gmail.com').then(() => onToast?.('Email copied: dhairyanarang077@gmail.com'), () => {}) }
      if (k.href && !k.href.startsWith('mailto')) {
        const w = window.open(k.href, '_blank')
        if (w) w.opener = null
        if (!w) onToast?.(`${k.label} opens here: ${k.href.replace('https://www.', '')}`) // previews may block new tabs
      } else if (k.href) window.location.href = k.href
      else onToast?.('Resume PDF goes here. Add the file and this key downloads it.')
    }, 140)
  }

  return (
    <div className="kc-row" role="group" aria-label="Contact and socials">
      {/* the resume key shows once it has a file: give the cv entry an href (e.g. '/Dhairya-Narang-Resume.pdf') */}
      {KEYS.filter(k => k.href).map((k, i) => (
        <div key={k.id} className={`kc-slot ${k.side}`} style={{ '--i': i, '--dx': `${k.dx ?? 0}px` } as CSSProperties}>
          <p className="kc-note">{k.note}</p>
          <svg className="kc-arrow" viewBox="0 0 40 40" aria-hidden="true">
            {k.side === 'up'
              ? <path d="M18 4c-3 9 4 14 1 25M13 23l6 8 6-7" />
              : <path d="M22 36c3-9-4-14-1-25M27 17l-6-8-6 7" />}
          </svg>
          <button
            className={`kc${down === k.id ? ' is-down' : ''}${k.flat ? ' is-light' : ''}`}
            aria-label={k.label}
            style={{ '--cap': k.cap, '--top': k.top, '--ink': k.ink ?? '#fff' } as CSSProperties}
            onPointerDown={e => { if (e.button) return; e.stopPropagation(); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); press(k) }}
            onPointerUp={e => { e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); release(k, e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) }}
            onPointerCancel={() => release(k, false)}
            onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); press(k) } }}
            onKeyUp={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); release(k, true) } }}
            onClick={e => e.stopPropagation()}
          >
            <span className="kc-well" />
            <span className="kc-cap"><span className="kc-top"><span className="kc-glyph">{k.glyph}</span></span></span>
          </button>
        </div>
      ))}
    </div>
  )
}
