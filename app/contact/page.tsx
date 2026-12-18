import type { Metadata } from 'next'
import ContactV2 from './ContactV2'
import './contact.css'
import './contact-v2.css'

export const metadata: Metadata = {
  title: 'Work with me · Dhairya Narang',
  description: 'Tell me about your project. I reply by email within a day or two.',
}

// ContactPage (the letter version) is kept in this folder.
export default function ContactRoute() {
  return <ContactV2 />
}
