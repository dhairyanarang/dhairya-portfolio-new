import type { Metadata } from 'next'
import ContactV3 from './ContactV3'
import './contact.css'
import './contact-v2.css'
import './contact-v3.css'

export const metadata: Metadata = {
  title: 'Work with me · Dhairya Narang',
  description: 'Tell me about your project. I reply by email within a day or two.',
}

// ContactV2 (the previous stepped version) and ContactPage (the letter) are kept in this folder.
export default function ContactRoute() {
  return <ContactV3 />
}
