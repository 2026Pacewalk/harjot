# Property1313 × Harjot Singh Bains — Premium Collaborations

Portfolio, media kit, commercial kit and collaboration CRM.
**Strategy & Production by PACEWALK.**

One link for architects, interior designers, builders, developers, brands and agencies. It introduces the collaboration, shows the work, explains the formats and production, and converts visitors into qualified, attributed leads.

- Planning document: [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md) (sitemap, wireframe, schema, admin modules, lead funnel, UI direction)
- Database schema: [`prisma/schema.prisma`](prisma/schema.prisma)

---

## Quick start (local)

Requirements: Node.js 20.9+.

```bash
npm install
cp .env.example .env        # then edit SEED_ADMIN_PASSWORD and APP_SECRET
npm run setup               # creates the SQLite database and seeds defaults
npm run dev                 # http://localhost:3000
```

Admin: <http://localhost:3000/admin>. Sign in with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` from `.env`, then change the password under **My Account**.

### Useful scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run setup` | `prisma db push` + seed |
| `npm run db:seed` | Seed defaults (never overwrites admin edits) |
| `npm run db:studio` | Browse the database |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm run qa:smoke` | End-to-end smoke test against a running server (public pages, lead APIs, bot/security guards, every admin screen). Cleans up after itself. |

---

## Stack

- **Next.js 16** (App Router, React 19, Turbopack), TypeScript, **Tailwind CSS v4**
- **Prisma** — SQLite in development, **PostgreSQL** in production
- Custom session auth (bcrypt, hashed session tokens, httpOnly cookies), zod validation
- Nodemailer (SMTP) for lead notifications
- No UI kit, no chart library, no Instagram scraping

## Project structure

```
src/
  app/
    (site)/            Public website (home, portfolio, projects, profiles, commercial kit, forms…)
    admin/login        Sign-in
    admin/(panel)/     Admin: dashboard, leads CRM, content, portfolio, settings…
    admin/actions/     Server actions (all re-check the session and role)
    api/leads/*        Public lead endpoints (rate-limited, bot-protected)
    api/admin/*        Authenticated uploads, CSV export, private attachments
    media/[...path]    Public uploaded media (range requests for video)
    og/                Generated social share images
    sitemap.ts robots.ts
  components/          sections/, forms/, video/, portfolio/, admin/, ui/
  lib/
    content-schema.ts  All editable page copy + admin field definitions
    settings-schema.ts Global settings + admin field definitions
    data.ts            Public data access (placeholder-aware)
    auth.ts leads.ts storage.ts email.ts rate-limit.ts validation.ts seo.ts
    admin/resources.ts Config-driven CRUD for videos, packages, FAQs, testimonials…
prisma/                schema + seed
scripts/smoke-test.mjs
docs/BLUEPRINT.md
```

---

## Content rules built into the platform

- **Nothing is invented.** Seed data contains no client names, brands, statistics, testimonials, results or prices.
- **Sample content is flagged.** Seeded projects and videos have `isPlaceholder = true` and a visible *Sample* badge. They only show while *Settings → Display → Show placeholders* is on.
- **Empty sections hide.** Statistics, results, testimonials and brand logos only render when real, published records exist.
- **Testimonials and logos need permission.** They can't be published until *permission confirmed* is ticked.
- **Statistics and results need provenance.** Statistics carry a last-updated date and source; results carry a campaign and reporting period.
- **Prices are private by default.** `show_price` is off for every package, so visitors see *Request commercials* instead.
- **Legal separation.** The disclaimer, terms and footer state that collaborations are subject to approval, imply no official, governmental or political endorsement, and guarantee no outcomes.
- **Launch readiness.** The admin dashboard lists everything that still needs real input or configuration.

---

## Lead capture & attribution

Every enquiry becomes a **Lead** with a human-readable ID (`P13-YYMMDD-XXXX`):

| Source | Endpoint |
| --- | --- |
| 7-step collaboration form (with file uploads) | `POST /api/leads/collaboration` |
| Request commercials | `POST /api/leads/commercial` |
| Media kit gate | `POST /api/leads/media-kit`, then a 24-hour tokenised download |
| WhatsApp clicks (anonymous) | `POST /api/track`, counted on the dashboard |

**Attribution.** `utm_source/medium/campaign/content/term`, referrer and landing page are captured into a first-party cookie on arrival and saved on the lead. A visit with new UTMs overrides older attribution.

Outreach link examples:

```
https://your-domain.com/?utm_source=instagram&utm_medium=dm&utm_campaign=architect_outreach
https://your-domain.com/collaborate/architects?utm_source=linkedin&utm_campaign=q4_architects
```

**Protection.** Public forms are protected by:
- same-origin checks
- DB-backed rate limiting
- a honeypot field and a minimum fill time
- server-side zod validation
- magic-byte file type checks and size limits
- optional Cloudflare Turnstile
- double-submission de-duplication

**Notifications.** Every lead triggers an admin email plus an optional visitor acknowledgement, which never includes commercials. Without SMTP, emails are recorded in **Admin → Email Log**.

**Analytics.** Add GA4, GTM and Meta Pixel IDs in *Settings → Analytics*. These events are tracked: `page_view`, `portfolio_view`, `project_view`, `video_play`, `collaboration_cta`, `whatsapp_click`, `commercial_request`, `media_kit_request`, `media_kit_download`, `form_start`, `form_step`, `form_submit`, `instagram_click`, `pacewalk_click`.

---

## Deploying to production

1. **Database → PostgreSQL** (Supabase, Neon or RDS)
   - In `prisma/schema.prisma` set `provider = "postgresql"`
   - Set `DATABASE_URL`
   - Run `npx prisma db push` (or create migrations with `prisma migrate dev` and deploy with `prisma migrate deploy`), then `npm run db:seed`
2. **Environment** — set everything in `.env.example`, especially:
   - `NEXT_PUBLIC_SITE_URL` (your domain, used for canonical URLs, sitemap and OG)
   - `APP_SECRET` and `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` (long random strings)
   - `SMTP_*` for email delivery
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` (recommended)
3. **File storage**
   - On a single persistent server (VPS, Railway volume) set `STORAGE_DIR` to a persistent disk path.
   - On serverless hosting (e.g. Vercel), local disk is ephemeral. Re-implement the four functions in `src/lib/storage.ts` (`saveFile`, `openFile`, `statFile`, `removeFile`) for S3, Cloudflare R2 or Supabase Storage, and use presigned uploads for large videos.
4. **Build**: `npm run build`, then `npm start`.
5. **Backups**: schedule database backups (managed Postgres snapshots) and bucket versioning for uploads. No business data lives only in the browser.

---

## Before launch

Work through **Admin → Dashboard → Launch readiness**:

- WhatsApp number, collaboration email, lead notification email, SMTP
- Real showreel and client-approved projects; delete samples; switch off *Show placeholders*
- Harjot, Property1313 and PACEWALK profile copy and photography (approved)
- Verified statistics with dates (optional — the section hides if empty)
- Instagram links and reel thumbnails
- Commercial packages reviewed; decide whether any price is shown
- Media kit PDF uploaded
- Legal pages reviewed by counsel (currently marked *Draft*)
- GA4 / GTM / Meta Pixel IDs, Turnstile keys, production domain

## Future-ready (schema in place, no UI yet)

- Quotations (`Quotation` model: number, line items, GST, travel, add-ons, validity)
- Roles beyond Super Admin (Admin, Sales, Content Manager are already enforced)
- Content approval workflow on projects (internal status and notes)
- Portfolio search
