// Case-study content. Every number here was measured or stated by Dhairya, and
// every image is a real screen or recording of the app (dMAT Prep recorded from
// its own code, Notch from its approved prototype and the app's review renders,
// Content Studio from the app's own screenshots, Sakha from the live app's own code
// rendered with sample data).

import type { Case } from './case/types'
import { Shot, Phone } from './case/kit'
import { Row, Cap, Strip } from './case/visuals'
import { NotchTry } from './notch/NotchProto'
import { SakhaPhones } from './showcase/Sakha'

const D = '/work/dmat/'
const N = '/work/notch/'
const S = '/work/studio/'
const E = '/work/era/'

const dmat: Case = {
  slug: 'dmat-prep',
  name: 'dMAT Prep',
  tagline: 'Practice for a test nobody had practised for.',
  intro: 'A free practice hub for the dMAT, a brand-new test for Indian applicants to German master’s programmes. I was sitting it myself, so I designed and built the tool I wished existed.',
  facts: [['Role', 'Design and build, solo'], ['Built with', 'Next.js, Claude Code'], ['Platform', 'Web, desktop and phone'], ['Status', 'Live, free in beta']],
  link: { label: 'dmatprep.vercel.app', href: 'https://dmatprep.vercel.app' },
  glance: {
    problem: 'A new exam, almost no practice material, and guides with wrong facts.',
    approach: 'Solver-checked questions, mocks on the real clock, every fact sourced.',
    outcome: '700+ people prepared with it. After sitting the exam, I rebuilt it to match.',
  },
  bento: [
    { kind: 'img', src: D + 'ls-practice.webp', pos: '22% 30%', at: [1, 1, 3, 2] },
    { kind: 'video', src: D + 'walk.mp4', poster: D + 'walk-poster.webp', hero: true, at: [4, 1, 6, 3] },
    { kind: 'node', node: <div className="cb-logo"><i>D</i><span>dMAT Prep</span></div>, at: [10, 1, 3, 1] },
    { kind: 'img', src: D + 'm-ls.webp', fit: 'contain', bg: '#F3F2F0', pos: 'center top', at: [10, 2, 3, 3] },
    { kind: 'stat', n: '700+', l: 'people practised with it, found by word of mouth', tone: 'accent', at: [1, 3, 3, 1] },
    { kind: 'swatch', colors: [['#2F4BFF', 'Action'], ['#F2B33D', 'Pro'], ['#0F9D8A', 'Equations'], ['#A63A8C', 'Latin']], at: [1, 4, 3, 1] },
    { kind: 'img', src: D + 'dashboard.webp', pos: 'left top', at: [4, 4, 6, 3] },
    { kind: 'img', src: D + 'timed.webp', pos: '0% 0%', at: [1, 5, 3, 2] },
    { kind: 'stat', n: '25:00', l: 'per subtest, on the real clock', tone: 'dark', at: [10, 5, 3, 1] },
    { kind: 'text', t: 'Every claim is sourced.', s: 'Graded stated, demonstrated, inferred or unknown.', tone: 'light', at: [10, 6, 3, 1] },
  ],
  chapters: [
    {
      id: 'questions', kicker: 'Practice', title: 'Questions you can trust',
      text: 'Every question is generated from the exam’s rules and checked by a solver. It only ships with exactly one right answer, and a reason why each wrong one is wrong.',
      visual: <div className="v-mods">
        <div className="v-mod"><span className="v-mod-k">Module 1</span>
          <ul>{([['Figure Sequences', '#2F4BFF'], ['Latin Squares', '#A63A8C'], ['Mathematical Equations', '#0F9D8A']] as const).map(([t, c]) => <li key={t} style={{ ['--tint' as string]: c }}>{t}</li>)}</ul>
        </div>
        <div className="v-mod"><span className="v-mod-k">Module 2</span><ul><li>General Academic</li></ul></div>
      </div>,
    },
    {
      id: 'feedback', kicker: 'Learning', title: 'Feedback that teaches the next one', layout: 'split',
      text: 'Hints stay hidden until you ask. After answering, you get the key insight, the full working, and a tip for spotting the pattern faster.',
      visual: <Shot video={D + 'solution.mp4'} poster={D + 'solution-poster.webp'} url="dmatprep.vercel.app/practice" />,
    },
    {
      id: 'clock', kicker: 'Exam day', title: 'Practise on the real clock', layout: 'split',
      text: 'Twenty tasks in twenty-five minutes, no notes. Timed sets and four fixed mocks make the last week feel like the actual sitting.',
      visual: <Shot video={D + 'timed.mp4'} poster={D + 'timed-poster.webp'} url="dmatprep.vercel.app/practice/timed" />,
    },
  ],
  results: [{ n: '700+', l: 'unique users' }, { n: '2,500+', l: 'sessions' }, { n: '~10 min', l: 'average visit' }, { n: '85%', l: 'scroll depth' }],
  resultsNote: 'No ads, no launch. Applicants found it and shared it with each other.',
  note: 'dMAT Prep is an independent resource, not affiliated with g.a.s.t. or APS India. Before and after screens are the live September build and today’s build.',
  iteration: {
    title: 'Then I sat the exam, and rebuilt it',
    text: 'Version one came from the official preparation material. Sitting the real dMAT showed me where that material fell short. I compared notes with other applicants from the same sitting and rebuilt the tool around what we found. Latin Squares felt closest to the real thing, so I left them alone.',
    steps: [
      { when: 'Aug 2026', title: 'Version one, public beta', text: 'Built from the official preparation material: three subtests, timed sets and one mock.' },
      { when: '26 Sep 2026', title: 'I sat the dMAT', text: 'With my own tool as my main preparation.', mark: true },
      { when: 'Oct to Nov', title: 'Comparing notes', text: 'Talked to other applicants from the sitting, then audited every question against what we saw.' },
      { when: 'Nov 2026', title: 'Version two', text: '80 new, harder questions, a full sitting with the break, and a new interface.' },
    ],
    lessons: [
      { t: 'The equations were harder', before: 'Every equation system in the bank was simple and linear.', after: 'Harder, multi-step systems, clearly marked as going beyond the official samples.' },
      { t: 'The figures moved more', before: 'No sequence could have more than two rotating symbols.', after: 'Sequences with three or four rotating, look-alike shapes.' },
      { t: 'The clock was its own test', before: 'Mocks covered only the first half of the day.', after: 'A full sitting: three 25-minute parts, the 30-minute break, then General Academic at its real pace.' },
      { t: 'Not everything was real', before: '86 questions used a movement the official rules never mention.', after: 'Taken out of practice, and the guide that taught it corrected.' },
    ],
    compare: [
      { name: 'Timed sitting', before: D + 'v1-timed.webp', after: D + 'v2-timed.webp', beforeLabel: 'September, before the exam', afterLabel: 'November, after' },
      { name: 'Test page', before: D + 'v1-test.webp', after: D + 'v2-test.webp', beforeLabel: 'September, before the exam', afterLabel: 'November, after', note: 'one mock became four, plus a full sitting' },
    ],
  },
}

