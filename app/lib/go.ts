'use client'

// Navigate with a page transition: the current page sinks back and dims while the
// new one rises from the bottom as a sheet with rounded top corners (after
// ashishtewari.in). It uses the browser's View Transitions API. The browser holds
// a picture of the old page, we navigate, and once the new page has rendered
// (PageSignal tells us) it animates between the two. Browsers without the API,
// or visitors who prefer reduced motion, get a plain navigation or a short fade.
// The animation itself lives in app/transitions.css.

type Router = { push: (href: string) => void }

let arrived: (() => void) | null = null
let busy = false

// Called by <PageSignal /> in the root layout after every route change commits.
export function pageArrived() {
  const done = arrived
  arrived = null
  done?.()
}

export function go(router: Router, href: string) {
  const d = document as Document & { startViewTransition?: (cb: () => Promise<void>) => { finished: Promise<void> } }
  const here = location.pathname.replace(/\/+$/, '') || '/'
  const there = href.split(/[?#]/)[0].replace(/\/+$/, '') || '/'
  if (!d.startViewTransition || there === here || busy) { router.push(href); return }
  busy = true
  const t = d.startViewTransition(() => new Promise<void>(resolve => {
    // (no requestAnimationFrame here: the browser pauses frames while it holds the old picture)
    const finish = () => { window.scrollTo(0, 0); window.setTimeout(resolve, 0) }
    arrived = finish
    window.setTimeout(() => { if (arrived === finish) { arrived = null; finish() } }, 1500) // never hang
    router.push(href)
  }))
  t.finished.finally(() => { busy = false })
}
