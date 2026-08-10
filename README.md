# SK Speedy Removals & Haulage

A UK removals and haulage company website: marketing site, a multistep
instant-quote wizard with a real pricing engine, and an admin panel for
managing the leads it generates.

Placeholder brand — rename freely. Business name, phone, email, address and
opening hours all live in one place: `src/lib/site-config.ts`.

## Stack

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript**
- **Tailwind CSS v4** — theme tokens in `src/app/globals.css`
- **Prisma 7** + PostgreSQL
- **Zod** + **React Hook Form** for the quote wizard and contact form
- Admin auth via signed JWT cookies (`jose`) + scrypt password hashing —
  no external auth service required

## Architecture

Clean-architecture layering under `src/`:

```
domain/          Pure business logic — pricing engine, entity types.
                 No framework or database imports. This is the layer to
                 unit test and the one place quote pricing rules live.
application/     Use-cases and DTOs (Zod schemas). Depends only on
                 domain/ and on repository *interfaces*, never on Prisma
                 directly — see application/ports/quote-repository.ts.
infrastructure/  Prisma client, repository implementations, auth
                 (session cookies, password hashing). Implements the
                 interfaces application/ defines.
presentation/    React components — layout, UI primitives, and the
                 feature components for the quote wizard, marketing
                 pages, and admin panel.
app/             Next.js routes only — pages should stay thin and
                 delegate to presentation/ components and application/
                 use-cases.
```

The pricing engine (`src/domain/pricing/`) has no dependency on Next.js,
React, or Prisma, so it's the easiest part of the codebase to unit test
in isolation and the safest to hand to someone non-technical to review —
all the rates live in `src/domain/pricing/rates.ts`.

## Getting started

```bash
npm install
cp .env.example .env
# then edit .env — see below
npx prisma migrate dev --name init   # creates tables + runs the seed script
npm run dev
```

Visit `http://localhost:3000` for the site and `http://localhost:3000/admin`
for the admin panel (sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you
set in `.env` — the seed script creates that account for you).

> **Already set up the database from an earlier version of this project?**
> This build adds new tables/columns (`SiteSettings`, `PricingSettings`,
> contact message read-status, VAT fields on quotes, several new quote
> fields, and — most recently — a `LegalPage` table for the Privacy
> Policy / Terms & Conditions / Cookie Policy pages). Run
> `npx prisma migrate dev` to bring your database up to date — it won't
> touch existing leads or messages.

### Environment variables

See `.env.example` for the full list. You'll need:

- `DATABASE_URL` — a PostgreSQL connection string. Neon, Supabase, Railway,
  or a local Postgres instance all work fine.
- `AUTH_SECRET` — a long random string for signing admin session cookies.
  Generate one with `openssl rand -base64 32`.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — used once by `prisma/seed.ts` to create
  the first admin account.

### Database commands

```bash
npm run prisma:generate   # regenerate the Prisma client after schema changes
npm run prisma:migrate    # create + apply a new migration
npm run prisma:studio     # browse the database in a GUI
npm run db:seed           # re-run the seed script on its own
```

## What's implemented vs. what to add before going live

**Implemented:**
- Home, Services, Areas, Contact, and Quote pages, mobile-first and SEO-tagged
  (metadata, sitemap.xml, robots.txt, JSON-LD business schema)
- Multistep quote wizard — pickup/drop addresses, floors, lift, parking
  availability and distance at both ends, narrow/restricted street access,
  box count, disassembly, pets on site, packing help level (self-pack /
  materials only / full pack), storage, enhanced insurance with a high-value
  items note, end-of-tenancy cleaning, rubbish removal, preferred move date
  and time of day — priced by a transparent, line-itemised pricing engine
  that also applies an automatic weekend-move surcharge
- Admin panel (fully responsive — the sidebar becomes an off-canvas drawer
  with a hamburger toggle below the `md` breakpoint, see `admin-shell.tsx`):
  - **Dashboard** — lead counts by status, unread message count, recent leads
  - **Leads** — filterable by status, inline status updates
  - **Messages** — contact form submissions, mark read/unread, delete
  - **Pricing** — every rate the quote wizard uses (base fees by property
    size, per-mile/box/floor charges, surcharges, discounts) plus VAT,
    editable live — see "Pricing & VAT" below
  - **Site settings** — business name, tagline, description, phone, email,
    address, opening hours, and social links, editable live from the browser
    (see "Site settings" below for how this is wired)