const notch: Case = {
  slug: 'notch',
  name: 'Notch',
  tagline: 'Quiet until you need it.',
  intro: 'A native Mac app that turns the MacBook notch into a small home for the things I reach for all day: clipboard, teleprompter, music, calendar, focus and a drop shelf.',
  facts: [['Role', 'Design, directing Claude Code'], ['Built with', 'Swift and SwiftUI'], ['Platform', 'macOS, notched MacBooks'], ['Status', 'In daily use']],
  glance: {
    problem: 'Small everyday tools scattered across apps, while the notch sits idle.',
    approach: 'Design and approve a prototype first, then direct Claude Code to build it natively.',
    outcome: 'A Mac app I use every day. Everything stays on the Mac.',
  },
  bentoBg: '#E9E8EE',
  bento: [
    { kind: 'img', src: N + 'app-icon.webp', fit: 'contain', pad: true, bg: '#1C1C1E', at: [1, 1, 3, 2] },
    { kind: 'video', src: N + 'walk-crop.mp4', poster: N + 'walk-crop-poster.webp', hero: true, at: [4, 1, 6, 3] },
    { kind: 'text', t: 'Most apps fight for your attention. The best ones wait for it.', tone: 'dark', at: [10, 1, 3, 2] },
    { kind: 'img', src: N + 'a-clipboard-thumbnails.webp', pos: 'center 30%', at: [1, 3, 3, 2] },
    { kind: 'img', src: N + 'k-claude-running-and-ready.webp', fit: 'contain', bg: '#2A2D36', at: [10, 3, 3, 1] },
    { kind: 'stat', n: '7', l: 'tabs, one hover away', tone: 'accent', at: [10, 4, 3, 1] },
    { kind: 'img', src: N + 'c-settings-permissions-profiles.webp', pos: 'center 40%', at: [4, 4, 6, 3] },
    { kind: 'swatch', colors: [['#30D158', 'Live'], ['#FF9F0A', 'Focus'], ['#FF453A', 'End'], ['#0A84FF', 'Action']], at: [1, 5, 3, 1] },
    { kind: 'text', t: 'Nothing leaves the Mac.', s: 'The only network is 127.0.0.1.', tone: 'light', at: [1, 6, 3, 1] },
    { kind: 'img', src: N + 'k-claude-needs-you.webp', fit: 'contain', bg: '#2A2D36', at: [10, 5, 3, 1] },
    { kind: 'img', src: N + 'k-claude-ready-moment.webp', fit: 'contain', bg: '#2A2D36', at: [10, 6, 3, 1] },
  ],
  chapters: [
    {
      id: 'closed', kicker: 'Restraint', title: 'Closed, it only shows what’s live', layout: 'split',
      text: 'A strict priority decides what the closed notch shows: a call, a timer, charging, focus, music, and my Claude Code sessions.',
      visual: <Strip dark items={[
        { src: N + 'k-claude-running.webp', label: 'A session running' },
        { src: N + 'k-claude-ready-moment.webp', label: 'Ready, with a soft sound' },
        { src: N + 'k-claude-needs-you.webp', label: 'Needs you' },
        { src: N + 'k-claude-next-to-music.webp', label: 'Sharing the wing with music' },
      ]} />,
    },
    {
      id: 'private', kicker: 'Privacy', title: 'Nothing leaves the Mac',
      text: 'Permissions are asked only when a feature needs them. No screen recording, no accessibility access, nothing sent anywhere.',
      visual: <Shot src={N + 'c-settings-permissions-profiles.webp'} chrome="none" className="v-dark-shot"
        notes={[{ x: 70, y: 18, text: 'asked only when needed', side: 'l', w: 150 }]} />,
    },
    {
      id: 'prototype', kicker: 'Try it', title: 'The approved prototype, live', layout: 'full',
      text: 'Every screen was designed and approved as a clickable prototype before any code. Hover the notch, switch tabs, or plug in the charger.',
      visual: <NotchTry />,
    },
  ],
  noOutcome: true,
  results: [{ n: '7', l: 'tabs in the notch' }, { n: '0', l: 'data sent off the Mac' }, { n: 'Daily', l: 'in my own use' }],
}

