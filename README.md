# Dhairya Narang, portfolio

The code behind [dhairya.work](https://dhairya.work).

## Stack
- Next.js 16 (App Router, TypeScript), hand-written CSS per page
- Fonts: Lufga (display) and Fustat (body), self-hosted
- Contact form: Resend. Booking: Cal.com. AI chat: reads `content/ai-context.md`
- Hosted on Vercel

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # the check before every deploy (also typechecks)
```

## Branches
- `main` is the live site, dhairya.work.
- `lab` is the working copy. Every push to it gets a Vercel preview link (lab mode: hidden from search, no analytics, the contact form doesn't send).
- `legacy-v1` is the previous site, kept at dhairya-portfolio-old.vercel.app.

See `CLAUDE.md` for how the pages are put together.