- Defense-in-depth admin auth — checked at the routing layer (`proxy.ts`,
  for fast redirects) and independently inside every admin page and API
  route (`requireAdminSession()` / `getAdminSession()`), so no single layer
  is the only thing standing between `/admin` and the internet
- Every quote submission and contact message is persisted to Postgres, and
  each quote permanently records the VAT rate that applied to it at the
  time — so changing VAT settings later never rewrites historical quotes
- **Spam protection** on the contact form and quote wizard — honeypot field
  + minimum-fill-time check (`src/lib/spam-protection.ts`) plus IP-based
  rate limiting (`src/lib/rate-limit.ts`), no third-party CAPTCHA required.
  See "Spam protection" below.
- **Cookie consent banner** plus admin-editable **Privacy Policy**,
  **Terms & Conditions**, and **Cookie Policy** pages, linked from the
  footer on every page. See "Legal pages" below.
- Admin panel:
  - **Legal pages** — edit the title/content of the three pages above,
    live immediately, no redeploy

**Worth adding before a real launch:**
- **Distance calculation** is a manual field today (`distanceMiles` in the
  quote form). Swap it for a real postcode-to-postcode lookup — Google's
  Distance Matrix API is the common choice — behind the same
  `distanceMiles` field and nothing else in the pricing engine needs to
  change. There's a `GOOGLE_MAPS_API_KEY` placeholder already in
  `.env.example`.
- **Pricing rates** are seeded with realistic placeholder values on first
  run (see `DEFAULT_PRICING_RATES` in `src/domain/pricing/pricing-rates.ts`)
  — go through `/admin/pricing` and set them to your real costs before
  quoting real customers.
- **Email notifications** — nothing currently emails the customer or the
  business when a quote or contact message comes in; it's saved to the
  database only. Resend, Postmark, or SES are straightforward to bolt into
  `submit-quote-request.ts` and the contact API route.
- **Favicon / OG image** — see `public/README.md`.
- Admin panel currently has one shared login; if more than one person needs
  access with different permissions, extend `AdminUser` with a role field.
- The rate limiter in `src/lib/rate-limit.ts` is in-memory, which is fine
  for a single Node process but resets on deploy and won't share state
  across multiple instances/replicas — swap it for Redis/Upstash if this
  gets deployed behind a load balancer or on serverless with concurrency.
- If spam gets past the honeypot/time-trap despite that (targeted, not
  scripted, abuse), the natural next layer is a challenge like Cloudflare
  Turnstile or hCaptcha on both forms — deliberately left out for now to
  avoid an extra dependency, external service, and consent-banner wrinkle
  until there's evidence it's actually needed.

## Pricing & VAT

Every rate the pricing engine uses — base callout fees by property size,
included-box allowances, per-mile/box/floor/metre charges, surcharges,
discounts, crew and vehicle pricing, and VAT — lives in one
`PricingSettings` database row rather than in code, edited at
`/admin/pricing`. The same get-or-create-with-defaults pattern as site
settings applies: `getPricingRates()` (in
`src/infrastructure/repositories/pricing-settings-repository.ts`) seeds the
row from `DEFAULT_PRICING_RATES` on first read, and every quote submission
fetches the current rates fresh — so a pricing change takes effect
immediately on the next quote, with no redeploy.

**Crew and vehicle pricing:** base crew size is editable per property size,
and going over it (from disassembly, stairs, or narrow access) charges a
per-extra-person rate rather than being free. Vehicle sizing works the same
way — the volume estimate per property size that decides which van gets
recommended is editable, and jobs that need a 7.5T lorry or multiple vans
carry a surcharge. What's deliberately *not* editable: the volume
breakpoints themselves (what triggers "needs a 7.5T lorry" vs "Luton van")
stay fixed in `pricing-engine.ts`, since those map to actual vehicle
capacity rather than a business decision.

The pricing *engine* itself (`src/domain/pricing/pricing-engine.ts`) stays a
pure function with no database access — rates are passed in as an argument
rather than imported, which is what makes this swap possible without
touching the calculation logic at all.

VAT is a toggle plus a percentage. When enabled, it's calculated on the net
subtotal (after any discounts, before the low/high range spread) and shown
as its own line in the price breakdown. Each quote stores the VAT rate and
on/off status that applied *at the time it was submitted* — so if you
change the VAT rate next year, quotes from this year still show what was
actually quoted, not today's rate.

Because the entire rates object is stored as one JSON column, adding new
rate fields (like crew/vehicle pricing was) doesn't need a database
migration — `pricing-settings-repository.ts` merges whatever's stored with
current defaults on read, so older rows just pick up sensible defaults for
anything new without losing values you've already customised.

