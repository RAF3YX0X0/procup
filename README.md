# ProCUP 2027 website

The event site for **ProCUP 2027** (MAJU CodeCraft × Tekno Fest), built as an original block/voxel universe with a different world per section.

- `CLAUDE.md` holds the event facts, brand and **public-site rules**. Read it before editing content.
- `PROMPT.md` is the original build brief.
- `content/site.ts` holds **all site text**. Edit this file to change content.

---

## Run it locally

Requires Node 20+.

```bash
npm install
cp .env.example .env.local     # then fill in values (all optional for local dev)
npm run dev                    # http://localhost:3000
```

Production check:

```bash
npm run build && npm run start
```

Without Supabase / SMTP env vars, form submissions in **dev** are logged to the terminal and show the success state. In **production** they show a message asking people to email `CodeCraft.Society@jinnah.edu` instead.

---

## Editing content (no component changes needed)

Everything is in **`content/site.ts`**:

| What | Where in `site.ts` |
|---|---|
| Dates, venue, countdown target, registration close date | `event` |
| Competitions: copy, prizes, teams, fee, team size, rules, timeline, FAQs | `competitions[]` |
| Fee sign-off | set `feeConfirmed: true` to remove the "to confirm" tag |
| Team size | replace `teamSize: "TBC"` |
| Home FAQ | `faqs` |
| Two-day schedule / key dates | `schedule`, `keyDates` |
| MCC team / Tekno Fest team | `team`, `teknoFestTeam` |
| Sponsor slots ("Your logo here") | `partners.sponsorSlots`: add `name` + `logo` (put the file in `public/partners/`) |
| Sponsor page copy and partnership types | `sponsor` |
| Contacts, socials | `contact`, `socials` (add a `url` to make a social live) |
| GG Night date / passes | `ggNight` |

**Team photos:** drop a square JPG (600×600+) into `public/team/` named `firstname-lastname.jpg` (e.g. `areeba-kalwar.jpg`; titles like "Ms." are ignored). The About page picks it up on the next build; until then a generated pixel avatar is shown. You can also set `photo: "file.jpg"` on a person.

**Supabase (registrations + payment screenshots):** team registrations are saved to Supabase, and the payment screenshot each team attaches (compressed in the browser to ~450 KB) goes to the private Storage bucket `payment-screenshots` as `<competition>/<ref>.jpg`. Setup: create a Supabase project, open **SQL Editor**, paste and run [`supabase/schema.sql`](supabase/schema.sql), then set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (Project Settings → API) in `.env.local` / Vercel.

**Pricing** (`fees` per competition and `payment` in `content/site.ts`, rules in `feeFor()` in `lib/registration.ts`):

| | Until 25 Dec (early bird) | From 26 Dec | With ambassador / society code (from 26 Dec) |
|---|---|---|---|
| Build Karo | 3,000 | 3,500 | 3,000 |
| Logic Lagao | 2,500 | 3,000 | 2,500 |
| Finovate | 2,000 | 2,500 | 2,000 |

Codes are refused during early bird ("discounts apply on normal prices"). Teams that tick the **MAJU** box pay the early-bird price until registrations close on 31 Dec (not advertised on the form). No price ever goes below early bird. The payment account is set in `payment.number` / `payment.accountName`; while empty, the form says details are coming soon.

