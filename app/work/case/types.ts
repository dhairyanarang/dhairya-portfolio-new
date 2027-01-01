import type { ReactNode } from 'react'

// A bento tile in the case-study opening. 12×6 grid; at = [col, row, colSpan, rowSpan].
export type Tile =
  | { kind: 'img'; src: string; pos?: string; at: [number, number, number, number]; hero?: boolean; fit?: 'cover' | 'contain'; bg?: string; pad?: boolean }
  | { kind: 'video'; src: string; poster?: string; at: [number, number, number, number]; hero?: boolean; bg?: string }
  | { kind: 'stat'; n: string; l: string; at: [number, number, number, number]; tone?: 'dark' | 'light' | 'accent' }
  | { kind: 'text'; t: string; s?: string; at: [number, number, number, number]; tone?: 'dark' | 'light' | 'accent' }
  | { kind: 'swatch'; colors: [string, string][]; at: [number, number, number, number] }
  | { kind: 'node'; node: ReactNode; at: [number, number, number, number]; tone?: 'dark' | 'light' | 'accent'; bg?: string; hero?: boolean }

export type Chapter = {
  id: string
  kicker: string                 // a one-word label: "Practice", "Motion"…
  title: string                  // the insight, in a few words
  text: string                   // one or two sentences, never more
  layout?: 'wide' | 'split' | 'full'   // full: the visual spans the whole content width
  visual: ReactNode
}

export type Case = {
  slug: string
  name: string
  tagline: string
  intro: string
  facts: [string, string][]
  link?: { label: string; href: string }
  glance: { problem: string; approach: string; outcome: string }
  bento: Tile[]
  bentoBg?: string
  chapters: Chapter[]
  results?: { n: string; l: string }[]
  resultsNote?: string
  wins?: { t: string; d: string }[]  // what changed, in words, when numbers would say less
  note?: string                  // small print at the end
  footnote?: string              // small print shown on the page, under the outcome
  iteration?: {
    kicker?: string
    title: string
    text: string
    subtle?: boolean
    steps: { when: string; title: string; text?: string; mark?: boolean }[]
    lessons?: { t: string; before: string; after: string }[]
    compare?: { name: string; before: string; after: string; beforeLabel: string; afterLabel: string; note?: string; dark?: boolean }[]
  }
  noOutcome?: boolean           // hide The outcome row (new layout)
  iterationAfter?: string        // chapter id to place the iteration after (default: after all chapters)
}