## Site settings

Business details (name, phone, email, address, hours, social links) live in
a single `SiteSettings` database row, not a static file. The first time
anything reads settings, `getSiteSettings()` (in
`src/infrastructure/repositories/settings-repository.ts`) seeds that row
from `DEFAULT_SITE_SETTINGS` in `src/lib/site-config.ts` — after that, the
database is the source of truth and `/admin/settings` edits it directly.
Header, footer, homepage, contact page, quote confirmation, JSON-LD, and
page metadata all read from this at request time, so a settings change is
live immediately with no redeploy. `site-config.ts` still holds the
deployment URL and nav structure, which are code-level concerns rather than
day-to-day editable content.

## Spam protection

The contact form and quote wizard share the same two-part guard, applied in
the API route before anything touches Zod validation or the database:

- **Honeypot** (`src/lib/spam-protection.ts`) — both forms render an extra
  input (`companyWebsite`) that's hidden off-screen with CSS and marked
  `aria-hidden`/`tabIndex={-1}`, so real visitors never see or focus it.
  Bots that fill in every field on a page fill this one too; any value in
  it means the submission is discarded. The response still looks like a
  success (`201`) so the bot doesn't learn it was caught and try to adapt.
- **Time-trap** — each form records the timestamp it rendered at
  (`formRenderedAt`) and the server rejects submissions that arrive in
  under 1.5 seconds (faster than a human can fill the fields) or more than
  4 hours later (a stale/replayed page).
- **Rate limiting** (`src/lib/rate-limit.ts`) — 5 submissions per hour per
  IP address on each endpoint, returning `429` with a `Retry-After` header
  once exceeded. In-memory, so it's per-process — see the note in "Worth
  adding before a real launch" if this runs on more than one instance.

None of this calls out to a third-party CAPTCHA service, so there's no
extra cost, dependency, or consent-banner implication. If targeted (not
just scripted) spam gets through anyway, Cloudflare Turnstile or hCaptcha
are the natural next layer — see the note above.

## Legal pages

Privacy Policy, Terms & Conditions, and Cookie Policy live at `/privacy-policy`,
`/terms-conditions`, and `/cookie-policy`, linked from the footer on every
public page. Content is a `LegalPage` database row per page (title + plain
text body), seeded from `DEFAULT_LEGAL_PAGES` in
`src/lib/content/legal-pages-data.ts` on first read — the same
get-or-create-with-defaults pattern as `SiteSettings` and `PricingSettings`.
Edit them at `/admin/legal-pages`; changes are live immediately.

Body content is deliberately plain text (paragraphs separated by a blank
line) rather than markdown/HTML — `legal-page-view.tsx` renders it without
`dangerouslySetInnerHTML`, so there's no HTML-injection surface even though
the content comes from the database. The seeded copy is placeholder legal
text, not legal advice — have a solicitor review it (especially the cookie
table and data-retention details) before relying on it for a real launch.

A cookie consent banner (`cookie-consent-banner.tsx`) appears on first visit
to any public page, storing the visitor's choice in a `cookie_consent`
cookie for a year. "Cookie preferences" in the footer reopens it at any
time. The site doesn't currently set any non-essential cookies, so the
banner offers "Accept all" / "Necessary only" without a granular
category toggle — add one if analytics or marketing cookies get added
later, and update the Cookie Policy content to match.

## A note on this sandbox's build

Every file was typechecked and linted (`tsc --noEmit`, `eslint .`) and the
full app was build-verified with `next build`, with two sandbox-only
exceptions that will not occur on a normal machine or CI runner:

1. `next/font/google` needs to fetch font files from `fonts.googleapis.com`,
   which this sandbox's network allowlist doesn't include.
2. `npx prisma generate` needs `binaries.prisma.sh`, also not on the
   allowlist, so the Prisma Client's generated types didn't exist here —
   the handful of files that import `@prisma/client` directly (the
   repository implementations in `src/infrastructure/repositories/`,
   `prisma.ts`, and `prisma/seed.ts`) couldn't be typechecked in this
   environment for that reason. Everything else in the app — all pages,
   all components, the pricing engine, validation schemas, and the admin
   panel — compiled and typechecked cleanly, including after two rounds of
   feature additions.

Running `npm install` on a normal machine generates the Prisma Client
automatically (via its postinstall hook), and `npm run dev` / `npm run
build` will fetch fonts normally — no action needed on your end beyond the
regular setup steps above.
"# sk-speedy-haulage.ltd" 
