import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // StrictMode stays off, as it always has been here. It only changes development
  // (where it mounts every component twice); production never double-mounts.
  reactStrictMode: false,

  // Pin the Turbopack workspace root to this project. A stray lockfile in a
  // parent directory was making Next.js infer the wrong root, which broke
  // dev-mode CSS hot-reloading (globals.css edits weren't being recompiled).
  turbopack: {
    root: __dirname,
  },

  // The four older case studies now live only on the previous site. Old links to them
  // land there instead of on a 404.
  async redirects() {
    const OLD = 'https://dhairya-portfolio-old.vercel.app'
    return [
      ...['onekey', 'ono', 'myroom', 'luxury-fitness-app'].map(slug => ({
        source: `/work/${slug}`, destination: `${OLD}/work/${slug}`, permanent: false,
      })),
      { source: '/archive', destination: '/work', permanent: false },
    ]
  },

  // the AI chat reads its knowledge from this file at runtime
  outputFileTracingIncludes: {
    '/api/ask': ['./content/**/*'],
  },
}

export default nextConfig
