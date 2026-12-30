import type { Metadata } from 'next'
import ContactV4 from './ContactV4'
import './contact.css'
import './contact-v2.css'
import './contact-v3.css'
import './contact-v4.css'

export const metadata: Metadata = {
  title: 'Work with me · Dhairya Narang',
  description: 'Tell me about your project. I reply by email within a day or two.',
}

// ContactV4: the one-screen message form and the booking calendar. Earlier versions
// (ContactV3, ContactV2 and ContactPage, the letter) are kept in this folder.
// On the lab copy V4 never sends; it shows the result as if it had.
export default function ContactRoute() {
  return <ContactV4 />
}
