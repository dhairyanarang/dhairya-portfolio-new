import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CaseV2 from '../case/CaseV2'

// The redesigned case studies. The older ones (onekey, ono, myroom,
// luxury-fitness-app) have their own folders, which take precedence over this.
const CASES: Record<string, string> = {
  'dmat-prep': 'dMAT Prep',
  'era-fit': 'ERA Fit',
  notch: 'Notch',
  'content-studio': 'Content Studio',
}

export const dynamicParams = false
export function generateStaticParams() {
  return Object.keys(CASES).map(slug => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  return { title: `${CASES[slug] ?? 'Work'} · Dhairya Narang` }
}

export default async function CaseRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!CASES[slug]) notFound()
  return <CaseV2 slug={slug} />
}
