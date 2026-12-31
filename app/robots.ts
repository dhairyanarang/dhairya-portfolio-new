import type { MetadataRoute } from 'next'
import { IS_LAB } from './lib/lab'

// Generates /robots.txt — tells search engines they may crawl everything and
// points them at the sitemap. Does not affect any page's look or behaviour.
export default function robots(): MetadataRoute.Robots {
  // preview copies are never indexed
  if (IS_LAB) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: 'https://dhairya.work/sitemap.xml',
  }
}
