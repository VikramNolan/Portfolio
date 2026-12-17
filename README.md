# Vikram S — Portfolio

Personal portfolio for **Vikram S**, a Data Science & Machine Learning professional.
Dark, warm editorial design with a preloader, split-flap headline, a scroll-pinned
"hall of doors" for four projects, a scroll-pinned solar-system journey, and a
pull-cord theme toggle.

**Stack:** Next.js 16 (App Router, React 19, TypeScript) · Tailwind CSS v4 · Geist ·
Lenis · GSAP + ScrollTrigger · Vanta (Three.js) · react-bits components · lucide-react

---

## Highlights

- **Preloader + hero** — a parting-curtain intro that reveals the hero behind it; the
  hero split-flap board cycles through four phrases.
- **Choose a door** — a pinned hallway where each project is a coloured door. On desktop
  the active door centres itself, a spotlight card keeps the details in sync, and the
  wall settles on a snap point. On smaller screens and with reduced motion the four
  projects render as a simple card grid instead.
- **My journey** — a solar system on canvas. On desktop, seven milestones are drawn as
  planets on orbits; scrolling pins the stage and travels from planet to planet with an
  odometer, progress bar, jump dots and a "Back to start" control. On smaller screens
  the heading, orbit and active milestone card stack in normal flow and the jump dots
  switch planets without pinning. Reduced motion gets the static list.
- **About, skills, contact** — an editorial about column, grouped skill chips, and a
  dark contact panel with a magnetic "email me" button, copy-to-clipboard, and a
  footer of project/navigation/social links.
- **Themes** — dark and light, toggled by pulling the cord in the top-right corner
  (or the header button). The choice persists in `localStorage` and is applied before
  first paint to avoid a flash.
- **Motion & accessibility** — skip link, keyboard-operable doors, dots, menu and cord,
  focus-visible styles, ARIA labels/live regions, and a full `prefers-reduced-motion`
  path (no preloader, no pins, no WebGL, no smooth scroll).
- **Performance** — Google Fonts via `next/font`, system-friendly images, Vanta WebGL is
  loaded lazily and only on screens ≥ 900px without reduced motion, and is skipped when
  the host section is scrolled out of view.

## Pages

| Route | Description |
| --- | --- |
| `/` | Single-page home: hero, doors, journey, about & skills, contact. |
| `/projects/rag-assistant` | RAG Document Assistant — door 01 (navy). |
| `/projects/stroke-prediction` | StrokeRisk — door 02 (rust). |
| `/projects/neuroscan-ai` | NeuroScan AI — door 03 (forest). |
| `/projects/machpulse-ai` | MachPulse AI — door 04 (graphite). |
| any other `/projects/*` | Real 404 via `src/proxy.ts` + `not-found.tsx`. |

Also generated: `sitemap.xml`, `robots.txt`, `icon.svg`, and a dynamic Open Graph image.

## Getting started

Requires Node.js 20.9+ (developed on Node 24) and npm.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run lint     # eslint
npx tsc --noEmit # type-check
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical origin used for metadata, Open Graph URLs, `sitemap.xml` and `robots.txt`. Falls back to `https://vikram-portfolio.vercel.app`. Set it to your final domain (for example `https://vikram.dev`, no trailing slash needed). |

Create a `.env.local` for development if you need to override it:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

`.env*` is git-ignored.

## Editing content

Everything you'd normally want to change lives in **`src/lib/content.ts`**:

- `profile` — name, role, email, location, status, GitHub/LinkedIn URLs
- `hero` — split-flap words, intro line, stats
- `projects` — the four doors/projects: colours, copy, bullets, tech, links, metrics,
  and image references (`public/projects/...`)
- `journey` — the seven solar-system milestones
- `about`, `aboutFacts`, `skills`, `navLinks`, `socials`

Design tokens, layout and section styling are in `src/app/globals.css` (CSS custom
properties at the top: `--bg`, `--ink`, `--accent`, door colours, etc.).

## Deploying to Vercel

1. Push this repository to GitHub (already wired to `main`).
2. In [Vercel](https://vercel.com/new), **Import Git Repository** → pick the repo.
3. Framework preset: **Next.js** (auto-detected). Build command `npm run build`,
   install command `npm install`, output is handled automatically.
4. (Optional) Add `NEXT_PUBLIC_SITE_URL` under **Project → Settings → Environment
   Variables** once you know your production URL or custom domain, then redeploy.
5. Deploy. No other configuration, secrets or external services are required — the site
   is fully static apart from the tiny `proxy.ts` 404 guard for unknown project slugs.

## Project structure

```
src/
  app/
    layout.tsx            fonts, metadata, theme/intro boot script, Person JSON-LD
    page.tsx              home (Preloader, Hero, Doors, Journey, AboutSkills, ContactFooter)
    globals.css           design tokens + every section's styles
    projects/[slug]/      statically generated project detail pages
    not-found.tsx         branded 404
    opengraph-image.tsx   dynamic OG card
    sitemap.ts, robots.ts, icon.svg
  components/
    SmoothScroll.tsx      Lenis + GSAP ticker + scroll snapping
    Preloader.tsx, Hero.tsx, FlapBoard.tsx
    Doors.tsx             pinned hallway (ScrollTrigger), cursor label
    Journey.tsx           pinned solar system (canvas)
    AboutSkills.tsx, ContactFooter.tsx
    Cord.tsx              canvas pull-cord theme toggle
    AmbientVanta.tsx      lazy Vanta Fog wrapper (Three.js)
    ProjectMock.tsx       CSS/HTML mock UI for stroke & machpulse pages
    reactbits/            adapted react-bits: BlurText, CountUp, Magnet, SpotlightCard
  lib/
    content.ts            all site copy/data
    gsap.ts, scroll.ts, theme.ts, intro.ts
  proxy.ts                returns real 404 for unknown /projects/:slug
public/
  image.png               portrait
  projects/…              project screenshots
```

## Credits

- [react-bits](https://www.reactbits.dev/) (MIT) — `BlurText`,
  `CountUp`, `Magnet`, `SpotlightCard` were adapted into `src/components/reactbits/`.
- [Vanta.js](https://www.vantajs.com/) + [Three.js](https://threejs.org/) — ambient
  "Fog" background in the Journey and Contact sections.
- [Lenis](https://lenis.darkroom.engineering/) — smooth scrolling.
- [GSAP](https://gsap.com/) + ScrollTrigger — pinned sections and timelines.
- [Geist](https://vercel.com/font) and [lucide](https://lucide.dev/) icons.
- Design and copy are original to this site.

## Notes

- **StrokeRisk** and **NeuroScan AI** are educational projects. They are not medical
  devices and must not be used for clinical diagnosis or treatment decisions.
- **MachPulse AI** is a demonstration of predictive-maintenance modelling on a public
  dataset, not a certified industrial control system.
