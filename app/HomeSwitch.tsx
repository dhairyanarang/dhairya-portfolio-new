'use client'

import HomeCanvas from './components/HomeCanvas'
import ScrollHome from './home/ScrollHome'
import { IS_LAB } from './lib/lab'

// dhairya.work keeps the canvas. The lab tries the scroll home inside the board;
// the full-page variant (ScrollHome variant="page") is kept in code but switched off.
export default function HomeSwitch() {
  if (!IS_LAB) return <HomeCanvas />
  return <ScrollHome variant="board" />
}