const studio: Case = {
  slug: 'content-studio',
  name: 'Content Studio',
  tagline: 'I stopped editing. Now I direct.',
  intro: 'My own Mac app for making Instagram Reels. I record a take and say what I want. Claude edits it in code, in my brand, and I review and approve. Nothing posts without my click.',
  facts: [['Role', 'Design, directing Claude Code'], ['Built with', 'Electron, React, Agent SDK'], ['Platform', 'macOS'], ['Status', 'In use for my reels']],
  glance: {
    problem: 'Editing was the part I dreaded. Reels sat half-done for days, so I kept putting them off.',
    approach: 'One app for the whole loop, from idea to posted reel, with Claude as the editor and me as the director.',
    outcome: 'One app now takes a reel from idea to posted, and I direct instead of edit.',
  },
  bentoBg: '#1A1A1C',
  bento: [
    { kind: 'img', src: S + 'app-home.webp', pos: 'center 34%', at: [1, 1, 3, 2] },
    { kind: 'video', src: S + 'walk.mp4', poster: S + 'walk-poster.webp', hero: true, at: [4, 1, 6, 3] },
    { kind: 'img', src: S + 'plan-card.webp', pos: 'center 8%', at: [10, 1, 3, 4] },
    { kind: 'text', t: 'I direct. Claude edits.', tone: 'accent', at: [1, 3, 3, 1] },
    { kind: 'img', src: S + 'icon.webp', fit: 'contain', pad: true, bg: '#111', at: [1, 4, 3, 1] },
    { kind: 'img', src: S + 'workspace.webp', pos: 'left top', at: [4, 4, 6, 3] },
    { kind: 'img', src: S + 'brand.webp', pos: '40% 20%', at: [1, 5, 3, 2] },
    { kind: 'text', t: 'Nothing is posted without my click.', tone: 'light', at: [10, 5, 3, 1] },
    { kind: 'img', src: S + 'effects.webp', pos: '60% 30%', at: [10, 6, 3, 1] },
  ],
  chapters: [
    {
      id: 'origin', kicker: 'How it started', title: 'From bits and pieces to one place', layout: 'split',
      text: 'When I found out Claude could edit video, I used it piece by piece: captions here, a graphic there. I wanted the whole thing end to end, so I wrote my brand down as rules and built an app around it.',
      visual: <Shot src={S + 'app-home.webp'} chrome="none" className="v-dark-shot"
        notes={[{ x: 50, y: 40, text: 'drop a take and say what you want', side: 'r', w: 170 }]} />,
    },
    {
      id: 'direct', kicker: 'Directing', title: 'I give direction. Claude does the edit.',
      text: 'I brief Claude like I would an editor. It plans every moment with a reason, I approve, it builds. If something is off, I point at the frame and say what’s wrong.',
      visual: <Shot src={S + 'workspace.webp'} chrome="none" className="v-dark-shot"
        notes={[{ x: 77, y: 16, text: 'approve, or ask for changes', side: 'l', w: 150 }, { x: 9, y: 80, text: 'one lane per kind of edit', side: 'r', w: 150 }]} />,
    },
    {
      id: 'brand', kicker: 'Brand', title: 'My brand is the source of truth', layout: 'split',
      text: 'Colours, type, captions, effects and sounds live in the app. Claude follows them on every reel and can only propose a change, which I approve.',
      visual: <div className="v-stack"><Shot src={S + 'brand.webp'} chrome="none" className="v-dark-shot" /><Shot src={S + 'effects.webp'} chrome="none" className="v-dark-shot" /></div>,
    },
    {
      id: 'loop', kicker: 'Ideas and tracking', title: 'Ideas in, lessons out',
      text: 'Every idea gets a home, and Claude helps turn it into a script and then a reel. After posting, views and comments come back in, with a note on what worked and what to try next.',
      visual: <Row className="v-two">
        <Cap label="Ideas, from script to reel"><Shot src={S + 'proto-ideas.webp'} chrome="none" className="v-dark-shot" /></Cap>
        <Cap label="What each reel teaches"><Shot src={S + 'proto-insights.webp'} chrome="none" className="v-dark-shot" /></Cap>
      </Row>,
    },
    {
      id: 'post', kicker: 'Control', title: 'Nothing goes out without my click', layout: 'split',
      text: 'The post screen shows exactly what will be published. Claude drafts replies to comments, but has no tool to post, reply or delete on its own.',
      visual: <div className="v-stack"><Shot src={S + 'post-review.webp'} chrome="none" className="v-dark-shot" /><Shot src={S + 'posted.webp'} chrome="none" className="v-dark-shot" /></div>,
    },
  ],
  resultsNote: 'Editing used to be the reason a reel didn’t get made. Now it’s the quick part.',
  wins: [
    { t: 'Idea to post, end to end', d: 'Ideas, scripts, edits, captions and posting all happen in one app, so nothing gets lost between tools.' },
    { t: 'Edits in my brand, one click to approve', d: 'Colours, type, captions, effects and sounds are set once. Every edit follows them, and I approve it with a click.' },
    { t: 'Real performance, not guesses', d: 'Views and comments come back in after posting, with a note on what worked and what to try next.' },
  ],
  note: 'The Ideas and insights screens are from the approved prototype, with sample data.',
  iteration: {
    subtle: true,
    title: 'Prototype first, then every reel became a test',
    text: 'I designed the whole app as a clickable prototype and approved it before any code. After that, each reel I made surfaced something to fix.',
    steps: [
      { when: '29 Nov', title: 'Prototype approved', text: 'Every page, clickable, with sample data.' },
      { when: '30 Nov', title: 'The editor and Instagram', text: 'Editing, graphics, then comments and insights.' },
      { when: '8 Dec', title: 'Round 27', text: 'Small fixes, found while making real reels.', mark: true },
    ],
    compare: [{ name: 'Home', before: S + 'proto-home.webp', after: S + 'app-home.webp', beforeLabel: 'Prototype', afterLabel: 'The app today', dark: true }],
  },
}

