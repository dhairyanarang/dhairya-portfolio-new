'use client'

// The lab copy of the site (its own Vercel project, built from the `lab` branch)
// sets NEXT_PUBLIC_SITE_MODE=lab. On dhairya.work this is false, so nothing here
// changes the live site. Trial versions are switched from the Lab bar.
import { useSyncExternalStore } from 'react'

export const IS_LAB = process.env.NEXT_PUBLIC_SITE_MODE === 'lab'

export type HomeMode = 'canvas' | 'board' | 'scroll'
export type LabState = { home: HomeMode }

const KEY = 'dn-lab-v1'
const DEFAULT: LabState = { home: 'board' }
let state: LabState = DEFAULT
if (typeof window !== 'undefined' && IS_LAB) {
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && ['canvas', 'board', 'scroll'].includes(v.home)) state = { ...DEFAULT, ...v } } catch { /* no storage */ }
}
const subs = new Set<() => void>()
export function setLab(patch: Partial<LabState>) {
  state = { ...state, ...patch }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  subs.forEach(f => f())
}
export const useLab = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, () => state, () => DEFAULT)
