# Build brief: ProCUP 2027 website

> **Update (Dec 2026):** Finovate and GG Night have been dropped, and the event moved to 8–9 January 2027. `CLAUDE.md` has the current details; ignore Finovate, GG Night and the old dates below.

Paste this into Claude Code as the first message (or say "Read PROMPT.md and build it"). All content, brand and rules are in `CLAUDE.md`; follow its rules over anything here.

---

## Goal

Build an immersive, dynamic event website for **ProCUP 2027** in the spirit of the Coders Cup 26 site (https://www.coderscup26.com): there, every page feels like stepping into a themed world (theirs is Harry Potter). Ours is an **original block/voxel universe**, with a different "world" per section. Open that site yourself for ideas on storytelling, scroll moments and per-competition worlds, but copy nothing from it.

It must feel like a game world, load fast, work perfectly on phones (most visitors come from Instagram on mobile), and let students register for each competition.

## Stack

- **Next.js 15** (App Router, TypeScript, React Server Components), deploy on **Vercel**.
- **Tailwind CSS v4** with the brand tokens from `assets/brand/brand-tokens.json` as theme variables (one theme per world).
- **React Three Fiber + drei** for voxel scenes. Use instanced meshes; generate 16×16 block textures procedurally in code (canvas) so all art is original. Pixel-crisp filtering (`NearestFilter`).
- **GSAP + ScrollTrigger** for scroll-driven scenes, **Framer Motion** for UI and page transitions, **Lenis** for smooth scroll.
- **react-hook-form + zod** for forms; **Resend** (via a route handler / server action) to email enquiries to `CodeCraft.Society@jinnah.edu`; honeypot + rate limit for spam.
- Optional sound with **Howler**, muted by default.
- All text content in one typed config: `content/site.ts` (event, competitions, schedule, FAQs, team, Tekno Fest team, partners, registration form URLs, socials). Pages read only from it, so the team can update content without touching components.

Add any other library you need; justify it in the README.

## Worlds (themes)

The brand marks never change (see CLAUDE.md §5). The world around them does.

| Page | World | Feel |
|---|---|---|
| Whole site (home, about, partners, sponsor, contact) | **Obsidian world** | Deep obsidian blocks with purple flecks, crying-obsidian glow, floating particles, a glowing portal. ProCUP orange/gold accents and the pressure bar. Night sky. |
| Build Karo | **Obsidian world, builder zone** | Same obsidian world, with scaffolding and cream/green blocks being placed: a hackathon "construction site". Build Karo green accents. |
| Logic Lagao | **Netherite world** | Dark netherite-grey bricks, ancient-debris textures, lava light and embers, basalt pillars. Terminal UI in Logic Lagao green/cyan; a live "code rain" or contest clock. |
| Finovate | **Overworld** | Daylight, grass blocks, blue sky with blocky clouds. Skyline of **voxel Pakistani financial landmarks** on Karachi's I.I. Chundrigar Road: Pakistan Stock Exchange building, State Bank of Pakistan, Habib Bank Plaza, MCB Tower, National Bank of Pakistan HQ. Original stylised voxel versions, recognisable by silhouette; **no bank logos or trademarks**. A ticker strip and gold coins in Finovate colours. |
| GG Night | **Its own night world** | Purple/indigo starry sky, stage lights, fireflies, in GG Night colours. Shows **"COMING SOON"** with a countdown to Sat 2 Jan 2027 evening and a "notify me" email field. No Tekno Fest branding here. |

Each world: a hero scene (3D on capable devices), layered parallax backgrounds, a world-specific loader, cursor/hover effects and a transition when you enter it (e.g. the obsidian portal ignites when you open a competition).

## Pages

1. **Home** (`/`)
   - Hero: obsidian portal that ignites into the ProCUP trophy and wordmark; "Code · Under · Pressure"; dates and venue; live countdown to 1 Jan 2027 9:00 AM PKT; "Register now" and "Become a sponsor" buttons.
   - "UP TO PKR 500,000" prize pool counter (small "UP TO").
   - Competitions: three portal cards (Build Karo, Logic Lagao, Finovate) plus GG Night "coming soon", each showing its mark, type, prize pool, teams and a link to its world.
   - Two-day schedule as a block-by-block timeline.
   - Partners strip: "MAJU CodeCraft × Tekno Fest present ProCUP 2027", Tekno Fest + Youth Intelligentsia, the co-partner reveal video, then sponsor slots ("Your logo here").
   - Who can join (open to all students and learners across Pakistan, colleges first), key dates, FAQ accordion, footer.
2. **Competition pages** (`/build-karo`, `/logic-lagao`, `/finovate`): world hero, what it is, format, prizes (1st/2nd/3rd), team count, eligibility, rules summary (placeholder until rulebooks are ready), timeline, judges/mentors (placeholder cards), FAQs, and a **Register** section with that competition's **embedded form** (Google Forms or Tally iframe whose URL comes from `content/site.ts`; if the URL is empty, show "Registrations open soon" with a notify-me field). Registration closes automatically after 27 Dec 2026.
3. **GG Night** (`/gg-night`): coming-soon page as described.
4. **Sponsor enquiry** (`/sponsor`): why sponsor, partnership types (no prices), the audience numbers, and an enquiry form: name, company, designation, email, phone, partnership interest (multi-select from CLAUDE.md §4), message. Sends via Resend and shows a success state. "Request the sponsorship deck" checkbox.
5. **About us** (`/about`): about ProCUP, about MAJU CodeCraft, about Tekno Fest, the **MCC team** grid and the **Tekno Fest team** grid (both from config; pixel-avatar placeholders until photos arrive). Hover a card to "mine" it and flip to the role.
6. **Contact** (`/contact`): email, partnerships contact, map/address for MAJU Karachi, socials, contact form (Resend).
7. Custom **404** in the obsidian world ("You fell into the void").

Shared: sticky nav with a world indicator, mobile menu, sound toggle (off by default), footer with logos and the credit line.

## Quality bar

- Mobile-first. On low-end phones or `prefers-reduced-motion`, replace 3D with pre-rendered images/CSS parallax; lazy-load all 3D below the fold.
- Lighthouse mobile: Performance ≥ 85, Accessibility ≥ 95, SEO ≥ 95. Real text (not images) for all headings and wordmarks.
- SEO: metadata, Open Graph image per page (generate with `next/og` using the marks), sitemap, robots, JSON-LD `Event` schema.
- Accessible: keyboard navigation, focus states, alt text, colour contrast on every world.
- `.env.example` for `RESEND_API_KEY` and the form URLs; README with run, edit-content and deploy steps.

## How to work

1. Read `CLAUDE.md`, look at `assets/` (especially `assets/brand/` and `assets/reference/`) and open the Coders Cup site for ideas.
2. Propose the folder structure and a short plan for each world, then build in this order: design system and content config → home → competition pages → about, sponsor, contact → GG Night → polish, performance, SEO.
3. Run it locally, check every page on desktop and a phone-size viewport, and fix anything off-brand or against the rules in CLAUDE.md §1 before saying it's done.