const sakha: Case = {
  slug: 'sakha',
  name: 'Sakha',
  tagline: 'Part of their care, from far away.',
  intro: 'A daily health companion for parents who live on their own, and for their children who live far away. Medicines, readings and documents in one place, with the family kept in the loop.',
  facts: [['Role', 'Research, design and build, solo'], ['Built with', 'Figma, Next.js, Claude Code'], ['Platform', 'Phone web app, Android first'], ['Status', 'Live since September 2026']],
  link: { label: 'sakha.dhairya.work', href: 'https://sakha.dhairya.work' },
  glance: {
    problem: 'Parents manage their medicines on their own, and children living away want to help but have no way in.',
    approach: 'Design for one person: a woman in her late sixties who needs her reading glasses, whose hands aren’t always steady, and who trusts WhatsApp more than apps.',
    outcome: 'Live since September 2026, and used by families, starting with my own.',
  },
  bento: [],
  chapters: [
    {
      id: 'research', kicker: 'Research', title: 'Everyone wanted the same thing',
      text: 'I spoke with adult children living away from home, parents on daily medicines, and doctors. What they asked for decided what Sakha does, and what it leaves out.',
      visual: <div className="v-heard">
        <div><b>5+</b><span>Children living away</span><p>Wanted to be more involved in their parents’ health.</p></div>
        <div><b>3+</b><span>Parents on daily medicines</span><p>Wanted reminders, one place for documents, and to see their progress.</p></div>
        <div><b>2+</b><span>Doctors</span><p>Keeping the family in sync, with everything in one place, was what stood out.</p></div>
      </div>,
    },
    {
      id: 'today', kicker: 'Her day', title: 'Only today, and one tap to confirm',
      text: 'Home shows today’s medicines by morning, afternoon and evening, the readings to record and a walk to log. A dose can be confirmed at any time, and nothing is ever called “missed”.',
      visual: <SakhaPhones items={[
        { src: 'home', label: 'Today, one card per time of day' },
        { src: 'record', label: 'A ruler to pick the reading, no typing' },
        { src: 'meds', label: 'Her medicines and when she takes them' },
      ]} />,
    },
    {
      id: 'family', kicker: 'Family', title: 'One screen for the family, one day at a time',
      text: 'A son or daughter sees her day on a single screen: which medicines are confirmed, the readings she recorded, and every document. They can add a reading or a report. Only she confirms a dose or changes anything.',
      visual: <SakhaPhones items={[
        { src: 'family', label: 'Her day, at a glance' },
        { src: 'fam-cal', label: 'Any past day, exactly as it was' },
        { src: 'profile', label: 'The family she invited' },
      ]} />,
    },
    {
      id: 'health', kicker: 'Health', title: 'Readings she can follow over time',
      text: 'Sugar, blood pressure and weight, each with its history and a chart that shows the typical range. Weight has no range, on purpose. Sakha keeps records and never diagnoses.',
      visual: <SakhaPhones items={[
        { src: 'health', label: 'Medicines, readings and documents together' },
        { src: 'sugar', label: 'The typical range, drawn on the chart' },
        { src: 'bp', label: 'Two readings, two bands' },
      ]} />,
    },
    {
      id: 'language', kicker: 'Language', title: 'Hindi from the very first screen',
      text: 'The first thing Sakha asks is which language she’s comfortable with. Every screen, date and reminder works in Hindi and English, and numbers stay 0–9, the way her glucometer prints them.',
      visual: <SakhaPhones items={[
        { src: 'lang', label: 'Her language, asked first' },
        { src: 'home-hi', label: 'Home, in Hindi' },
        { src: 'health-hi', label: 'Health, in Hindi' },
      ]} />,
    },
  ],
  iteration: {
    title: 'What I cut, and why',
    text: 'I wrote the PRD and information architecture before building, designed the component library in Figma, then directed Claude Code screen by screen. Every feature had to earn its place on her screen.',
    steps: [
      { when: 'Aug 2026', title: 'Research and the PRD', text: 'Conversations with families and doctors, then a frozen V1 spec.' },
      { when: '26 Aug', title: 'The build starts', text: 'From a 14-component library made in Figma.' },
      { when: '30 Aug', title: 'The mood check-in goes', text: 'Nothing in the app ever used the answer.' },
      { when: '2 Sep', title: 'Family View, rebuilt', text: 'One screen, one day.' },
      { when: 'Sep 2026', title: 'Live', text: 'Eight days of building, at sakha.dhairya.work.', mark: true },
    ],
    lessons: [
      { t: 'Fewer fields to add a medicine', before: 'Dosage, before or after food, start and end dates.', after: 'A name and the times of day. A condition and a note are optional.' },
      { t: 'Stop asking how she feels', before: 'A daily mood check-in on Home.', after: 'Removed. Nothing in the app ever used the answer.' },
      { t: 'One screen for the family', before: 'Her information spread across several screens.', after: 'Family View: her day on one screen, with no menus to learn.' },
      { t: 'Updates that arrive on time', before: 'Family updates took up to 53 seconds to arrive.', after: 'Under a second, with a timer as the safety net.' },
    ],
  },
  results: [{ n: '1', l: 'tap to confirm a dose' }, { n: '2', l: 'languages, Hindi and English' }, { n: '30', l: 'curated videos in the Library' }, { n: '8', l: 'days from first commit to launch' }],
  resultsNote: 'A hospital in my hometown recognised the project with a certificate. The open problem now is habit: parents are set in their routines, so making Sakha part of their day is what I’m working on next.',
  footnote: 'The screens are the live app’s own code, shown with sample data. Sakha keeps records and reminders; it does not give medical advice.',
}

