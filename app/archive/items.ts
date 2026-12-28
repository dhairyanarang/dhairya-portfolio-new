// The archive: older projects and extra screens, all from work already on the site.
// Group facts come from each project's own case study. Thumbnails live in /public/archive.

export type Group = { id: string; name: string; note: string; href: string }
export type Item = { id: string; g: string; label: string; w: number; h: number; full: string }

export const GROUPS: Group[] = [
  { id: 'onekey', name: 'OneKey', note: 'A voice-first second brain. Sole UX/UI designer for 8 months, across iOS, Android, watchOS and macOS.', href: '/work/onekey' },
  { id: 'ono', name: 'ONO Ark', note: 'Connected experiences for an agri-commerce ecosystem in Bengaluru. In-house UI/UX designer for 8 months.', href: '/work/ono' },
  { id: 'myroom', name: 'MyRoom', note: 'A trust-first accommodation platform for people moving to new cities. Personal project, 14 days.', href: '/work/myroom' },
  { id: 'era1', name: 'ERA Fit, first sprint', note: 'The first two-week design sprint for a luxury fitness app, before ERA Fit.', href: '/work/luxury-fitness-app' },
  { id: 'era', name: 'ERA Fit', note: 'A premium fitness app that makes consistency feel rewarding. Designed at Appeneure.', href: '/work/era-fit' },
  { id: 'notch', name: 'Notch', note: 'A native Mac app that turns the MacBook notch into a small, useful home.', href: '/work/notch' },
  { id: 'studio', name: 'Content Studio', note: 'My own reel editor. Claude does the edit in code, I direct.', href: '/work/content-studio' },
  { id: 'dmat', name: 'dMAT Prep', note: 'A free practice hub for the dMAT, used by 700+ applicants.', href: '/work/dmat-prep' },
]

export const ITEMS: Item[] = [
  { id: 'onekey-hero', g: 'onekey', label: 'Overview', w: 720, h: 437, full: '/work/onekey/hero.webp' },
  { id: 'onekey-mac', g: 'onekey', label: 'Mac app', w: 720, h: 462, full: '/work/onekey/mac-1.webp' },
  { id: 'onekey-mac2', g: 'onekey', label: 'Mac app', w: 720, h: 462, full: '/work/onekey/mac-2.webp' },
  { id: 'onekey-watch', g: 'onekey', label: 'Watch app', w: 720, h: 540, full: '/work/onekey/watch.webp' },
  { id: 'onekey-core1', g: 'onekey', label: 'App screen', w: 348, h: 720, full: '/work/onekey/core-1.webp' },
  { id: 'onekey-core3', g: 'onekey', label: 'App screen', w: 348, h: 720, full: '/work/onekey/core-3.webp' },
  { id: 'onekey-onb', g: 'onekey', label: 'Onboarding', w: 348, h: 720, full: '/work/onekey/onboarding-1.webp' },
  { id: 'ono-hero', g: 'ono', label: 'Overview', w: 720, h: 437, full: '/work/ono/hero.webp' },
  { id: 'ono-before', g: 'ono', label: 'Before the redesign', w: 520, h: 720, full: '/work/ono/before.webp' },
  { id: 'ono-after', g: 'ono', label: 'After the redesign', w: 520, h: 720, full: '/work/ono/after.webp' },
  { id: 'ono-mos', g: 'ono', label: 'mOS', w: 557, h: 720, full: '/work/ono/mos-inside.webp' },
  { id: 'ono-cash', g: 'ono', label: 'CASH', w: 576, h: 720, full: '/work/ono/cash-inside.webp' },
  { id: 'ono-nav', g: 'ono', label: 'Navigation', w: 273, h: 720, full: '/work/ono/nav-2.webp' },
  { id: 'myroom-hero', g: 'myroom', label: 'Overview', w: 720, h: 437, full: '/work/myroom/hero.webp' },
  { id: 'myroom-pdp', g: 'myroom', label: 'Listing page', w: 576, h: 720, full: '/work/myroom/myroom-pdp.webp' },
  { id: 'myroom-compare', g: 'myroom', label: 'Comparing options', w: 353, h: 720, full: '/work/myroom/compare-1.webp' },
  { id: 'myroom-compare2', g: 'myroom', label: 'Comparing options', w: 353, h: 720, full: '/work/myroom/compare-2.webp' },
  { id: 'era1-hero', g: 'era1', label: 'Overview', w: 720, h: 437, full: '/work/luxury-fitness-app/hero.webp' },
  { id: 'era1-core2', g: 'era1', label: 'App screen', w: 348, h: 720, full: '/work/luxury-fitness-app/core-2.webp' },
  { id: 'era1-core5', g: 'era1', label: 'App screen', w: 348, h: 720, full: '/work/luxury-fitness-app/core-5.webp' },
  { id: 'era1-onb', g: 'era1', label: 'Onboarding', w: 348, h: 720, full: '/work/luxury-fitness-app/onboarding-2.webp' },
  { id: 'era-core1', g: 'era', label: 'App screen', w: 348, h: 720, full: '/work/era/core-1.webp' },
  { id: 'era-core4', g: 'era', label: 'App screen', w: 348, h: 720, full: '/work/era/core-4.webp' },
  { id: 'era-onb', g: 'era', label: 'Onboarding', w: 348, h: 720, full: '/work/era/onboarding-1.webp' },
  { id: 'era-other', g: 'era', label: 'Profile and more', w: 348, h: 720, full: '/work/era/other-2.webp' },
  { id: 'notch-clip', g: 'notch', label: 'Clipboard', w: 720, h: 326, full: '/work/notch/a-clipboard-thumbnails.webp' },
  { id: 'notch-settings', g: 'notch', label: 'Settings', w: 720, h: 441, full: '/work/notch/c-settings-permissions-profiles.webp' },
  { id: 'notch-sheet', g: 'notch', label: 'Screens', w: 422, h: 720, full: '/work/notch/sheet.webp' },
  { id: 'studio-brand', g: 'studio', label: 'Brand kit', w: 720, h: 468, full: '/work/studio/brand.webp' },
  { id: 'studio-effects', g: 'studio', label: 'Effects library', w: 720, h: 468, full: '/work/studio/effects.webp' },
  { id: 'studio-sfx', g: 'studio', label: 'Sound effects', w: 720, h: 468, full: '/work/studio/sfx.webp' },
  { id: 'studio-proto', g: 'studio', label: 'Insights, early prototype', w: 720, h: 468, full: '/work/studio/proto-insights.webp' },
  { id: 'dmat-fs', g: 'dmat', label: 'Figure sequence question', w: 720, h: 627, full: '/work/dmat/q-fs.webp' },
  { id: 'dmat-scoring', g: 'dmat', label: 'Scoring', w: 720, h: 450, full: '/work/dmat/scoring.webp' },
  { id: 'dmat-mobile', g: 'dmat', label: 'Test on a phone', w: 333, h: 720, full: '/work/dmat/m-test.webp' },
  { id: 'dmat-sources', g: 'dmat', label: 'Official sources', w: 720, h: 450, full: '/work/dmat/sources.webp' },
]

export const groupOf = (id: string) => GROUPS.find(g => g.id === id)!
