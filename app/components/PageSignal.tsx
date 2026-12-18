'use client'

// Two jobs for the page transition (app/lib/go.ts):
// 1. tell it the new route has rendered, so the animation starts right away;
// 2. quietly fetch every page ahead of time once the current one is idle, so a
//    click never waits on the network (that wait froze the old page before).
import { useEffect, useLayoutEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { pageArrived } from '@/app/lib/go'

const ROUTES = ['/', '/work', '/about', '/contact', '/work/dmat-prep', '/work/era-fit', '/work/notch', '/work/content-studio']

export default function PageSignal() {
  const path = usePathname()
  const router = useRouter()
  useLayoutEffect(() => { pageArrived() }, [path])
  useEffect(() => {
    const run = () => ROUTES.forEach(r => { if (r !== path) router.prefetch(r) })
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
    if (ric) { const id = ric.call(window, run, { timeout: 2000 }); return () => window.cancelIdleCallback?.(id) }
    const t = setTimeout(run, 600)
    return () => clearTimeout(t)
  }, [path, router])
  return null
}
