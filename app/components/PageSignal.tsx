'use client'

// Tells the page transition (app/lib/go.ts) that the new route has rendered.
import { useLayoutEffect } from 'react'
import { usePathname } from 'next/navigation'
import { pageArrived } from '@/app/lib/go'

export default function PageSignal() {
  const path = usePathname()
  useLayoutEffect(() => { pageArrived() }, [path])
  return null
}
