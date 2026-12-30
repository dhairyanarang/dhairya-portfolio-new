import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ArchiveField from './ArchiveField'
import './archive.css'

export const metadata: Metadata = {
  title: 'Archive · Dhairya Narang',
  description: 'Older projects, early sprints and extra screens.',
}

// Only on the lab copy for now; on dhairya.work this page does not exist yet.
export default function ArchiveRoute() {
  if (process.env.NEXT_PUBLIC_SITE_MODE !== 'lab') notFound()
  return <ArchiveField />
}
