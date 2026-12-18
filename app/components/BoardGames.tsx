'use client'

// Two small games that sit on the home board: Minesweeper and tic-tac-toe against Dhairya.
// They live in the board's world (so they pan and zoom with it); the board ignores pointer
// presses that start inside them (see `.hcg` in HomeCanvas), so clicks play instead of panning.
// Dhairya's ghost cursor is portalled to <body> so it moves in plain screen space.

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const reduceMotion = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, reduceMotion() ? Math.min(ms, 120) : ms))

/* ───────── Minesweeper ───────── */
const N = 9, MINES = 10
type Cell = { mine: boolean; n: number; open: boolean; flag: boolean }
const nbrs = (i: number) => {
  const r = Math.floor(i / N), c = i % N, out: number[] = []
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue
    const rr = r + dr, cc = c + dc
    if (rr >= 0 && rr < N && cc >= 0 && cc < N) out.push(rr * N + cc)
  }
  return out
}
const fresh = (): Cell[] => Array.from({ length: N * N }, () => ({ mine: false, n: 0, open: false, flag: false }))

function Minesweeper() {
  const [cells, setCells] = useState<Cell[]>(fresh)
  const [state, setState] = useState<'ready' | 'play' | 'won' | 'lost'>('ready')
  const [hit, setHit] = useState(-1)
  const [secs, setSecs] = useState(0)
  const [flagMode, setFlagMode] = useState(false)
  const t0 = useRef(0), press = useRef(0), longed = useRef(false)

  useEffect(() => {
    if (state !== 'play') return
    const id = window.setInterval(() => setSecs(Math.min(999, Math.floor((Date.now() - t0.current) / 1000))), 250)
    return () => clearInterval(id)
  }, [state])

  const reset = () => { setCells(fresh()); setState('ready'); setHit(-1); setSecs(0) }

  const act = (i: number, flag: boolean) => {
    if (state === 'won' || state === 'lost') return
    let cs = cells.map(c => ({ ...c }))
    const c = cs[i]
    if (flag) { if (!c.open) { c.flag = !c.flag; setCells(cs) } return }
    if (c.flag) return
    let st = state
    if (st === 'ready') {
      // first click is always safe: no mine on it or around it
      const keep = new Set([i, ...nbrs(i)]), pool = cs.map((_, k) => k).filter(k => !keep.has(k))
      for (let k = 0; k < MINES; k++) { const j = Math.floor(Math.random() * pool.length); cs[pool.splice(j, 1)[0]].mine = true }
      cs.forEach((x, k) => { x.n = nbrs(k).filter(j => cs[j].mine).length })
      t0.current = Date.now(); st = 'play'; setState('play')
    }
    const open = (start: number) => {
      const stack = [start]
      while (stack.length) {
        const j = stack.pop()!, x = cs[j]
        if (x.open || x.flag) continue
        x.open = true
        if (!x.mine && x.n === 0) nbrs(j).forEach(k => { if (!cs[k].open) stack.push(k) })
      }
    }
    const lose = (j: number) => { setHit(j); setState('lost'); cs = cs.map(x => (x.mine ? { ...x } : x)); setCells(cs) }
    if (c.open) { // chord: open the neighbours once the flags around match the number
      const ns = nbrs(i)
      if (c.n && ns.filter(j => cs[j].flag).length === c.n) {
        for (const j of ns) if (!cs[j].open && !cs[j].flag) { if (cs[j].mine) return lose(j); open(j) }
      } else return
    } else {
      if (c.mine) return lose(i)
      open(i)
    }
    if (cs.filter(x => x.open).length === N * N - MINES) { cs.forEach(x => { if (x.mine) x.flag = true }); setState('won') }
    setCells(cs)
  }

  const left = MINES - cells.filter(c => c.flag).length
  return (
    <section className="hcg hcg-ms" aria-labelledby="hcg-ms-h">
      <div className="hcg-h">
        <div><h2 id="hcg-ms-h">Minesweeper</h2><p>Clear the board without hitting a mine. Right-click or long-press to flag.</p></div>
        <button className="hcg-btn" onClick={reset}>New game</button>
      </div>
      <div className="hcg-stat">
        <span>Mines <b>{left}</b></span><span>Time <b>{secs}</b>s</span><span className="sp" />
        <button className={`hcg-flag${flagMode ? ' on' : ''}`} aria-pressed={flagMode} onClick={() => setFlagMode(f => !f)}><i />Flag mode</button>
      </div>
      <div className="hcg-grid" role="grid" aria-label="Minesweeper board"
        onContextMenu={e => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-i]'); if (b) { e.preventDefault(); act(+b.dataset.i!, true) } }}
        onPointerDown={e => {
          if (e.pointerType === 'mouse') return
          const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-i]'); if (!b) return
          longed.current = false
          press.current = window.setTimeout(() => { longed.current = true; act(+b.dataset.i!, true) }, 420)
        }}
        onPointerUp={() => clearTimeout(press.current)} onPointerCancel={() => clearTimeout(press.current)} onPointerLeave={() => clearTimeout(press.current)}>
        {cells.map((c, i) => {
          const lostMine = state === 'lost' && c.mine && !c.flag, wrongFlag = state === 'lost' && !c.mine && c.flag
          const cls = lostMine ? `m${i === hit ? ' boom' : ''}` : wrongFlag ? 'x' : c.open ? `o${c.n ? ' n' + c.n : ''}` : c.flag ? 'f' : ''
          return (
            <button key={i} data-i={i} className={cls}
              aria-label={c.open ? (c.n ? `${c.n} mines near` : 'Empty') : c.flag ? 'Flagged' : 'Hidden'}
              onClick={() => { if (longed.current) { longed.current = false; return } act(i, flagMode) }}>
              {c.open && c.n && !lostMine ? c.n : ''}
            </button>
          )
        })}
      </div>
      <p className={`hcg-msg${state === 'won' ? ' win' : state === 'lost' ? ' lose' : ''}`} aria-live="polite">
        {state === 'won' ? `Cleared in ${secs}s. Nice.` : state === 'lost' ? 'Boom. That one was a mine. Try again?' : ''}
      </p>
    </section>
  )
}

