'use client'

// The scroll home. It opens on a reel that fills the whole board.
// As you scroll, the view pulls back like a camera (after shahstudios.xyz): the reel,
// the name and the role are one picture that scales down as a whole, until the reel
// sits in the gap in "Dhairya ___ Narang". On the way, "Product" and "designer" close
// in from either side of the reel, the role drifts a little right, and the type comes
// out of a heavy blur that only clears as the picture lands. Then: who I am, what I hold to, selected
// work and a way to start a project.
//
// It sits in the board frame (content scrolls inside it, like Work).
//
// Smoothness: everything moves by transform only (one scale and translate for the
// whole picture, a translate for each moving word). Scroll is eased toward, so the
// picture glides into place after you stop, like Shah Studios' smooth scroll. The
// Unmute button sits outside the scaled picture, so its text is always drawn sharp.

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useRouter } from 'next/navigation'
import SiteNav from '@/app/components/SiteNav'
import SiteFooter from '@/app/components/SiteFooter'
import SocialRail from '@/app/components/SocialRail'
import AskBox from '@/app/components/AskBox'
import { go } from '@/app/lib/go'
import { PROJECTS } from '@/app/work/projects'
import { BELIEFS } from '@/app/about/AboutV2'
import WorkPreview from '@/app/work/WorkPreview'
import './scroll-home.css'

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function Arrow() {
  return <svg className="sh-arw" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
}

function Clock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
    const tick = () => setT(f.format(new Date()))
    tick(); const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return <span suppressHydrationWarning>{t ? `${t.replace(',', '')} IST` : ''}</span>
}

function Name() {
  return (
    <div className="sh-name">
      <div className="sh-row r1">
        <span className="sh-w">Dhairya</span>
        <span className="sh-slot" data-slot="" />
        <span className="sh-w">Narang</span>
      </div>
      <div className="sh-row sub r2"><span className="sh-w w-a">Product</span><span className="sh-w w-b">designer</span></div>
    </div>
  )
}

// "About": like a page of Shah Studios' Info. A small label, the line, a rule, then four
// equal columns: the photo (square, upright, with the reel's small corners), two short
// paragraphs and the link.
const P1 = 'I’m Dhairya, a product designer in Delhi. I taught myself design after a marketing degree, then shipped 8+ products for clients across fitness, HR, SaaS and law. Today I design AI workflows at AlphaLaw.'
const P2 = 'Outside work I build my own tools with Claude Code, from the first sketch to the version people use every day.'

function About({ onOpen }: { onOpen: (e: MouseEvent, href: string) => void }) {
  return (
    <section className="sh-sec sh-about">
      <div className="ab-top sh-rv"><span className="ab-label">About</span><h2 className="sh-big">I turn napkin sketches into products people love using.</h2></div>
      <div className="ab-cols sh-rv">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <figure><img src="/about/portrait.webp" alt="Dhairya Narang" loading="lazy" /><figcaption><span>Dhairya Narang</span><span>Delhi, IN</span></figcaption></figure>
        <p>{P1}</p>
        <p>{P2}</p>
        <div className="ab-end"><a className="sh-link" href="/about" onClick={e => onOpen(e, '/about')}>More about me <Arrow /></a></div>
      </div>
    </section>
  )
}

// The home shows two projects; the rest are on the Work page.
const HOME_WORK = ['dmat-prep', 'era-fit']

function WorkRow({ p, i, onOpen }: { p: (typeof PROJECTS)[number]; i: number; onOpen: (e: MouseEvent, href: string) => void }) {
  const href = `/work/${p.slug}`
  return (
    <a className="sh-proj sh-rv" href={href} onClick={e => onOpen(e, href)} style={{ ['--d' as string]: `${i * 60}ms` }} aria-label={`${p.name}: view case study`}>
      {/* the same picture the Work page uses, with the same "View case study" pill on hover */}
      <div className="sh-media">
        <WorkPreview slug={p.slug} first={i === 0} />
        <span className="wk-open" aria-hidden="true">View case study <i>→</i></span>
      </div>
      <div className="sh-pinfo">
        <span className="sh-meta">{p.kind} · {p.platform} · {p.year}</span>
        <h3>{p.name}</h3>
        <p>{p.oneLiner}</p>
      </div>
    </a>
  )
}

