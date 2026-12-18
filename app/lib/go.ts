'use client'

// Navigate with a cross-fade (and the project cover morphing into the page
// hero) where the browser supports view transitions; plain navigation elsewhere.
import { flushSync } from 'react-dom'

type Router = { push: (href: string) => void }
export function go(router: Router, href: string) {
  const d = document as Document & { startViewTransition?: (cb: () => void) => unknown }
  if (!d.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { router.push(href); return }
  d.startViewTransition(() => { flushSync(() => router.push(href)); window.scrollTo(0, 0) })
}
