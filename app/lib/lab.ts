// Preview deployments (any branch other than main, e.g. `lab`) count as the lab copy of
// the site. On dhairya.work this is false. In lab mode the site is hidden from search
// engines, analytics are off and the contact form only pretends to send.
export const IS_LAB = process.env.NEXT_PUBLIC_SITE_MODE === 'lab' || process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview'
