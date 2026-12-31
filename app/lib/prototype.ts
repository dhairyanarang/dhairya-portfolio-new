'use client'

// Site settings. They are fixed on the live site; the only one a visitor can change
// is sound (the speaker button in the nav), and that choice is remembered in this browser.
import { useSyncExternalStore } from 'react'

export type Proto = {
  leaves: boolean         // tree shadow across the top-right (on)
  sound: boolean          // wind and birds ambience (on by default)
  notchFrame: 'mac' | 'flat'
}

const KEY = 'dn-sound-v1'
const LIVE: Proto = { leaves: true, sound: true, notchFrame: 'mac' }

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
