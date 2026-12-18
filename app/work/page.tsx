import type { Metadata } from 'next'
import WorkList from './WorkList'

export const metadata: Metadata = {
  title: 'Work · Dhairya Narang',
  description: 'Selected work: products I designed, and some I built.',
}

// WorkContent (old site) is kept in this folder.
export default function WorkPage() {
  return <WorkList />
}
