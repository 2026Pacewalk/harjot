# PROPERTY1313 × HARJOT SINGH BAINS — Platform Blueprint

**Premium Collaborations · Strategy & Production by PACEWALK**

This is the Phase 1 output: information architecture, user journeys, database structure, component architecture, admin architecture and UI direction. The app is built against this document.

---

## 0. Stack & key technical decisions

| Area | Decision | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript | SEO-first server rendering, route handlers, server actions |
| Styling | Tailwind CSS v4 with CSS-variable design tokens | Mobile-first, zero-runtime CSS |
| Database | Prisma ORM. SQLite in development → PostgreSQL (Supabase/Neon) in production | Portable schema; no Docker required locally |
| Auth | Custom session auth: bcrypt password hashing, random session tokens (SHA-256 hashed in DB), httpOnly + SameSite cookies | No third-party dependency, full control, easy to audit |
| CSRF | Server Actions (built-in Origin/Host check) for admin; public route handlers verify `Origin` | Framework-level protection plus explicit checks |
| Public forms | Route handlers (`/api/leads/*`) with zod validation, DB-backed rate limiting, honeypot + time-trap, optional Cloudflare Turnstile | Handles multipart uploads and bot protection |
| Storage | `src/lib/storage.ts` adapter. Local disk in dev (`/storage/public`, `/storage/private`). Swap for S3 / R2 / Supabase Storage in production | Lead attachments stay private and admin-only |
| Email | Nodemailer SMTP. If SMTP is not configured, emails are skipped and recorded in `EmailLog` | Never fails a lead submission because of email |
| Caching | Public pages are statically rendered with ISR; every admin mutation calls `revalidatePath('/', 'layout')` | Fast pages, instant content updates |
| Video | Thumbnail-first players. Nothing third-party loads until the user taps play | Core Web Vitals on a video-heavy site |
| Analytics | GA4 / GTM / Meta Pixel IDs from admin settings; single `track()` helper; first-touch UTM cookie | Campaign attribution for outreach |

**Placeholder policy.** Seeded sample projects and videos have `isPlaceholder = true`. They only render while *Settings → Display → Show placeholders* is on, and the admin dashboard's **Launch Readiness** panel lists every one of them. No client names, brands, statistics, testimonials, results or prices are invented. Sections with no real data are hidden automatically.

---

## 1. Sitemap

```
/                                  Home (sales introduction)
├── /portfolio                     Filterable portfolio (?category=slug)
│   └── /projects/[slug]           Project case study
├── /harjot-singh-bains            Presenter profile
├── /property1313                  Media platform profile
├── /collaborations                Formats, process, capabilities, shoot locations
├── /commercial-kit                Packages, usage rights, request commercials, media kit
├── /pacewalk                      Strategy & production partner
├── /agency-partners               Agencies collaborating on behalf of clients
├── /collaborate                   Full multi-step collaboration form
│   └── /collaborate/[audience]    Outreach landing pages (architects, builders, …)
├── /contact                       Contact options
├── /thank-you?id=…                Post-submission confirmation
├── /privacy  /terms  /disclaimer  Legal
├── /sitemap.xml  /robots.txt
│
└── /admin                         (noindex, authenticated)
    ├── /admin/login
    ├── /admin                     Dashboard + launch readiness
    ├── /admin/leads  /admin/leads/[id]
    ├── /admin/projects  /admin/projects/[id]
    ├── /admin/videos
    ├── /admin/categories  /admin/industries
    ├── /admin/profiles/[key]      Harjot · Property1313 · PACEWALK
    ├── /admin/statistics  /admin/results
    ├── /admin/packages
    ├── /admin/media-kit
    ├── /admin/testimonials  /admin/brands  /admin/faqs
    ├── /admin/landing-pages
    ├── /admin/content             Page copy (hero, headings, CTAs)
    ├── /admin/media               Media library
    ├── /admin/seo
    ├── /admin/users
    └── /admin/settings
```

### Public API

| Route | Purpose |
| --- | --- |
| `POST /api/leads/collaboration` | Multi-step form (multipart with attachments) |
| `POST /api/leads/commercial` | Request Commercials short form |
| `POST /api/leads/media-kit` | Media kit gate → creates lead, returns one-time download token |
| `GET  /api/media-kit/download?token=` | Streams the PDF and records the download |
| `POST /api/track` | Conversion beacons (WhatsApp clicks, etc.) |
| `GET  /media/[...path]` | Public uploaded media (long-lived cache) |
| `GET  /api/admin/attachments/[id]` | Private lead attachments (admin session required) |
| `POST /api/admin/media` | Admin media upload (streamed) |

