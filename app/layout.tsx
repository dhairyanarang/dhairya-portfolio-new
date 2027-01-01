import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import '@fontsource-variable/fustat'
import './globals.css'
// Site-wide styles for the redesigned pages (each block is scoped to its own
// root class; page-only styles are imported by each page).
import './fonts.css'
import './components/keycaps.css'
import './components/ask.css'
import './components/poster-video.css'
import './work/pages.css'
import './work/case.css'
import './work/work2.css'
import './work/case-v2.css'
import './components/atmosphere.css'
import './transitions.css'
import Clarity from './components/Clarity'
import { LeafShadows, Ambience } from './components/Atmosphere'
import Preloader from './components/Preloader'
import PhoneNotice from './components/PhoneNotice'
import './components/phone-notice.css'
import PageSignal from './components/PageSignal'
import { IS_LAB } from './lib/lab'

// Microsoft Clarity (session recording). Its id is public (ships in the client
// script). The <Clarity> component skips localhost/dev, so only real visitors
// are recorded.
const CLARITY_ID = 'xbzd0yoa6p'

const LAB = IS_LAB
const TITLE = 'Dhairya Narang, Product Designer'
const DESCRIPTION = 'Product designer in Delhi. I design digital products and build working versions of them with AI.'

export const metadata: Metadata = {
  // Absolute base for OG/canonical URLs. Update if the production domain differs.
  metadataBase: new URL('https://dhairya.work'),
  title: TITLE,
  description: DESCRIPTION,
  // opengraph-image.png / twitter-image.png in /app are picked up automatically
  // for the image; these add the title/description/card type for rich previews.
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/',
    siteName: 'Dhairya Narang',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
  // preview copies (for trying changes) stay out of search
  ...(LAB ? { robots: { index: false, follow: false } } : {}),
}

// The "Hello" intro plays once per browser session. This runs before first paint
// so a returning visitor never sees a flash of it.
const HELLO_SEEN = `try{if(sessionStorage.getItem('dn-hello-seen'))document.documentElement.classList.add('hello-seen')}catch(e){}`

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HELLO_SEEN }} />
      </head>
      <body>
        {children}
        <PageSignal />
        <LeafShadows />
        <Ambience />
        <Preloader />
        <PhoneNotice />
        {!LAB && <><Analytics /><Clarity id={CLARITY_ID} /></>}
      </body>
    </html>
  )
}