/* ───────── Tic-tac-toe vs Dhairya ───────── */
type Mark = 'X' | 'O' | null
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
const winner = (s: Mark[]) => {
  for (const l of LINES) if (s[l[0]] && s[l[0]] === s[l[1]] && s[l[1]] === s[l[2]]) return { p: s[l[0]] as string, l }
  return s.every(Boolean) ? { p: 'draw', l: [] as number[] } : null
}
// Dhairya plays perfectly: full minimax, random only among equally best moves. Best you can do is draw.
function mm(s: Mark[], oTurn: boolean, d: number): number {
  const w = winner(s)
  if (w) return w.p === 'O' ? 10 - d : w.p === 'X' ? d - 10 : 0
  let v = oTurn ? -99 : 99
  for (let i = 0; i < 9; i++) if (!s[i]) { s[i] = oTurn ? 'O' : 'X'; const r = mm(s, !oTurn, d + 1); s[i] = null; v = oTurn ? Math.max(v, r) : Math.min(v, r) }
  return v
}
function choose(b: Mark[]) {
  const s = [...b], scored: [number, number][] = []
  for (let i = 0; i < 9; i++) if (!s[i]) { s[i] = 'O'; scored.push([i, mm(s, false, 1)]); s[i] = null }
  const top = Math.max(...scored.map(x => x[1])), best = scored.filter(x => x[1] === top).map(x => x[0])
  const pref = [4, 0, 2, 6, 8, 1, 3, 5, 7].filter(i => best.includes(i))
  return Math.random() < 0.7 ? pref[0] : best[Math.floor(Math.random() * best.length)]
}
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
const THINK = ['Hmm…', 'Let me think.', 'Interesting.', 'Okay…']
const WINS = ['Got you.', 'That one is mine.', 'Saw that coming.']