// A section heading in the same style as the About page: a large title, a short line, a rule.
function Head({ title, line }: { title: string; line: string }) {
  return (
    <div className="sh-head sh-rv">
      <h2>{title}</h2>
      <p>{line}</p>
    </div>
  )
}

export default function ScrollHome() {
  const router = useRouter()
  const root = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLElement>(null)
  const comp = useRef<HTMLDivElement>(null)
  const film = useRef<HTMLDivElement>(null)
  const unmute = useRef<HTMLButtonElement>(null)
  const reel = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  const open = (e: MouseEvent, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault(); go(router, href)
  }

  // the pull-back: measure the picture at rest, then each frame scale it between
  // "the reel covers the board" and "the reel sits in the slot"
  useEffect(() => {
    const sec = hero.current!, el = root.current!, c = comp.current!, f = film.current!, u = unmute.current!
    const stage = sec.querySelector<HTMLElement>('.sh-stage')!
    const name = el.querySelector<HTMLElement>('.sh-name')!
    const slot = name.querySelector<HTMLElement>('[data-slot]')!
    const r1 = name.querySelector<HTMLElement>('.r1')!
    const wa = name.querySelector<HTMLElement>('.w-a')!, wb = name.querySelector<HTMLElement>('.w-b')!
    const words = [...name.querySelectorAll<HTMLElement>('.sh-w')]
    const meta = el.querySelector<HTMLElement>('.sh-meta-row')!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, last = 0, cur = -1, lastBlur = -1, moving = false
    let g = { W: 0, H: 0, fx: 0, fy: 0, fw: 0, fh: 0, s0: 1, px: 0, py: 0, oa: 0, ob: 0, d2: 0 }
    const target = (r = sec.getBoundingClientRect()) => clamp(-r.top / Math.max(1, r.height - innerHeight))
    const measure = () => {
      // measure everything at rest, untransformed
      c.style.transform = wa.style.transform = wb.style.transform = 'none'
      name.style.fontSize = ''
      // the name always fits the board, clear of the social rail
      const base = parseFloat(getComputedStyle(name).fontSize)
      const room = stage.clientWidth - (stage.clientWidth < 700 ? 32 : 150)
      const wide = Math.max(...[...name.querySelectorAll<HTMLElement>('.sh-row')].map(r => {
        const kids = [...r.children] as HTMLElement[], cs = getComputedStyle(r), gap = parseFloat(cs.columnGap) || 0
        if (cs.flexDirection === 'column') return Math.max(...kids.map(k => k.offsetWidth))
        return kids.reduce((w, k) => w + k.offsetWidth, 0) + gap * (kids.length - 1)
      }))
      if (wide > room) name.style.fontSize = (base * room / wide).toFixed(2) + 'px'
      // like Shah Studios, the picture rests high on the board: the reel's top edge about a
      // sixth of the way down, so on the way the reel shrinks mostly from the bottom and sides
      // (on a phone, where the name stacks, it stays centred)
      const row = getComputedStyle(r1).flexDirection !== 'column'
      c.classList.toggle('sh-top', row); name.style.marginTop = ''
      if (row) name.style.marginTop = (c.clientHeight * 0.17 - (slot.getBoundingClientRect().top - name.getBoundingClientRect().top)).toFixed(1) + 'px'
      const cr = c.getBoundingClientRect(), sr = slot.getBoundingClientRect()
      const ar = wa.getBoundingClientRect(), br = wb.getBoundingClientRect()
      const W = cr.width, H = cr.height, fx = sr.left - cr.left, fy = sr.top - cr.top, fw = sr.width, fh = sr.height
      // at the start the reel covers the whole board
      const s0 = Math.max(W / fw, H / fh) * 1.001
      // one fixed point the picture shrinks toward, so the reel goes from the board's
      // centre to the slot in a single smooth pull-back
      const cx = fx + fw / 2, cy = fy + fh / 2
      const fs = parseFloat(getComputedStyle(name).fontSize)
      g = { W, H, fx, fy, fw, fh, s0, px: (W / 2 - s0 * cx) / (1 - s0), py: (H / 2 - s0 * cy) / (1 - s0),
        // "Product" starts against the reel's left edge, "designer" against its right
        oa: fx - (ar.right - cr.left), ob: fx + fw - (br.left - cr.left),
        // the role settles a little to the right, as on Shah Studios (the name row moves with the reel)
        d2: row ? -fs * 0.28 : 0 }
      f.style.width = fw + 'px'; f.style.height = fh + 'px'; f.style.left = fx + 'px'; f.style.top = fy + 'px'
      // the small details sit just under the name, like a film slate
      const nb = name.getBoundingClientRect()
      meta.style.top = (nb.bottom - cr.top + (W < 700 ? 22 : 34)) + 'px'
      // the page below starts right under the slate, not under the board's empty lower part,
      // so the space to "About" is the same section gap as everywhere else on the page
      el.style.setProperty('--hero-tail', Math.max(0, H - (meta.offsetTop + meta.offsetHeight)).toFixed(0) + 'px')
      cur = target(); lastBlur = -1
      draw(cur)
      el.classList.add('sh-ready')
    }
    const draw = (q: number) => {
      const k = easeInOut(clamp(q / 0.7))                // the pull-back, over the first 70%
      const S = g.s0 + (1 - g.s0) * k
      c.style.transform = `translate3d(${(g.px * (1 - S)).toFixed(2)}px,${(g.py * (1 - S)).toFixed(2)}px,0) scale(${S.toFixed(5)})`
      // "Product" and "designer" start against the reel's edges and close in at the same pace
      // as the pull-back (Shah Studios: the gap is always the same share of the way)
      const m = k
      // the last stretch: the role drifts right into place
      const n = easeOut(clamp((k - 0.45) / 0.55))
      const d2 = g.d2 * (1 - n)
      wa.style.transform = `translate3d(${(g.oa * (1 - m) + d2).toFixed(2)}px,0,0)`
      wb.style.transform = `translate3d(${(g.ob * (1 - m) + d2).toFixed(2)}px,0,0)`
      // the type arrives as soft grey shapes and sharpens all the way in, only reaching
      // full focus as the picture lands (measured from Shah Studios: heavy while the picture
      // is still twice its final size, a few pixels just before it settles). In the
      // picture's own pixels, in 1px steps; each word blurs on its own layer, so a moving
      // word never forces a re-blur.
      // (capped at about 36 screen pixels, as heavy as it ever looks there, which keeps it light to draw)
      const blur = Math.round(Math.min(26 * Math.pow(Math.max(0, S - 1), 0.75), 36 / S))
      if (blur !== lastBlur) { name.style.setProperty('--blur', blur ? `blur(${blur}px)` : 'none'); lastBlur = blur }
      meta.style.opacity = clamp((q - 0.5) / 0.2).toFixed(3)
      // while the reel is the cinema screen, the ask bar and the rail step aside
      el.classList.toggle('sh-cine', k < 0.55)
      // Unmute rides the reel's lower left corner (kept inside the board), drawn at its own size
      const X = g.px * (1 - S) + S * g.fx, B = g.py * (1 - S) + S * (g.fy + g.fh)
      const bs = clamp(S * g.fw / 1000, 0.5, 1)
      u.style.transform = `translate3d(${(Math.max(X, 0) + 14 * bs).toFixed(1)}px,${(Math.min(B, g.H) - 14 * bs).toFixed(1)}px,0) scale(${bs.toFixed(3)})`
    }
    const frame = (t: number) => {
      raf = 0
      // read before any write, so the browser never has to lay out mid-frame
      const r = sec.getBoundingClientRect(), p = target(r), dt = last ? Math.min(64, t - last) : 16; last = t
      // ease toward where the page is, so the picture glides into place
      cur = still ? p : cur + (p - cur) * (1 - Math.exp(-dt / 150))
      if (Math.abs(p - cur) < 0.0004) cur = p
      draw(cur)
      const busy = cur !== p
      // keep the picture on its own layers while it moves; let go when it rests, so the
      // browser redraws the type sharp at its final size
      // (each word also gets its own layer for the blur, so changing the blur never redraws the type)
      if (busy !== moving) { moving = busy; c.style.willChange = busy ? 'transform' : 'auto'; for (const n of words) n.style.willChange = busy ? 'transform, filter' : 'auto' }
      if (busy) raf = requestAnimationFrame(frame); else last = 0
      // muted, the reel rests while out of sight; with sound on it keeps playing as you scroll
      // (it stops when you leave the page)
      const v = reel.current
      if (v) { const show = r.bottom > 0 && r.top < innerHeight; if (show && v.paused) v.play().catch(() => {}); if (!show && !v.paused && v.muted) v.pause() }
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(frame) }
    measure()
    document.fonts?.ready.then(measure)
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', measure)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', measure); cancelAnimationFrame(raf) }
  }, [])

  // pick one file by how many pixels the screen really has: 720p for phones,
  // 1080p for most laptops, 1440p for large or high-density screens
  useEffect(() => {
    const v = reel.current; if (!v) return
    const px = innerWidth * Math.min(2, devicePixelRatio || 1)
    const size = innerWidth < 900 ? '720' : px > 2200 ? '1440' : '1080'
    // AV1 is about 40% smaller at the same quality. Chrome, Edge, Firefox and newer Apple
    // devices play it; everything else gets the H.264 file.
    const level = { '720': '05', '1080': '08', '1440': '12' }[size]
    const av1 = v.canPlayType(`video/mp4; codecs="av01.0.${level}M.08, mp4a.40.2"`) === 'probably'
    const base = size === '1080' ? '/home/reel' : `/home/reel-${size}`
    v.src = `${base}${av1 ? '-av1' : ''}.mp4?v=11`
    v.play().catch(() => {})
    return () => { v.pause() } // leaving the page: the sound goes with it
  }, [])

  // sections fade up once as they arrive
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.15, rootMargin: '0px 0px -6% 0px' })
    root.current!.querySelectorAll('.sh-rv').forEach(n => io.observe(n))
    return () => io.disconnect()
  }, [])

  return (
    <div className="sh-root sh-board wk-root" ref={root}>
      <div className="wk-frame" aria-hidden="true" />
      <SiteNav active="home" />

      <section className="sh-hero" ref={hero} aria-label="Dhairya Narang, product designer">
        <div className="sh-stage">
          {/* the reel, the name and the role: one picture that pulls back as you scroll */}
          <div className="sh-comp" ref={comp}>
            <Name />
            <div className="sh-film" ref={film}>
              <video ref={reel} poster="/home/reel-poster.webp?v=10" muted playsInline loop autoPlay preload="auto" aria-label="Showreel: brand identity, app design for ERA, OneKey, Sakha and dMAT Prep, web platforms, Notch for macOS and Content Studio" />
            </div>
          </div>
          <button ref={unmute} className="sh-unmute" onClick={() => { const v = reel.current; if (!v) return; v.muted = !v.muted; setMuted(v.muted); if (!v.muted) v.play().catch(() => {}) }} aria-pressed={!muted}>{muted ? 'Unmute' : 'Mute'}</button>
          <div className="sh-meta-row" aria-hidden="true">
            <span className="m-l">28.61° N / 77.21° E</span>
            <span className="m-c"><Clock /></span>
            <span className="m-r">Design / Build</span>
            <span className="m-list">Product design<br />AI workflows<br />Working prototypes</span>
          </div>
        </div>
      </section>

      <main className="sh-body">
        <About onOpen={open} />

        <section className="sh-sec sh-beliefs">
          <Head title="What I hold to" line="Four ideas behind every screen I design, and everything I build." />
          <div className="sh-bgrid">
            {BELIEFS.map((b, i) => (
              <div key={b.t} className="sh-belief sh-rv" style={{ ['--d' as string]: `${i * 80}ms` }}>
                <h3>{b.t}</h3><p>{b.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="sh-sec sh-work">
          <Head title="Selected work" line="Products I designed, and some I built." />
          <div className="sh-projs">
            {HOME_WORK.map(slug => PROJECTS.find(p => p.slug === slug)!).map((p, i) => <WorkRow key={p.slug} p={p} i={i} onOpen={open} />)}
          </div>
          <div className="sh-all sh-rv">
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- navigates with the site's page transition (go) */}
            <a className="sh-pill" href="/work" onClick={e => open(e, '/work')}>View all projects <span className="sh-pill-arw" aria-hidden="true"><Arrow /></span></a>
          </div>
        </section>

        <section className="sh-sec sh-cta sh-rv">
          <h2>Have an idea?<br />Let’s make it <em>real.</em></h2>
          <p>Tell me what you’re making. I reply by email within a day or two.</p>
          <div className="sh-btns">
            <a className="sh-pill" href="/contact#book" onClick={e => open(e, '/contact#book')}>Book a call <span className="sh-pill-arw" aria-hidden="true"><Arrow /></span></a>
            <a className="sh-btn" href="/contact" onClick={e => open(e, '/contact')}>Send a message</a>
          </div>
        </section>
      </main>

      <div className="sh-foot"><SiteFooter /></div>
      <SocialRail />
      <AskBox />
    </div>
  )
}
