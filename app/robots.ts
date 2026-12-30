import type { MetadataRoute } from 'next'

// Generates /robots.txt — tells search engines they may crawl everything and
// points them at the sitemap. Does not affect any page's look or behaviour.
export default function robots(): MetadataRoute.Robots {
  // the lab copy is never indexed
  if (process.env.NEXT_PUBLIC_SITE_MODE === 'lab') return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: 'https://dhairya.work/sitemap.xml',
  }
}
