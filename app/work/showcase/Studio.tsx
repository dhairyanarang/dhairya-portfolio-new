'use client'

import type { CSSProperties } from 'react'
import { Stage, Caption, Block } from './shared'

const WORDS = ['I', 'direct.', 'Claude', 'edits.']

export function StudioHero({ text }: { text?: string }) {
  return (
    <Stage label="Content Studio editing a reel: captions, effects and timeline" ar="16 / 10" className={`st-hero${text ? " t" : ""}`} bg="radial-gradient(90% 110% at 20% 30%, #E6E0FF, #F4F1FF 70%)">
      <div className="st-win">
        <div className="st-bar"><i /><i /><i /><b>New reel</b></div>
        <div className="st-main">
          <div className="st-frame">
            <span className="st-head" />
            <span className="st-flash" />
            <p className="st-cap">{WORDS.map((w, i) => <span key={i} style={{ '--i': i } as CSSProperties}>{w}</span>)}</p>
          </div>
          <div className="st-chat">
            <div className="st-msg me">Punchy hook, blur-in captions, grid flash on “edits”.</div>
            <div className="st-msg ai"><i className="st-typing"><b /><b /><b /></i><span>Style guide ready. Editing now.</span></div>
            <span className="st-fx">Grid Flash applied</span>
          </div>
        </div>
        <div className="st-tl">
          <div className="tr v">{[30, 18, 26, 22].map((w, i) => <i key={i} style={{ flexGrow: w }} />)}</div>
          <div className="tr g">{[12, 30, 16, 20, 22].map((w, i) => <i key={i} style={{ flexGrow: w }} />)}</div>
          <div className="tr a">{[60, 40].map((w, i) => <i key={i} style={{ flexGrow: w }} />)}</div>
          <span className="st-ph" />
        </div>
      </div>
      {text && <div className="cs-hero-text"><span className="cs-brand">Content Studio</span><h2>{text}</h2></div>}
    </Stage>
  )
}

const FX: [string, string][] = [['Grid Flash', 'grid'], ['Letterbox Shrink', 'box'], ['Blur Cut', 'blur'], ['Cutout', 'cut'], ['Tile List', 'tiles'], ['Bento', 'bento']]
function Effects() {
  return (
    <Stage label="Six effects from the library, each playing" ar="16 / 9" className="st-fxs" bg="#0E0D16">
      <div className="st-fx-grid">
        {FX.map(([n, k]) => (
          <div key={k} className={`st-fx-t fx-${k}`}>
            <div className="pv">
              {k === 'grid' && Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}
              {k === 'box' && <><span className="pic" /><i className="t" /><i className="b" /></>}
              {k === 'blur' && <><span className="a" /><span className="b" /></>}
              {k === 'cut' && <><span className="fr" /><span className="hd" /></>}
              {k === 'tiles' && [0, 1, 2, 3].map(i => <i key={i} style={{ '--i': i } as CSSProperties} />)}
              {k === 'bento' && [0, 1, 2, 3].map(i => <i key={i} className={`b${i}`} />)}
            </div>
            <b>{n}</b>
          </div>
        ))}
      </div>
    </Stage>
  )
}

function Captions() {
  const line = ['Every', 'reel', 'starts', 'with', 'one', 'take.']
  return (
    <Stage label="Captions blurring in word by word" ar="16 / 8" className="st-caps" bg="linear-gradient(135deg, #0029FC, #001A9E)">
      <p>{line.map((w, i) => <span key={i} className={w === 'one' ? 'em' : ''} style={{ '--i': i } as CSSProperties}>{w}</span>)}</p>
      <div className="st-beat">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</div>
    </Stage>
  )
}

function Brand() {
  return (
    <Stage label="The brand kit: colours and type" ar="1 / 1" className="st-brand" bg="#FCF9FF">
      <div className="cs-in st-brand-in">
      <div className="st-sw">{[['#0029FC', 'Signature'], ['#001A9E', 'Deep'], ['#FCF9FF', 'Paper']].map(([c, n], i) => <span key={c} style={{ background: c, '--i': i } as CSSProperties}><b>{n}</b><em>{c}</em></span>)}</div>
      <div className="st-ty"><b>Built in public</b><em>one take at a time</em></div>
      </div>
    </Stage>
  )
}

function Post() {
  return (
    <Stage label="The post button, pressed only by me" ar="1 / 1" className="st-post" bg="#F1EEFF">
      <div className="st-post-card">
        <span className="st-thumb"><span className="st-head" /></span>
        <div className="st-post-meta"><b>New reel</b><span>Ready to post</span></div>
        <span className="st-post-btn"><em>Post to Instagram</em><em className="ok">Posted</em></span>
      </div>
      <span className="st-cursor"><svg viewBox="0 0 24 24"><path d="M4 2.5 19.5 10l-6.8 2.1L9.6 19Z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg></span>
    </Stage>
  )
}

export function StudioBody() {
  return (
    <>
      <Block cap={<Caption k="Effects" t="A library of moves, not presets." d="Each effect is code, picked for the moment: a hook, a list, a point to land." />}>
        <Effects />
      </Block>
      <Block cap={<Caption k="Captions" t="Words that land on the beat." />}>
        <Captions />
      </Block>
      <Block cap={<Caption k="Control" t="One brand kit. Nothing posts without me." />} split>
        <Brand />
        <Post />
      </Block>
    </>
  )
}