**Email (Microsoft 365 SMTP):** the site sends from `CodeCraft.Society@jinnah.edu`: a "registration confirmed" email to each team (lead + members copied) and the sponsor / ambassador / contact forms straight to the inbox. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` (see `.env.example`). Resend is an optional backup.

- **Team caps:** Build Karo 50, Finovate 50, Logic Lagao 65, set in the `competition_caps` table and enforced by a database trigger, so two teams can't both take the last spot. Change a cap by editing that table. Teams with status `Rejected` don't count, so rejecting a fake or duplicate registration frees its spot.
- Brand ambassador and sponsorship forms are emailed, not stored in Supabase.
- When a competition is full, its registration section shows "Registrations full" and the API refuses new teams. The form also shows how many spots are left.
- A transaction ID can only be used once.
- Review entries in the Supabase **Table Editor**: `registrations` (set `status` to `Confirmed` or `Rejected` after checking payment), `ambassador_applications`, `sponsor_enquiries`.
- If Supabase can't be reached, the registration (with its screenshot) is emailed to CodeCraft.Society@jinnah.edu so nothing is lost; those rows aren't counted towards the cap, so add them to Supabase by hand.
- Registrations are viewed in the separate read-only CRM site (`procup-crm` repo), which reads the same Supabase project.

**Registration form:** the site's own stepped form (questions mirror the original Microsoft Forms; edit them in `lib/registration.ts` and `components/forms/RegistrationForm.tsx`). Fees come from `fees` in `content/site.ts`; payment details from `payment`. Registrations go to Supabase; ambassador, sponsor, contact and notify-me forms are emailed to CodeCraft.Society@jinnah.edu.

After **31 Dec 2026** (PKT) the registration form switches to "Registrations closed" automatically, and the API stops accepting registrations.

**Brand Ambassadors (`/ambassadors`):** copy, perks, steps and FAQs are in `ambassadors` in `content/site.ts`. Applications use the built-in form (emailed to CodeCraft.Society@jinnah.edu like the sponsor form). To use a Microsoft/Google form instead, set `ambassadors.formUrl` to its embed link.

**Pixel font:** Jersey 15 (`assets/fonts/Jersey15-latin.woff2`) for headings, wordmarks and numbers. It replaced Pixelify Sans, whose c / e / g and digits were hard to read.

**Brand rules to keep in mind** (from `CLAUDE.md` §1): no money talk except prizes and fees; "open to all students and learners across Pakistan, colleges first"; final competition names only; prize pools always via the `<Prize>` component (small "UP TO"); email exactly `CodeCraft.Society@jinnah.edu`; no Tekno Fest on `/gg-night`; marks in `public/brand/` are never edited.

---

## Deploy (Vercel)

1. Push this folder to a GitHub repo.
2. In Vercel, **Add New → Project**, import the repo (framework: Next.js, defaults are fine).
3. Add environment variables from `.env.example`:
   - `NEXT_PUBLIC_SITE_URL`: the final domain, e.g. `https://procup.example.com` (used for sitemap, OG and JSON-LD)
   - `RESEND_API_KEY` and `RESEND_FROM` (verify your sending domain in Resend first; until then `onboarding@resend.dev` works for testing)
   - the three `NEXT_PUBLIC_FORM_*` URLs when ready
4. Deploy. Changing env vars needs a redeploy.

---

## Architecture

```
app/
  layout.tsx            fonts, world tokens (from brand-tokens.json), nav, footer, smooth scroll, world transition
  page.tsx              Home (obsidian world)
  build-karo/ logic-lagao/ finovate/   competition worlds (shared template)
  gg-night/             coming-soon world (no Tekno Fest)
  register/ ambassadors/ about/ sponsor/ contact/
  not-found.tsx         "You fell into the void"
  api/enquiry/route.ts  sponsor / contact / ambassador / notify → email (SMTP, Resend backup)
  api/register/route.ts team registrations → Supabase (email fallback) + confirmation email
  */opengraph-image.tsx per-page OG images (next/og, Anton + unaltered brand marks)
  sitemap.ts robots.ts
components/
  brand/       Wordmarks (real text), Mark (fixed SVGs), Prize, PressureBar
  world/       Backdrop (server-rendered pixel diorama), Lazy3D, WorldHero
  world/three/ VoxelMesh (instanced blocks), Worlds (5 scenes), WorldCanvas
  home/ competition/ about/ forms/ layout/ ui/
content/site.ts  all copy
lib/
  voxel/textures.ts  procedural 16×16 block textures (canvas, seeded RNG, NearestFilter)
  voxel/scenes.ts    voxel layouts per world (single source for 3D and fallback)
  voxel/project.ts   front-projects a scene into SVG pixel runs for the no-WebGL fallback
  worlds.ts fonts.ts dates.ts schemas.ts jsonld.tsx og.tsx rateLimit.ts
public/  brand/ logos/ video/ audio/ team/ partners/
```

