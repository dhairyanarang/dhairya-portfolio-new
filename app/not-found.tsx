import type { Metadata } from 'next'
import Link from 'next/link'
import SiteNav from './components/SiteNav'
import './not-found.css'

export const metadata: Metadata = { title: 'Page not found · Dhairya Narang' }

// Any address that isn't a page: the same grey board, a short note and a way back.
export default function NotFound() {
  return (
    <div className="wk-root nf-root">
      <div className="wk-frame" aria-hidden="true" />
      <SiteNav />
      <main className="nf-main">
        <span className="nf-code">404</span>
        <h1>This page doesn’t exist.</h1>
        <p>The link may be old, or the address has a typo.</p>
        <div className="nf-links">
          <Link className="nf-btn" href="/">Go home</Link>
          <Link className="nf-link" href="/work">See the work</Link>
        </div>
      </main>
    </div>
  )
}
