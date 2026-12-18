'use client'

// Site settings. In the artifact these were driven by a "Prototype" panel; on the
// live site they are fixed. The only thing a visitor can change is sound (the
// speaker button in the nav), and that choice is remembered in this browser.
// The older page versions (AboutPage, CasePage, ContactPage) stay in the code but
// are not routed; switch a version here to bring one back.
import { useSyncExternalStore } from 'react'

export type DockMode = 'playing' | 'always' | 'off'
export type Proto = {
  visitors: number
  showCount: boolean
  sampleVideo: boolean    // never on the live site: no placeholder clips
  dock: DockMode          // when the video docks bottom-right on scroll
  formResult: 'normal' | 'error'
  leaves: boolean         // leaf shadows over the top-right (trial, off)
  sound: boolean          // wind and birds ambience (on by default)
  aboutVersion: 'current' | 'v2'
  caseVersion: 'current' | 'v2'
  contactVersion: 'current' | 'v2'
  notchFrame: 'mac' | 'flat'
}

const KEY = 'dn-sound-v1'
const LIVE: Proto = { visitors: 0, showCount: false, sampleVideo: false, dock: 'playing', formResult: 'normal', leaves: false, sound: true, aboutVersion: 'v2', caseVersion: 'v2', notchFrame: 'mac', contactVersion: 'v2' }

let state: Proto = LIVE
if (typeof window !== 'undefined') {
  try { const v = localStorage.getItem(KEY); if (v === '0') state = { ...LIVE, sound: false } } catch { /* no storage */ }
}

const subs = new Set<() => void>()
export function setProto(patch: Partial<Pick<Proto, 'sound'>>) {
  state = { ...state, ...patch }
  try { localStorage.setItem(KEY, state.sound ? '1' : '0') } catch { /* ignore */ }
  subs.forEach(f => f())
}
export const useProto = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, () => state, () => LIVE)
export const getProto = () => state

export const SAMPLE_VIDEO = undefined as string | undefined
export const SAMPLE_POSTER = undefined as string | undefined

export const protoEvent = (name: string) => window.dispatchEvent(new CustomEvent(`proto:${name}`))