### The worlds

| Page | World | What happens |
|---|---|---|
| Home, About, Sponsor, Contact, 404 | **Obsidian** | Night sky, obsidian ground with crying-obsidian glow, floating shards and particles. On the home hero a portal ignites (pixel swirl shader) behind the trophy and wordmark; scrolling dollies the camera towards it. |
| Build Karo | **Obsidian builder zone** | Scaffolding and a cream/green build that is placed block by block in a loop; a "now placing" hotbar walks through Brief → Demo. |
| Logic Lagao | **Netherite** | Netherite bricks, ancient-debris clusters, basalt pillars, lava pools with flickering light and embers; transparent code rain and a terminal with a live contest clock. |
| Finovate | **Overworld** | Daylight, grass, blocky clouds, spinning gold coins and a stylised voxel skyline of I.I. Chundrigar Road landmarks (no logos or signage); a ticker strip in Finovate colours. |
| GG Night | **GG Night** | Indigo starry sky, block stage with truss, sweeping stage beams and fireflies; "COMING SOON", countdown and notify-me. |

All art is generated in code: no external textures, no game assets.

### Performance and accessibility

- **3D is an enhancement.** Every hero first renders a server-side SVG "diorama" (the same voxel scene, front-projected) with CSS particles, so the first paint is cheap and works without JS.
- three.js loads only when the device can handle it: WebGL2, ≥4 cores and ≥4 GB memory (≥6/≥6 on phones), no data-saver, no 2G/3G, no `prefers-reduced-motion`. It loads after idle on desktop and after the first touch or scroll on touch devices. It pauses when off-screen, and DPR drops automatically if frames suffer. Visitors can also tick **Lite mode** in the footer.
- Lenis, GSAP and Howler are code-split and loaded after hydration (Howler only when sound is turned on). Sound is **off by default**.
- Headlines and wordmarks are real text; Urdu wordmarks have an English accessible name. Skip link, focus rings, keyboard menus, `<details>` FAQ, labelled forms with inline errors, and reduced-motion support throughout.
- The reveal video downloads only near the viewport. The Google Map loads only on click.

### Libraries (beyond the brief)

- `@hookform/resolvers`: connects zod schemas to react-hook-form (same schema validates on the server).
- `@tailwindcss/postcss`: Tailwind v4's PostCSS plugin.

### Spam protection

Honeypot field and a per-IP rate limit of 5 submissions per 10 minutes. The limiter is in-memory, so it applies per server instance. For a global limit, swap `lib/rateLimit.ts` for Upstash Redis (`@upstash/ratelimit`).

---

## Before launch

- [ ] Supabase schema run (`supabase/schema.sql`), `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` set
- [ ] Payment account in `payment.number` / `payment.accountName` (`content/site.ts`)
- [ ] SMTP for CodeCraft.Society@jinnah.edu (`SMTP_*`, Authenticated SMTP enabled by MAJU IT)
- [ ] Rulebooks (replace rule summaries) and judges
- [ ] Team photos in `public/team/`; Tekno Fest team names and roles
- [ ] Confirmed sponsor logos in `public/partners/` (ProCUP 2027 partners only)
- [ ] Instagram / LinkedIn URLs
- [ ] Verify the MAJU street address in `contact.address`
- [ ] Higher-resolution / vector logos in `public/logos/`
- [ ] `NEXT_PUBLIC_SITE_URL` set to the real domain
