// "Book a call" on the contact page. Paste the public booking link from either
// service and pick which one it is. Until a link is set, the tab shows a short
// note pointing to the message form and email instead.
//   Calendly: https://calendly.com/<you>/<event>
//   Cal.com:  https://cal.com/<you>/<event>
export const BOOKING: { provider: 'calendly' | 'cal'; link: string; label: string } = {
  provider: 'cal',
  link: 'https://cal.com/dhairyanarang/intro',
  label: '30-minute intro call on Google Meet',
}

const BRAND = '8549fb'

// The embeddable address for the booking calendar, themed to the site.
export function bookingSrc(host: string) {
  if (!BOOKING.link) return ''
  const u = new URL(BOOKING.link)
  if (BOOKING.provider === 'calendly') {
    u.searchParams.set('embed_domain', host)
    u.searchParams.set('embed_type', 'Inline')
    u.searchParams.set('hide_gdpr_banner', '1')
    u.searchParams.set('hide_event_type_details', '1')
    u.searchParams.set('primary_color', BRAND)
    u.searchParams.set('text_color', '121212')
    u.searchParams.set('background_color', 'ffffff')
  } else {
    u.pathname = u.pathname.replace(/\/$/, '') + '/embed'
    u.searchParams.set('embed', 'true')
    u.searchParams.set('theme', 'light')
    u.searchParams.set('layout', 'month_view')
  }
  return u.toString()
}
