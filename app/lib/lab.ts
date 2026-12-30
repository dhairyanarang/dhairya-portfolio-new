// The lab copy of the site (its own Vercel project, built from the `lab` branch)
// sets NEXT_PUBLIC_SITE_MODE=lab. On dhairya.work this is false. In lab mode the site
// is hidden from search engines, analytics are off and the contact form only pretends
// to send.
export const IS_LAB = process.env.NEXT_PUBLIC_SITE_MODE === 'lab'
