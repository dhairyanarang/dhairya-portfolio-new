'use client'

import ScrollHome from './home/ScrollHome'

// The home: the scroll home inside the board, on dhairya.work and on the lab copy alike.
// The canvas home (HomeCanvas) is retired; its code stays in the repo for reference.
// The full-page variant (ScrollHome variant="page") is kept in code but switched off.
export default function HomeSwitch() {
  return <ScrollHome variant="board" />
}
