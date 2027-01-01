// Projects on dhairya.work. Facts only; keep each page short and on point.
// `video` is the walkthrough file for each project (add when recorded).

export type Project = {
  slug: string
  name: string
  oneLiner: string
  kind: 'Side project' | 'Client work'
  year: string
  platform: string
  role: string
  status: string
  link?: { label: string; href: string }
  art: 'dmat' | 'era' | 'notch' | 'studio' | 'sakha'
  headline: string           // the line in the hero panel
  intro: string              // two sentences, max
  tint: string
  video?: string
  brief: string
  did: string[]
  decisions: { t: string; d: string }[]
  stats?: { n: string; l: string }[]
  screens?: string[]          // real screenshots (phones), shown in a strip
  scenes?: ('a' | 'b')[]      // illustrated views, until real screens are added
  takeaway?: string
  now?: string
}

export const PROJECTS: Project[] = [
  {
    slug: 'sakha', name: 'Sakha', art: 'sakha', tint: '#F1F1FF',
    headline: 'Part of their care, from far away.',
    intro: 'A daily health companion for parents who live on their own, and for their children who live far away. Medicines, readings and documents in one place, with the family kept in the loop.',
    oneLiner: 'A health companion for parents living on their own, and their children far away.',
    kind: 'Side project', year: '2026', platform: 'Phone web app', role: 'Research, design and build, solo', status: 'Live',
    link: { label: 'sakha.dhairya.work', href: 'https://sakha.dhairya.work' },
    brief: 'I’ve lived away from my parents for 11 years. From far away, I watched them miss doses, search drawers for old prescriptions and forget to note a reading that mattered. Sakha started as something small, built for them first.',
    did: [
      'Spoke with adult children living away, parents on daily medicines, and doctors',
      'Wrote the PRD and information architecture, then designed a 14-component system in Figma',
      'Built it with Claude Code in eight days: Hindi and English, family accounts, reminders',
    ],
    decisions: [
      { t: 'Designed for one person', d: 'A woman in her late sixties with reading glasses and unsteady hands.' },
      { t: 'Only today on Home', d: 'Today’s medicines, readings and a walk. History lives one tap away.' },
      { t: 'One screen for the family', d: 'Her day at a glance. Only she can confirm a dose or change anything.' },
    ],
  },
  {
    slug: 'dmat-prep', name: 'dMAT Prep', art: 'dmat', tint: '#EEF0FF',
    headline: 'Fresh practice. Every single time.',
    intro: 'A free practice hub for the dMAT, a new test for German master’s applicants. Solver-checked questions, mocks on the real clock, and every fact traced to an official source.',
    oneLiner: 'A free practice hub for the brand-new dMAT, used by 700+ applicants.',
    kind: 'Side project', year: '2026', platform: 'Web app', role: 'Design and build, solo', status: 'Live',
    link: { label: 'dmatprep.vercel.app', href: 'https://dmatprep.vercel.app' },
    brief: 'I was preparing for the dMAT myself. Instead of practising from a fixed set of questions, I built a tool that generates new ones with the same structure as each of the four sections.',
    did: [
      'Broke the exam down: figure sequences, equations, Latin squares and the academic module',
      'Built generators that create fresh questions following each section’s logic',
      'Revamped it after sitting the exam: harder questions, closer to the real thing',
    ],
    decisions: [
      { t: 'Generate, don’t copy', d: 'New questions that follow each section’s logic, instead of reusing past papers.' },
      { t: 'Practice like the real thing', d: 'After the exam I raised the difficulty so practice matched the pressure.' },
      { t: 'Grown by word of mouth', d: 'No real marketing. People found it and shared it with each other.' },
    ],
    stats: [{ n: '700+', l: 'unique users' }, { n: '2,500+', l: 'sessions' }, { n: '~10 min', l: 'average visit' }, { n: '85%', l: 'scroll depth' }],
    scenes: ['a', 'b'],
    now: 'A full redesign is underway.',
  },
  {
    slug: 'era-fit', name: 'ERA Fit', art: 'era', tint: '#141414',
    headline: 'Every set should feel like a win.',
    intro: 'A premium fitness app for serious lifters that still welcomes beginners. I designed it at Appeneure, from the first flows to developer handoff.',
    oneLiner: 'A premium fitness app that makes consistency feel rewarding.',
    kind: 'Client work', year: '2026', platform: 'iOS and Android', role: 'Product designer, Appeneure', status: 'Client work',
    brief: 'Design for serious lifters without making newcomers feel left out. Workouts, progress and leaderboards in one app that feels elevated, motivating and effortless.',
    did: [
      'Shaped flows across workouts, progress tracking and competition',
      'Built a premium visual language: performance with a luxury feel',
      'Worked with stakeholders and developers from first sketch to handoff',
    ],
    decisions: [
      { t: 'One main metric per screen', d: 'Lifters scan mid-set, they don’t read. Calmer screens, faster reads.' },
      { t: 'Confirm every set', d: 'Small wins after each set make logging feel rewarding, not clerical.' },
      { t: 'Moments for PRs and streaks', d: 'Recognition brings people back, so milestones get their own states.' },
      { t: 'A glanceable rest timer', d: 'Rest is part of the set, so the timer stays visible without interrupting.' },
    ],
    screens: ['core-1', 'core-2', 'core-3', 'core-4', 'core-5', 'onboarding-1', 'other-1'],
    takeaway: 'The luxury wasn’t in more. It was in removing everything that wasn’t earning its place.',
  },
  {
    slug: 'notch', name: 'Notch', art: 'notch', tint: '#ECEBF5',
    headline: 'A small home in the notch.',
    intro: 'A native Mac app that lives in the MacBook notch. Clipboard, teleprompter, music, calendar and focus, one hover away.',
    oneLiner: 'A native Mac app that turns the MacBook notch into a small, useful home.',
    kind: 'Side project', year: '2026', platform: 'macOS', role: 'Design and build, solo', status: 'In daily use',
    brief: 'Notch opens from the MacBook notch: clipboard, teleprompter, music, calendar, focus and a drop shelf. Its wings also show when my Claude Code sessions are running, ready, or need me.',
    did: [
      'Designed a clickable mockup and tokens before any screen was built',
      'Built it with Claude Code as a native app: SF Pro, SF Symbols, pure black, spring motion',
      'Kept it private by design: nothing leaves the Mac, no paid APIs',
    ],
    decisions: [
      { t: 'Design before code', d: 'Every screen was approved as a mockup first, so the build never guessed.' },
      { t: 'A teleprompter that stays out of the way', d: 'Paste and go. My voice moves the highlight line by line.' },
      { t: 'Status in the wings', d: 'Running, ready (with a sound) or needs you. No window switching.' },
    ],
    scenes: ['a', 'b'],
    now: 'In daily use. Meet controls and multi-select clips are next.',
  },
  {
    slug: 'content-studio', name: 'Content Studio', art: 'studio', tint: '#F1EEFF',
    headline: 'I direct. Claude edits.',
    intro: 'My own reel editor for Mac. I drop in a take and a brief, and Claude edits it in code: captions, graphics, effects and sound from my own library.',
    oneLiner: 'My own reel editor. Claude does the edit in code, I direct.',
    kind: 'Side project', year: '2026', platform: 'macOS', role: 'Design and build, solo', status: 'In progress',
    brief: 'I drop in a take with references and brief Claude inside the app. It builds a style guide for the reel, then edits in code: captions, graphics, effects and sound from my own library.',
    did: [
      'Designed the app: ideas, projects, timeline, brand, effects and sound pages',
      'Built a reusable effects library: Grid Flash, Letterbox Shrink, Blur Cut',
      'Made the brand kit the single source of truth for every reel',
    ],
    decisions: [
      { t: 'A timeline for notes, not cutting', d: 'Frame-pinned comments and small fixes. Claude does the heavy lifting.' },
      { t: 'Only my own sounds', d: 'Every sound effect comes from my library, never generated.' },
      { t: 'Nothing posts without me', d: 'Reels go to Instagram only after I press post.' },
    ],
    scenes: ['a', 'b'],
    now: 'Finishing the graphics round, then Instagram comments and insights.',
  },
]

