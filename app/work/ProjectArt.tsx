'use client'

// Cover art and illustrated views for each project, drawn in CSS so they stay
// crisp and on-brand. Sized in container units, so one drawing works as a list
// card, a page hero or a "next project" card. ERA Fit uses its real screens.

import type { CSSProperties } from 'react'

const SHAPES = ['c', 't', 's', 'd', 't', 'c', 'd', 's', 's', 'd', 'c', 't', 'd', 's', 't', 'q']
const LATIN = ['1', '', '3', '', '5', '', '5', '', '2', '', '4', '', '', '', '1', '', '1', '', '3', '', '3', '', '1', '', '2']

export default function ProjectArt({ art, view = 'cover' }: { art: string; view?: 'cover' | 'a' | 'b' }) {
  return <div className={`pa pa-${art} pa-v-${view}`} aria-hidden="true">{draw(art, view)}</div>
}

function draw(art: string, view: string) {
  /* ── dMAT Prep ── */
  if (art === 'dmat' && view === 'cover') return (
    <>
      <div className="pa-card pa-dm-back">
        <div className="pa-card-h"><b>Latin squares</b><span className="pa-pill">5 × 5</span></div>
        <div className="pa-latin">{LATIN.map((v, i) => <i key={i} className={v ? 'v' : ''}>{v}</i>)}</div>
      </div>
      <div className="pa-card pa-dm-front">
        <div className="pa-card-h"><b>Figure sequences</b><span className="pa-pill t">08:42</span></div>
        <div className="pa-seq">{SHAPES.map((s, i) => <i key={i} className={`s-${s}`} style={{ '--i': i } as CSSProperties} />)}</div>
        <div className="pa-opts">{['c', 't', 's', 'd'].map((s, i) => <i key={s} className={`s-${s}${i === 2 ? ' on' : ''}`} />)}</div>
      </div>
    </>
  )
  if (art === 'dmat' && view === 'a') return (
    <div className="pa-card pa-dm-sections">
      <div className="pa-card-h"><b>Pick a section</b><span className="pa-pill">Practice</span></div>
      <div className="pa-sec-grid">
        {[['Figure sequences', 'grid'], ['Equations', 'eq'], ['Latin squares', 'latin'], ['Academic module', 'book']].map(([n, k], i) => (
          <div key={n} className={`pa-sec${i === 0 ? ' on' : ''}`}><span className={`pa-ic ic-${k}`} /><b>{n}</b><span className="pa-bar"><i style={{ width: `${[72, 45, 60, 30][i]}%` }} /></span></div>
        ))}
      </div>
    </div>
  )
  if (art === 'dmat') return (
    <div className="pa-card pa-dm-solve">
      <div className="pa-card-h"><b>Latin squares</b><span className="pa-pill t">03:10</span></div>
      <div className="pa-latin big">{LATIN.map((v, i) => <i key={i} className={v ? 'v' : i === 6 ? 'focus' : ''}>{v}</i>)}</div>
      <div className="pa-keys">{['1', '2', '3', '4', '5'].map(k => <i key={k}>{k}</i>)}</div>
    </div>
  )

  /* ── ERA Fit: real screens ── */
  if (art === 'era') return (
    <div className="pa-phones">
      {['core-3', 'core-1', 'core-5'].map((s, i) => <img key={s} src={`/work/luxury-fitness-app/${s}.webp`} alt="" draggable={false} style={{ '--i': i - 1 } as CSSProperties} />)}
    </div>
  )

  /* ── Notch ── */
  if (art === 'notch') return (
    <div className="pa-mac">
      <div className="pa-nbar">
        <span className="pa-wing l"><i className="dot" />Claude Code</span>
        <span className="pa-notch-cut" />
        <span className="pa-wing r">{view === 'cover' ? 'ready' : view === 'a' ? 'recording' : '4 clips'}</span>
      </div>
      <div className="pa-panel">
        <div className="pa-tabs">{['Home', 'Clips', 'Prompter', 'Music', 'Focus'].map((t, i) => <span key={t} className={i === (view === 'a' ? 2 : view === 'b' ? 1 : 0) ? 'on' : ''}>{t}</span>)}</div>
        {view === 'cover' && (
          <div className="pa-home">
            <div className="pa-tile music"><span className="art" /><div><b>Now playing</b><i /><i className="s" /></div></div>
            <div className="pa-tile focus"><b>Focus</b><span className="ring" /></div>
            <div className="pa-tile cal"><b>Next</b><i /><i className="s" /></div>
          </div>
        )}
        {view === 'a' && (
          <div className="pa-prompter">
            <p className="past">I design products for people,</p>
            <p className="now">and lately I build them too.</p>
            <p>This is Notch, a small app that</p>
            <p className="far">lives right here in the notch.</p>
          </div>
        )}
        {view === 'b' && (
          <div className="pa-clips">
            {[0, 1, 2, 3].map(i => <div key={i} className={`pa-clip${i === 1 ? ' img' : ''}${i === 0 ? ' on' : ''}`}><span className="k" /><i style={{ width: `${[70, 40, 85, 55][i]}%` }} /></div>)}
          </div>
        )}
      </div>
    </div>
  )

  /* ── Content Studio ── */
  if (view === 'a') return (
    <div className="pa-win">
      <div className="pa-win-bar"><i /><i /><i /><b>Effects</b></div>
      <div className="pa-fx">
        {['Grid Flash', 'Letterbox Shrink', 'Blur Cut', 'Cutout', 'Tile List', 'Bento'].map((n, i) => <div key={n} className={`pa-fx-t fx-${i}`}><span className="pv" /><b>{n}</b></div>)}
      </div>
    </div>
  )
  if (view === 'b') return (
    <div className="pa-win">
      <div className="pa-win-bar"><i /><i /><i /><b>Brand kit</b></div>
      <div className="pa-brand">
        <div className="sw">{['#0029FC', '#001A9E', '#FCF9FF'].map(c => <span key={c} style={{ background: c }}><b>{c}</b></span>)}</div>
        <div className="ty"><b>Built in public</b><em>one take at a time</em></div>
      </div>
    </div>
  )
  return (
    <div className="pa-win">
      <div className="pa-win-bar"><i /><i /><i /><b>New reel</b></div>
      <div className="pa-studio">
        <div className="pa-frame"><span className="head" /><span className="cap">build <mark>in public</mark></span></div>
        <div className="pa-side"><b>Brief</b><i /><i className="s" /><i /><span className="send">Edit with Claude</span></div>
      </div>
      <div className="pa-tl">
        <div className="tr v">{[30, 18, 26, 22].map((w, i) => <i key={i} style={{ flexGrow: w }} />)}</div>
        <div className="tr g">{[12, 30, 16, 20, 22].map((w, i) => <i key={i} style={{ flexGrow: w }} />)}</div>
        <div className="tr a">{[50, 50].map((w, i) => <i key={i} style={{ flexGrow: w }} />)}</div>
        <span className="ph" />
      </div>
    </div>
  )
}