---

## 2. Homepage wireframe (mobile-first order)

```
┌──────────────────────────────────────┐
│ NAV  P1313 × HSB          [Collaborate]│  sticky, transparent over hero → solid
├──────────────────────────────────────┤
│ 01 HERO (dark, full-bleed)            │
│  poster / muted showreel loop (desktop)│
│  PROPERTY1313 × HARJOT SINGH BAINS     │
│  MAKE YOUR PROJECT                     │
│  WORTH WATCHING.            (serif XL) │
│  supporting + secondary line           │
│  [View our work]  [Request collaboration]
│  Strategy • Script • Shoot • …         │
│  Strategy & Production by PACEWALK     │
├──────────────────────────────────────┤
│ 02 INTRO  "Not an influencer post…"   │  editorial statement + 3 pillars
├──────────────────────────────────────┤
│ 03 SHOWREEL  OUR WORK IN MOTION (dark) │  16:9 poster → click to play
├──────────────────────────────────────┤
│ 04 MEET HARJOT                         │  portrait + intro + verified stats*
├──────────────────────────────────────┤
│ 05 FEATURED PROJECTS                   │  large editorial cards (2–3)
├──────────────────────────────────────┤
│ 06 WATCH OUR WORK (dark)               │  9:16 reels, swipe carousel
├──────────────────────────────────────┤
│ 07 PROPERTY1313                        │  platform positioning + stats*
├──────────────────────────────────────┤
│ 08 WHO WE COLLABORATE WITH             │  industry chips/cards → portfolio filter
├──────────────────────────────────────┤
│ 09 COLLABORATION FORMATS               │  8 formats, accordion on mobile
├──────────────────────────────────────┤
│ 10 FROM IDEA TO IMPACT                 │  10-step timeline
├──────────────────────────────────────┤
│ 11 PRODUCTION CAPABILITIES             │  typographic list / marquee
├──────────────────────────────────────┤
│ 12 COMMERCIAL KIT CTA (dark)           │  [Request commercials] [Download media kit]
├──────────────────────────────────────┤
│ 13 CAMPAIGN IMPACT*                    │  verified results only
│ 14 SELECTED COLLABORATIONS*            │  logos with permission only
│ 15 TESTIMONIALS*                       │  permission-confirmed only
├──────────────────────────────────────┤
│ 16 PACEWALK                            │  strategy & production partner
├──────────────────────────────────────┤
│ 17 SHOOT LOCATIONS                     │  Tricity vs Outstation
├──────────────────────────────────────┤
│ 18 FAQ                                 │  accordion + FAQPage schema
├──────────────────────────────────────┤
│ 19 START A COLLABORATION               │  quick-start → full form
│ 20 FINAL CTA  "Let's create something  │
│               worth watching."         │
│ 21 FOOTER                              │
└──────────────────────────────────────┘
 Mobile sticky bar: [Request Collaboration] [WhatsApp]
 * hidden automatically when the admin has not added verified data
```

---

## 3. Database schema

Full source: [`prisma/schema.prisma`](../prisma/schema.prisma).

| Group | Models |
| --- | --- |
| Security | `User`, `Session`, `RateLimit` |
| Configuration | `Setting` (grouped JSON), `ContentBlock` (section copy), `SeoEntry` |
| Profiles | `Profile` (key = `harjot` · `property1313` · `pacewalk`) — covers HarjotProfile, Property1313Profile, PacewalkProfile |
| Proof | `Statistic` (value + label + last-updated + source), `ResultMetric` (metric + value + campaign + reporting period), `Testimonial` (permission flag), `Brand` (permission flag) |
| Portfolio | `Category` (m2m with Project), `Industry`, `Project`, `ProjectMedia`, `Video`, `Faq`, `LandingPage` |
| Commercial | `CommercialPackage` (show_price, usage rights JSON, add-ons), `MediaKitDownload` |
| CRM | `Lead`, `LeadNote`, `LeadStatusHistory`, `LeadAttachment`, `LeadActivity`, `TrackedEvent`, `EmailLog` |
| Media | `MediaAsset` |
| Future | `Quotation` (number, line items, GST, travel, add-ons, validity) |

### Relationships

```
Project ─< ProjectMedia          Project >─< Category
Project ─< Video >─ Category     Project ─< ResultMetric / Testimonial / Brand
Lead ─< LeadNote / LeadStatusHistory / LeadAttachment / LeadActivity / EmailLog
Lead >─ User (assignedTo)        Lead >─ CommercialPackage
Lead ─< MediaKitDownload         Lead ─< Quotation (future)
User ─< Session
```

