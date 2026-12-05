# uByte — Learn to Code for Free

uByte is a **100% free** interactive coding platform built with Next.js. Learners write and run real code in the browser across 9 languages, with instant feedback, built-in hints on tricky steps, progress tracking, XP, streaks, badges, a leaderboard and certificates. There are no paid plans, trials or paywalls.

## Features

- Interactive tutorials in **Python, JavaScript, Go, TypeScript, SQL, Java, Rust, C++ and C#**
- Live in-browser code editor with automatic step checks
- Built-in hints on tricky steps, plus an AI tutor in the lesson Ask tab
- Progress sync, XP, streaks, badges and a weekly/all-time leaderboard
- Downloadable completion certificates
- Bookmarks, notes & code snapshots
- Guests can start lessons without an account; signing up (free) saves progress
- SEO: per-page metadata, canonical URLs, sitemap, robots, Open Graph images and JSON-LD (Course, FAQPage, ItemList, Breadcrumb, Organization, WebSite)
- **Modular architecture** for adding more languages (`src/lib/languages/`)

## Tech Stack

- **Framework**: Next.js 16 (App Router) + TypeScript
- **Content**: MDX with gray-matter (`content/<language>/`)
- **Database**: Neon PostgreSQL
- **Auth**: JWT with HttpOnly cookies, Google OAuth, CSRF protection
- **Styling**: Tailwind CSS 4
- **Syntax highlighting**: Custom client-side Go highlighter

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

## Build

```bash
npm run build
npm start
```

## Pre-Launch Checklist

### Email Deliverability (DNS — one-time setup in your DNS provider)

These records must be set before sending transactional emails from Resend, or emails will land in spam.

| Record | Type | Purpose |
|--------|------|---------|
| `resend._domainkey.yourdomain.com` | TXT | **DKIM** — proves emails are sent by you. Copy from Resend → Domains. |
| `@` or `yourdomain.com` | TXT `v=spf1 include:amazonses.com ~all` | **SPF** — authorises Resend's servers to send on your behalf. |
| `_dmarc.yourdomain.com` | TXT `v=DMARC1; p=quarantine; rua=mailto:dmarc@yourdomain.com` | **DMARC** — policy for what to do with unauthenticated mail. Start with `p=none` while testing. |

**Steps:**
1. Log in to [Resend](https://resend.com) → **Domains** → Add your domain → copy the DNS records shown.
2. Paste them into your DNS provider (Cloudflare, Route 53, etc.).
3. Wait up to 24 h for propagation. Resend shows ✓ when each record is verified.
4. Send a test email; check headers for `dkim=pass` and `spf=pass`.
5. Use [mail-tester.com](https://www.mail-tester.com) to score your deliverability (aim for 9+/10).

### Environment Variables (production)

Make sure all of these are set in Vercel → Settings → Environment Variables:

```
DATABASE_URL               # Neon PostgreSQL connection string
JWT_SECRET                 # Random 32+ char secret
GOOGLE_CLIENT_ID           # Google OAuth client ID
GOOGLE_CLIENT_SECRET       # Google OAuth client secret
RESEND_API_KEY             # Resend API key
RESEND_FROM_EMAIL          # Verified sender in Resend (e.g. noreply@ubyte.dev)
CRON_SECRET                # Random secret for Vercel cron auth
NEXT_PUBLIC_POSTHOG_KEY    # PostHog project API key (optional)
VAPID_PUBLIC_KEY           # Web Push VAPID public key
VAPID_PRIVATE_KEY          # Web Push VAPID private key
```

### Database Migrations

Run all pending migrations before going live:

```bash
node scripts/run-migrate.mjs
```

### Vercel Cron Jobs

Ensure these cron jobs are active in `vercel.json`:
- `streak-reminder` — daily streak nudge emails
- `cleanup` — stale session / push subscription cleanup
- `onboarding-drip` — welcome + win-back email sequence
- `weekly-digest` — weekly progress summary emails
