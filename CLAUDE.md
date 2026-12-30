# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

> The import above is mandatory reading: this is a customized Next.js (16.2.9) with
> breaking changes from stock. Read the relevant guide in `node_modules/next/dist/docs/`
> before writing any Next.js code.

## Commands

```bash
npm run dev      # start dev server (http://localhost:3000)
npm run build    # production build (also runs full TypeScript typecheck)
npm run start    # serve the production build
npm run lint     # eslint (eslint-config-next: core-web-vitals + typescript)
```

There is no test suite. `npm run build` is the verification gate: it typechecks the whole project.

Path alias: `@/*` → repo root (e.g. `@/app/...`).

## Deploys

- `main` → dhairya.work (Vercel project `dhairya-portfolio-new`, deploys on push).
- `lab` → dhairya-lab.vercel.app (Vercel project `dhairya-lab`, built with
  `NEXT_PUBLIC_SITE_MODE=lab`; deploy it explicitly). Work happens on `lab`; it is merged
  into `main` only after a thumbs-up.
- Lab mode (`IS_LAB` in `app/lib/lab.ts`) only: hides the site from search engines, keeps
  `/archive` reachable, turns analytics off and makes the contact form pretend to send.

## Architecture

- Pages: `/` (`app/home/ScrollHome.tsx`), `/work` (`WorkList`), `/work/[slug]` case studies,
  `/about` (`AboutV2`), `/contact` (`ContactV4`). Older versions of some pages are kept
  next to them, unreferenced.
- Most pages sit in the "board": a fixed rounded frame (`.wk-frame`) with the content
  scrolling inside it, plus `SiteNav`, `SocialRail`, `AskBox` and `SiteFooter`.
- Fonts: Lufga (`--font-display`) and Fustat (`--font-body`) only, defined in `app/fonts.css`.
- Styling is hand-written CSS per page; `app/globals.css` holds only the site-wide reset.
  Each page's stylesheet re-enables scrolling and the native cursor.
- The home reel: one composition (reel + name) that scales from "covers the board" to
  "sits between Dhairya and Narang" as you scroll, transform-only, with eased scroll.
  Files in `public/home/`: AV1 (`-av1`) where supported, H.264 otherwise, 720/1080/1440.
- Contact form posts to `app/api/contact/route.ts` (Resend; `RESEND_API_KEY` lives in Vercel).