### Lead statuses

`new → reviewing → contacted → qualified → commercial_requested → commercial_sent → follow_up → negotiation → confirmed → shoot_scheduled → production → published → completed`, plus `not_interested` and `rejected`.

### Content approval (internal, future-ready)

`Project.approvalStatus`: `draft → client_review → revision → approved → scheduled → published`, plus `Project.adminNotes`. Never rendered publicly.

---

## 4. Admin modules

| Module | Capabilities |
| --- | --- |
| **Dashboard** | KPIs (total, new, qualified, commercials sent, confirmed, upcoming shoots, completed), leads by source / industry / type / location / month, follow-ups due, launch-readiness checklist |
| **Leads (CRM)** | Filter by status, type, campaign or search. Detail page: contact, project, attribution, attachments, notes, status history, activity timeline, follow-up date, assignee. One-tap Call / WhatsApp / Email. CSV export |
| **Projects** | Case-study editor, categories, gallery and BTS media, deliverables, SEO, featured/published/placeholder flags, internal approval status |
| **Videos** | Upload MP4 or paste YouTube / Vimeo / Instagram URL, poster, orientation, showreel/featured flags, link to project |
| **Categories / Industries** | Portfolio filters, "Who we collaborate with" cards linked to filters |
| **Profiles** | Harjot, Property1313, PACEWALK: bio, photos, socials, categories, capabilities, audience locations |
| **Statistics** | Manual metrics with value, label, source and last-updated date |
| **Results** | Verified campaign metrics with reporting period |
| **Commercial Packages** | Create, edit, duplicate, enable/disable, public/private, show/hide price, starting-from label |
| **Media Kit** | Upload PDF, enable/disable gate, download log |
| **Testimonials / Brands** | Publish only with permission confirmed |
| **FAQs** | Grouped, ordered |
| **Landing Pages** | Outreach pages per audience |
| **Content** | Hero, section headings, CTAs, disclaimers |
| **Media Library** | Upload, preview, alt/title/caption, copy URL |
| **SEO** | Per-route title, description, OG image, canonical, robots |
| **Users** | Super admin now; Admin / Sales / Content roles ready |
| **Settings** | WhatsApp, email, socials, PACEWALK URL, office, disclaimers, availability, analytics IDs, notification email, auto-reply toggle, placeholder display |

---

## 5. Lead funnel

```
Outreach (IG DM · WhatsApp · Email · LinkedIn · Agency)
  link: /?utm_source=instagram&utm_medium=dm&utm_campaign=architect_outreach
        or /collaborate/architects?utm_…
                     │
          First-touch attribution cookie
          (utm_* · referrer · landing page)
                     │
   ┌─────────────────┼──────────────────────────┐
   ▼                 ▼                          ▼
Watch showreel   Explore portfolio        Commercial Kit
   │             → project case study        │
   ▼                 │                    ┌───┴─────────────┐
Meet Harjot /        ▼                    ▼                 ▼
Property1313 ──→ Collaboration formats  Request         Download media kit
                     │                  Commercials      (gated form)
                     ▼                  (short form)          │
            Start Collaboration              │                 │
            (7-step form + uploads)          │                 │
                     │                       │                 │
                     └───────────┬───────────┴─────────────────┘
                                 ▼
                 Lead created (type, status = new, attribution saved)
                 → admin notification email
                 → optional visitor acknowledgement (no commitments)
                 → thank-you page with enquiry ID + WhatsApp
                                 ▼
          CRM pipeline: Reviewing → Contacted → Qualified → Commercial Sent
          → Negotiation → Confirmed → Shoot → Production → Published → Completed

WhatsApp clicks (sticky + CTAs) → TrackedEvent with attribution
(anonymous; shown on the dashboard as a conversion source)
```

**Analytics events:** `page_view`, `portfolio_view`, `project_view`, `video_play`, `collaboration_cta`, `whatsapp_click`, `commercial_request`, `media_kit_request`, `media_kit_download`, `form_start`, `form_step`, `form_submit`, `instagram_click`, `pacewalk_click`.

---

## 6. Portfolio structure