const era: Case = {
  slug: 'era-fit',
  name: 'ERA Fit',
  tagline: 'Every set should feel like a win.',
  intro: 'A premium fitness app for serious lifters that still welcomes beginners. I was the sole designer, from the first flows to developer handoff.',
  facts: [['Role', 'Sole designer, at Appeneure'], ['Platform', 'iOS and Android'], ['Timeline', 'Two-week sprint, May 2026'], ['Client', 'A fitness brand in Norway']],
  glance: {
    problem: 'Fitness apps are either dense for veterans or overly cheerful for beginners.',
    approach: 'A calm, premium language: one main number per screen, gold for every win.',
    outcome: 'Designed end to end and handed off in two weeks.',
  },
  bentoBg: '#121212',
  bento: [
    { kind: 'img', src: E + 'core-2.webp', fit: 'contain', bg: '#1B1B1B', at: [1, 1, 3, 3] },
    { kind: 'node', node: <div className="cb-era">{['core-3', 'core-4', 'core-5'].map(s => <img key={s} src={E + s + '.webp'} alt="" />)}</div>, hero: true, bg: '#1B1B1B', at: [4, 1, 6, 3] },
    { kind: 'text', t: 'One main number per screen.', s: 'Lifters scan mid-set, they don’t read.', tone: 'dark', at: [10, 1, 3, 2] },
    { kind: 'img', src: E + 'onboarding-1.webp', fit: 'contain', bg: '#1B1B1B', at: [10, 3, 3, 3] },
    { kind: 'img', src: E + 'core-6.webp', fit: 'contain', bg: '#1B1B1B', at: [1, 4, 3, 3] },
    { kind: 'node', node: <div className="cb-era">{['core-7', 'core-8', 'core-9'].map(s => <img key={s} src={E + s + '.webp'} alt="" />)}</div>, bg: '#1B1B1B', at: [4, 4, 6, 3] },
    { kind: 'text', t: 'Luxury is what you leave out.', tone: 'light', at: [10, 6, 3, 1] },
  ],
  chapters: [
    {
      id: 'feel', kicker: 'Feel', title: 'Premium, without feeling intimidating',
      text: 'Dark, quiet and generous with space. Serif type and gold make it feel elevated, while the flows stay simple for beginners.',
      visual: <Row className="v-phones">{['onboarding-1', 'onboarding-2', 'onboarding-3'].map(s => <Phone key={s} src={E + s + '.webp'} />)}</Row>,
    },
    {
      id: 'metric', kicker: 'Focus', title: 'One main number per screen',
      text: 'Lifters glance at their phone mid-set. Each screen leads with one number, and everything else steps back.',
      visual: <Row className="v-phones">{['core-2', 'core-3', 'core-4', 'core-5'].map(s => <Phone key={s} src={E + s + '.webp'} />)}</Row>,
    },
    {
      id: 'wins', kicker: 'Reward', title: 'Every set feels like a win',
      text: 'Gold replaces green for success. Personal records and streaks get their own moments.',
      visual: <Row className="v-phones">{['core-6', 'core-7', 'core-8'].map(s => <Phone key={s} src={E + s + '.webp'} />)}</Row>,
    },
  ],
}

export const CASES: Record<string, Case> = { 'dmat-prep': dmat, sakha, notch, 'content-studio': studio, 'era-fit': era }
