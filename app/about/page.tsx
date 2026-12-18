import type { Metadata } from 'next'
import AboutV2 from './AboutV2'
import './about-page.css'
import './about-v2.css'

export const metadata: Metadata = {
  title: 'About · Dhairya Narang',
  description: 'Product designer in Delhi. I design digital products and build working versions of them with AI.',
}

// AboutContent (old site) and AboutPage (first redesign) are kept in this folder.
export default function AboutRoute() {
  return <AboutV2 />
}