function TicTacToe() {
  const [b, setB] = useState<Mark[]>(Array(9).fill(null))
  const [live, setLive] = useState(false)
  const [turn, setTurn] = useState<'X' | 'O'>('X')
  const [cover, setCover] = useState<'start' | 'again' | null>('start')
  const [result, setResult] = useState<{ p: string; l: number[] } | null>(null)
  const [score, setScore] = useState({ you: 0, draw: 0, dh: 0 })
  const [say, setSay] = useState('')
  const [mounted, setMounted] = useState(false)
  const boardRef = useRef<HTMLDivElement>(null), ghostRef = useRef<HTMLDivElement>(null)
  const gen = useRef(0), gp = useRef({ x: -200, y: -200 }), raf = useRef(0), parked = useRef(false), bRef = useRef(b)
  useEffect(() => { bRef.current = b }, [b])

  useEffect(() => { setMounted(true); return () => { gen.current++; cancelAnimationFrame(raf.current); parked.current = false } }, [])

  const place = (x: number, y: number) => { gp.current = { x, y }; if (ghostRef.current) ghostRef.current.style.transform = `translate3d(${x}px,${y}px,0)` }
  const beside = () => { const r = boardRef.current!.getBoundingClientRect(); return { x: r.right + 18, y: r.top + r.height * 0.55 } }
  const offscreen = () => ({ x: window.innerWidth + 40, y: window.innerHeight * 0.7 })
  // while Dhairya waits for you, he stays parked beside the board, even if the board is panned
  const park = useCallback(() => {
    parked.current = true
    const loop = () => { if (!parked.current || !boardRef.current) return; const p = beside(); place(p.x, p.y); raf.current = requestAnimationFrame(loop) }
    raf.current = requestAnimationFrame(loop)
  }, [])
  const glide = (x: number, y: number, ms = 620) => {
    parked.current = false; cancelAnimationFrame(raf.current)
    if (reduceMotion()) { place(x, y); return Promise.resolve() }
    const a = { ...gp.current }, dx = x - a.x, dy = y - a.y, len = Math.hypot(dx, dy) || 1
    const bend = Math.max(-60, Math.min(60, len * 0.18)) * (Math.random() < 0.5 ? -1 : 1), nx = -dy / len, ny = dx / len, t0 = performance.now()
    return new Promise<void>(res => {
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ms), e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, arc = Math.sin(Math.PI * e) * bend
        place(a.x + dx * e + nx * arc, a.y + dy * e + ny * arc)
        if (t < 1) raf.current = requestAnimationFrame(step); else res()
      }
      raf.current = requestAnimationFrame(step)
    })
  }
  const tap = async () => { ghostRef.current?.classList.add('click'); await wait(130); ghostRef.current?.classList.remove('click') }

  const finish = async (w: { p: string; l: number[] }, g: number) => {
    setLive(false); setResult(w)
    if (w.p === 'X') { setScore(s => ({ ...s, you: s.you + 1 })); setSay(pick(['Well played.', 'Okay, you got me.'])) }
    else if (w.p === 'O') { setScore(s => ({ ...s, dh: s.dh + 1 })); setSay(pick(WINS)) }
    else { setScore(s => ({ ...s, draw: s.draw + 1 })); setSay('Draw. Again?') }
    await wait(1700); if (g !== gen.current) return
    setSay(''); const o = offscreen(); await glide(o.x, o.y, 700)
    if (g !== gen.current) return
    setCover('again')
  }
  const dhairyaMove = async (board: Mark[], g: number) => {
    setSay(pick(THINK))
    const r = boardRef.current!.getBoundingClientRect()
    await glide(r.left + r.width * (0.3 + Math.random() * 0.4), r.top + r.height * (0.3 + Math.random() * 0.4), 480)
    await wait(350 + Math.random() * 450); if (g !== gen.current) return
    const i = choose(board), cell = boardRef.current!.children[i].getBoundingClientRect()
    await glide(cell.left + cell.width * 0.45, cell.top + cell.height * 0.42, 520); if (g !== gen.current) return
    await tap()
    const next = [...board]; next[i] = 'O'; setB(next); setTurn('X'); setSay('Your move.')
    const w = winner(next); if (w) return finish(w, g)
    await wait(250); if (g !== gen.current) return
    const p = beside(); await glide(p.x, p.y, 700); if (g === gen.current) park()
  }
  const start = async () => {
    const g = ++gen.current
    setB(Array(9).fill(null)); setTurn('X'); setLive(true); setCover(null); setResult(null)
    if (gp.current.x < -100 || gp.current.x > window.innerWidth) { const o = offscreen(); place(o.x, o.y) }
    setSay("Let's play. You go first.")
    const p = beside(); await glide(p.x, p.y, 800); if (g === gen.current) park()
  }
  const play = (i: number) => {
    if (!live || turn !== 'X' || bRef.current[i]) return
    const next = [...bRef.current]; next[i] = 'X'; setB(next); setTurn('O')
    const w = winner(next); if (w) { finish(w, gen.current); return }
    dhairyaMove(next, gen.current)
  }

  const X = <svg viewBox="0 0 100 100"><path pathLength={1} d="M22 22 78 78" /><path pathLength={1} d="M78 22 22 78" /></svg>
  const O = <svg viewBox="0 0 100 100"><circle pathLength={1} cx="50" cy="50" r="29" /></svg>
  return (
    <section className="hcg hcg-ttt" aria-labelledby="hcg-ttt-h">
      <div className="hcg-h">
        <div><h2 id="hcg-ttt-h">Tic-tac-toe vs Dhairya</h2><p>You&apos;re X, Dhairya is O. Get three in a row to win. You go first.</p></div>
        <button className="hcg-btn" onClick={start}>Restart</button>
      </div>
      <div className="hcg-ttt-board" ref={boardRef} role="grid" aria-label="Tic-tac-toe board">
        {b.map((v, i) => (
          <button key={i} className={`hcg-cell${v ? ' ' + v : ''}${result?.l.includes(i) ? ' w' : ''}`} disabled={!live || !!v || turn !== 'X'}
            aria-label={v ? (v === 'X' ? 'Your X' : "Dhairya's O") : 'Empty square'} onClick={() => play(i)}>
            {v === 'X' ? X : v === 'O' ? O : null}
          </button>
        ))}
        {cover && (
          <div className="hcg-cover">
            <button className="hcg-play" onClick={start}><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" /></svg>{cover === 'start' ? 'Play Dhairya' : 'Play again'}</button>
          </div>
        )}
      </div>
      <div className="hcg-score"><span>You <b>{score.you}</b></span><span>Draws <b>{score.draw}</b></span><span>Dhairya <b>{score.dh}</b></span></div>
      <p className={`hcg-msg center${result?.p === 'X' ? ' win' : result?.p === 'O' ? ' lose' : ''}`} aria-live="polite">
        {result ? (result.p === 'X' ? 'You win. Nice one.' : result.p === 'O' ? 'Dhairya wins this round.' : "It's a draw.") : ''}
      </p>
      {mounted && createPortal(
        <div ref={ghostRef} className="hcg-ghost" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M4 2.5 20 11l-7 1.8L9.6 20z" fill="#8549FB" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
          <div className="pill"><b>Dhairya</b>{say && <span>{say}</span>}</div>
        </div>, document.body)}
    </section>
  )
}

