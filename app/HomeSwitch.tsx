'use client'

import HomeCanvas from './components/HomeCanvas'
import ScrollHome from './home/ScrollHome'
import { IS_LAB, useLab } from './lib/lab'

export default function HomeSwitch() {
  const { home } = useLab()
  if (!IS_LAB || home === 'canvas') return <HomeCanvas />
  return <ScrollHome variant={home === 'scroll' ? 'page' : 'board'} />
}