- `/portfolio` loads all published projects once. Filters (All, Real Estate, Interiors, Architecture, Developers, Luxury Homes, Hospitality, Home Décor, Lifestyle, Brands, Events, Commercial Projects) run client-side without a reload and sync to `?category=` so filtered links can be shared.
- **Card:** 4:5 image, category, title, client/brand, location, year, "Harjot featured" marker, *View project*.
- **`/projects/[slug]`:** hero media → title block (client, category, location, shoot date) → overview → objective → creative approach → Harjot's role → production by PACEWALK → deliverables → main video → reels → gallery → behind the scenes → results (verified only) → testimonial (permission only) → share (copy link, WhatsApp, LinkedIn) → related projects → *Create your collaboration*.
- **SEO:** per-project title/description/OG image, `CreativeWork` + `VideoObject` + `BreadcrumbList` JSON-LD, included in `sitemap.xml`.

---

## 7. Commercial kit structure

```
/commercial-kit
 ├── Intro: "Commercials are shared on request" + availability notice
 ├── Packages (admin-managed, public + active only)
 │     Title · tagline · ideal for · deliverables
 │     Spec table: videos · reels · stories · shoot duration · Harjot appearance ·
 │                 crew · editing · posting · collaboration post · turnaround ·
 │                 usage rights · paid-ad rights · travel
 │     Add-ons
 │     Price block:
 │        show_price = true  → "Starting from ₹X" (+ note)
 │        show_price = false → [REQUEST COMMERCIALS]
 ├── Usage rights explainer: organic · brand social · website · paid ads
 │     durations 30 days · 90 days · 6 months · 12 months · custom
 │     "Rights are agreed commercially. No perpetual paid-ad rights are assumed."
 ├── Campaign scopes: single reel · single project · monthly · multi-video · long-term · custom
 ├── Travel & outstation note
 ├── Media kit (gated download)
 └── Request Commercials form (package pre-selected when opened from a card)
```

---

## 8. UI direction — "Architectural Editorial"

**Concept.** The site reads like a luxury architecture magazine produced by a film studio. Ivory, paper-like editorial pages alternate with near-black "screening room" sections wherever video plays. The rhythm of light pages and dark cinema sections *is* the brand: presentation and production.

| Token | Value |
| --- | --- |
| Ivory (ground) | `#F7F5F0` |
| White (cards) | `#FFFFFF` |
| Luxury Black | `#111111` |
| Charcoal | `#1A1A1A` |
| Secondary Grey | `#6F6F6F` |
| Border | `#E7E2D9` |
| Accent — muted bronze | `#9C7A4E` (hairlines, index numbers, focus rings; never large fills) |

**Typography.** *Cormorant Garamond* for editorial display headlines: large, tight leading, occasional italics for emphasis. *Manrope* for UI and body text. Micro-labels are uppercase Manrope, 11–12px, tracked +0.18em. Body text never goes below 16px on mobile.

**Signature details**
- The **×** collaboration mark as a recurring motif (lockup, dividers, favicon).
- Section index numbers ("04 — Meet Harjot") in bronze on a hairline rule, like magazine folios.
- Full-bleed 9:16 reel cards with a slow scale on hover/focus and a thin progress ring on play.
- Generous whitespace; asymmetric two-column editorial layouts on desktop that collapse to a single column on mobile.
- Motion: reveal-on-scroll (fade + 12px rise), image scale 1.00 → 1.04, and nothing more. Everything respects `prefers-reduced-motion`.
- No gradients (except a scrim over video), neon, cartoon icons, or stock-photo clichés. Icons are thin 1.5px line glyphs, used sparingly.

**Mobile.** 9:16 reels in a scroll-snap carousel, 48px minimum tap targets, and a sticky bottom bar (*Request Collaboration* + WhatsApp) that hides while a form is in view. The full-screen menu uses the serif for large navigation links.

---

## 9. Build phases

1. Blueprint (this document) ✔
2. Design system: tokens, type, buttons, cards, forms, video cards
3. Homepage
4. Portfolio, projects, Harjot, Property1313, PACEWALK
5. Collaborations, commercial kit, media kit
6. Lead forms, CRM, admin
7. WhatsApp, email, analytics, SEO
8. Performance
9. Security review
10. QA

## 10. Content required before launch

Tracked live on the admin dashboard → *Launch Readiness*.

- Real showreel video (MP4 or YouTube/Vimeo link) and poster
- Harjot: approved biography, profile and cover photographs, social links, verified statistics with dates
- Property1313: about text, Instagram URL, verified analytics
- PACEWALK: final description, office details, WhatsApp number, email
- Real projects with client permission (replace every sample marked *Placeholder*)
- Instagram reel links and thumbnails
- Commercial packages: confirm deliverables and whether prices are shown
- Media kit PDF
- Testimonials and brand logos (with written permission)
- Legal review of Privacy Policy, Terms and Collaboration Disclaimer
- GA4 / GTM / Meta Pixel IDs, SMTP credentials, Turnstile keys, production domain