/* ───────── Find the card ───────── */
const DECK = [
  { name: 'Ace of spades', src: '/cards/ace-spades.webp' },
  { name: 'King of spades', src: '/cards/king-spades.webp' },
  { name: 'Queen of spades', src: '/cards/queen-spades.webp' },
  { name: 'Jack of spades', src: '/cards/jack-spades.webp' },
  { name: 'Joker', src: '/cards/joker.webp' },
]
const SPEED: [number, number][] = [[6, 440], [8, 330], [10, 250]] // swaps, ms per swap
const CW = 140, GAP = 16 // card width and gap, in board pixels
const CardBack = () => (
  <svg viewBox="0 0 250 343" preserveAspectRatio="none" aria-hidden="true">
    <defs><pattern id="hcg-lat" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#7A3FF0" /><path d="M0 8h16M8 0v16" stroke="#9D6DFF" strokeWidth="1.4" /></pattern></defs>
    <rect x="1.5" y="1.5" width="247" height="340" rx="16" fill="#fff" stroke="#D7D7D7" strokeWidth="1.5" />
    <rect x="14" y="14" width="222" height="315" rx="9" fill="url(#hcg-lat)" />
    <rect x="22" y="22" width="206" height="299" rx="6" fill="none" stroke="#fff" strokeWidth="2" opacity=".7" />
  </svg>
)