// What the Work list shows for each project.
export const LIST: Record<string, { lines: [string, string]; tags: string[]; video?: string; poster?: string; title?: string }> = {
  sakha: {
    lines: ['I’ve lived away from my parents for 11 years. Sakha is the companion I wanted for them: medicines, readings and documents in one place, with the family kept in the loop.',
      'Designed for one person, a woman in her late sixties, in Hindi and English. Live since September 2026 and used by families, starting with my own.'],
    tags: ['Research, design and build', 'Phone web app', 'Live'],
  },
  'dmat-prep': {
    title: 'dMAT Prep Tool',
    lines: ['The dMAT is a brand-new test for German master’s applicants, and when it launched there was almost nothing to practise on. I was sitting it myself, so I designed and built the practice hub I wanted.',
      'Every question is checked by a solver before it ships, the mocks run on the real clock, and every fact traces back to an official source. 700+ people found it by word of mouth.'],
    tags: ['Design and build', 'Web app', 'Live'], video: '/work/dmat/walk.mp4', poster: '/work/dmat/walk-poster.webp',
  },
  'era-fit': {
    lines: ['A premium fitness app for serious lifters that still welcomes beginners. Workouts, progress and competition in one place.',
      'I designed it at Appeneure from the first flows to developer handoff, with one rule on every screen: one main number, everything else steps back.'],
    tags: ['Client work', 'iOS and Android'],
  },
  'content-studio': {
    lines: ['Editing was the part I dreaded, so reels sat half-done for days. I built one Mac app for the whole loop: ideas, the edit, my brand and posting.',
      'Now I direct and Claude edits, in my brand, rendered on my Mac. Nothing posts until I press Post.'],
    tags: ['Design and build', 'macOS', 'AI agent'], video: '/work/studio/walk.mp4', poster: '/work/studio/walk-poster.webp',
  },
  notch: {
    lines: ['A native Mac app that turns the MacBook notch into a small home: clipboard, teleprompter, music, calendar, focus and a drop shelf.',
      'Closed, it shows only what is live, including my Claude Code sessions. Designed and approved as a prototype first, then built with Claude Code.'],
    tags: ['Design and build', 'macOS', 'Native'], video: '/work/notch/walk-crop.mp4', poster: '/work/notch/walk-crop-poster.webp',
  },
}

const ORDER = ['dmat-prep', 'sakha', 'era-fit', 'content-studio', 'notch']
PROJECTS.sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug))

export const projectBySlug = (slug: string) => PROJECTS.find(p => p.slug === slug)
