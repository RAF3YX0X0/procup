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

Without `RESEND_API_KEY`, form submissions in **dev** are logged to the terminal and show the success state. In **production** they show a message asking people to email `CodeCraft.Society@jinnah.edu` instead.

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

**Registration forms:** the three Microsoft Forms are set in `registrationForms` at the top of `content/site.ts` (embed mode, so visitors stay on the site). They appear on `/register` (tabs, deep links `/register#build-karo` etc.) and in each competition's Register section. To swap a form without editing code, set an env var in Vercel:

```
NEXT_PUBLIC_FORM_BUILD_KARO=https://forms.cloud.microsoft/pages/responsepage.aspx?id=…&embed=true
NEXT_PUBLIC_FORM_LOGIC_LAGAO=…
NEXT_PUBLIC_FORM_FINOVATE=…
```

After **27 Dec 2026** (PKT) the register sections switch to "Registrations closed" automatically. Note: Microsoft Forms sets its own third-party cookies inside the iframe; that lowers the Lighthouse "Best Practices" score on `/register` and can't be changed from our side.

**Brand Ambassadors (`/ambassadors`):** copy, perks, steps and FAQs are in `ambassadors` in `content/site.ts`. Applications use the built-in form (emailed via Resend like the sponsor form). To use a Microsoft/Google form instead, set `ambassadors.formUrl` to its embed link.

**Numbers:** digits in the pixel font come from Jersey 15 (`assets/fonts/Jersey15-digits.woff2`) because Pixelify Sans digits are hard to read; this is automatic for all text set in Pixelify.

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
  api/enquiry/route.ts  sponsor / contact / notify → Resend (zod, honeypot, rate limit)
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

- [ ] `RESEND_API_KEY` + verified sender domain
- [ ] Final fees → `feeConfirmed: true`; team sizes
- [ ] Rulebooks (replace rule summaries) and judges
- [ ] Team photos in `public/team/`; Tekno Fest team names and roles
- [ ] Confirmed sponsor logos in `public/partners/` (ProCUP 2027 partners only)
- [ ] Instagram / LinkedIn URLs
- [ ] Verify the MAJU street address in `contact.address`
- [ ] Higher-resolution / vector logos in `public/logos/`
- [ ] `NEXT_PUBLIC_SITE_URL` set to the real domain