function FindTheCard() {
  const [order, setOrder] = useState([0, 1, 2, 3, 4])
  const [phase, setPhase] = useState<'pick' | 'busy' | 'find' | 'done'>('pick')
  const [down, setDown] = useState(false)
  const [chosen, setChosen] = useState(-1)
  const [marks, setMarks] = useState<Record<number, 'pick' | 'right' | 'wrong' | 'up'>>({})
  const [round, setRound] = useState(0)
  const [results, setResults] = useState<boolean[]>([])
  const [msg, setMsg] = useState<{ t: string; c?: 'win' | 'lose' }>({ t: 'Pick a card to remember.' })
  const fcRef = useRef<HTMLDivElement>(null), slots = useRef([0, 1, 2, 3, 4]), gen = useRef(0)

  useEffect(() => { DECK.forEach(c => { const i = new Image(); i.src = c.src }); return () => { gen.current++ } }, [])

  const deal = (r: number) => {
    gen.current++
    setOrder([0, 1, 2, 3, 4].sort(() => Math.random() - 0.5))
    slots.current = [0, 1, 2, 3, 4]
    fcRef.current?.querySelectorAll<HTMLElement>('.hcg-card').forEach((el, i) => { el.style.setProperty('--s', String(i)); el.style.transition = '' })
    setPhase('pick'); setDown(false); setChosen(-1); setMarks({}); setRound(r)
    setMsg({ t: r ? 'New round. Pick a card to remember.' : 'Pick a card to remember.' })
  }
  const restart = () => { setResults([]); deal(0) }

  const shuffle = async (g: number, r: number) => {
    const [n, ms] = SPEED[r], els = [...(fcRef.current?.querySelectorAll<HTMLElement>('.hcg-card') ?? [])]
    for (let k = 0; k < n; k++) {
      if (g !== gen.current) return
      const a = Math.floor(Math.random() * 5); let b = Math.floor(Math.random() * 4); if (b >= a) b++
      const A = slots.current.indexOf(a), B = slots.current.indexOf(b), ea = els[A], eb = els[B]
      ea.style.transition = eb.style.transition = `transform ${ms}ms cubic-bezier(.45,.05,.3,1)`
      ea.animate([{ translate: '0 0' }, { translate: '0 -26px' }, { translate: '0 0' }], { duration: ms, easing: 'ease-in-out' })
      eb.animate([{ translate: '0 0' }, { translate: '0 16px' }, { translate: '0 0' }], { duration: ms, easing: 'ease-in-out' })
      slots.current[A] = b; slots.current[B] = a
      ea.style.setProperty('--s', String(b)); eb.style.setProperty('--s', String(a))
      await wait(ms + 30)
    }
    els.forEach(el => { el.style.transition = '' })
  }

  const click = async (i: number) => {
    const g = gen.current
    if (phase === 'pick') {
      setPhase('busy'); setChosen(i); setMarks({ [i]: 'pick' }); setMsg({ t: `Your card: the ${DECK[order[i]].name}. Watch closely.` })
      await wait(1100); if (g !== gen.current) return
      setMarks({}); setDown(true)
      await wait(700); if (g !== gen.current) return
      setMsg({ t: 'Shuffling…' }); await shuffle(g, round); if (g !== gen.current) return
      setPhase('find'); setMsg({ t: `Where is the ${DECK[order[i]].name}?` })
    } else if (phase === 'find') {
      setPhase('done')
      const ok = i === chosen
      setMarks({ [i]: ok ? 'right' : 'wrong' })
      await wait(500); if (g !== gen.current) return
      if (!ok) setMarks({ [i]: 'wrong', [chosen]: 'right' })
      await wait(400); if (g !== gen.current) return
      setDown(false)
      const res = [...results]; res[round] = ok; setResults(res)
      if (round < 2) {
        setMsg({ t: ok ? 'Found it. Next round, a little faster…' : `That was the ${DECK[order[i]].name}. Yours is in green. Next round…`, c: ok ? 'win' : 'lose' })
        await wait(2200); if (g !== gen.current) return
        deal(round + 1) // the next round deals itself
      } else { const s = res.filter(Boolean).length; setMsg({ t: s === 3 ? 'Three for three. Sharp eyes.' : `You found ${s} of 3.`, c: s >= 2 ? 'win' : 'lose' }) }
    }
  }

  const span = 5 * CW + 4 * GAP
  return (
    <section className="hcg hcg-find" aria-labelledby="hcg-find-h">
      <div className="hcg-h">
        <div><h2 id="hcg-find-h">Find the card</h2><p>Pick a card, watch the deck shuffle face down, then find it again. Three rounds, each one faster.</p></div>
      </div>
      <div className="hcg-stat">
        <span className="hcg-rounds" aria-label="Rounds">{[0, 1, 2].map(k => <i key={k} className={results[k] === true ? 'ok' : results[k] === false ? 'no' : k === round ? 'now' : ''} />)}</span>
        <span className="sp" /><span>Round <b>{Math.min(round + 1, 3)}</b> of 3</span>
      </div>
      <div className="hcg-felt">
        <div className="hcg-fc" ref={fcRef} style={{ width: span, height: Math.round(CW * 1.373) }}>
          {order.map((ci, i) => {
            const m = marks[i], faceDown = down && m !== 'right' && m !== 'wrong'
            return (
              <button key={`${round}-${i}`} className={`hcg-card${faceDown ? ' down' : ''}${m ? ' ' + m : ''}`} style={{ '--s': i } as React.CSSProperties}
                disabled={!(phase === 'pick' || phase === 'find')} aria-label={faceDown ? 'Face-down card' : DECK[ci].name} onClick={() => click(i)}>
                <span className="in">
                  <span className="face">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={DECK[ci].src} alt="" draggable={false} /></span>
                  <span className="back"><CardBack /></span>
                </span>
                <span className="ring" />
              </button>
            )
          })}
        </div>
      </div>
      <div className="hcg-find-foot">
        <p className={`hcg-msg${msg.c ? ' ' + msg.c : ''}`} aria-live="polite">{msg.t}</p>
        {phase === 'done' && round === 2 && <button className="hcg-btn pri" onClick={restart}>Start over</button>}
      </div>
    </section>
  )
}

export default function BoardGames() {
  return (
    <div className="hcg-shelf">
      <p className="hcg-note" aria-hidden="true">Take a break. Play a round.</p>
      <Minesweeper />
      <TicTacToe />
      <FindTheCard />
    </div>
  )
}
