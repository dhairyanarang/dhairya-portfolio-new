import type { Metadata } from 'next'
import ContactV3 from './ContactV3'
import ContactV4 from './ContactV4'
import './contact.css'
import './contact-v2.css'
import './contact-v3.css'
import './contact-v4.css'

export const metadata: Metadata = {
  title: 'Work with me · Dhairya Narang',
  description: 'Tell me about your project. I reply by email within a day or two.',
}

// ContactV2 (the previous stepped version) and ContactPage (the letter) are kept in this folder.
// The lab copy tries ContactV4 (one-tap steps, calendar skeleton); dhairya.work keeps V3.
export default function ContactRoute() {
  return process.env.NEXT_PUBLIC_SITE_MODE === 'lab' ? <ContactV4 /> : <ContactV3 />
}
