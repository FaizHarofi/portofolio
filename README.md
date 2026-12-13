# MyPortofolio — Fairuz Dzikri Harofi

Personal developer portfolio and built-in Admin CMS built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **Tailwind CSS v4**, and **Motion**.

## Features

### Public Portfolio
- **Home (`/`)**: Hero with editable rotating sentences (`FlipSentences`), live **Spotify Now Playing** pill widget (auto-hides when idle), About intro, **GitHub Contribution Graph** (auto-detected or configurable from Admin), and time-windowed *Recent Projects*, *Blog*, and *Achievements* (empty sections auto-hide).
- **About (`/about`)**: Profile header with location & social links, collapsible Work Experience, Education, Achievements & Certifications (with nested batches/sub-items), and multi-color icon-only Technical Skills.
- **Projects (`/project`, `/project/[slug]`)**: Uniform 2-column grid with icon-backed tech stack filter pills, live links, rich case study pages, reading progress bar, and one-click link copy.
- **Blog (`/blog`, `/blog/[slug]`)**: Tag-filterable writing list with reading-time estimates, rich-text/MDX rendering, and scroll progress bar.
- **Gallery (`/gallery`)**: Photo & video gallery with media-type filters (`All`, `Images`, `Videos`) and interactive lightbox preview.
- **Navigation & Motion**: macOS-style spring **Floating Dock** (desktop), mobile drawer header, SVG-morph Light/Dark toggle with View Transitions API, compositor-only page transitions (respecting `prefers-reduced-motion`), and live timezone/viewport corner HUD.
- **Bilingual UI (`id` / `en`)**: Switchable from Admin Settings — updates page copy, navigation labels, button tooltips, and clock formatting.

### Built-in Admin CMS (`/admin`)
- Protected via HMAC-signed `httpOnly` cookie session enforced in `proxy.ts`.
- **Blog & Project Editor**: TipTap rich-text editor, cover & gallery media picker, and grouped searchable **Tech Stack Multi-Select** (250 curated tech icons across 8 categories).
- **About Editor**: Manage intro, work experience, education, achievements (with nested batches & certificate images), icon-only technical skills, and About social links.
- **Gallery, Media & Social Managers**: Upload/manage images & videos via Vercel Blob (or local storage in dev), and manage Floating Dock social links.
- **Settings (`/admin/settings`)**: Profile & avatar, site language (`id`/`en`), Hero rotating sentences, Recent window (`7` / `30` / `90` / `180` / `365` days or all time), GitHub graph toggle/username, and **1-click Spotify OAuth Connect**.
- **Dual-Mode Storage**: Uses **Supabase** + **Vercel Blob** in production, with automatic local JSON fallback (`.portofolio-posts.json`, `.portofolio-settings.json`) for zero-setup local development.

## Tech Stack

- **Framework**: Next.js `16.5.1` (App Router, Turbopack, `proxy.ts`)
- **UI & Styling**: React 19, TypeScript, Tailwind CSS v4, Radix UI, Lucide Icons, `tech-stack-icons`, Geist Font
- **Motion**: `motion/react` + CSS compositor transitions
- **CMS & Storage**: TipTap v3, Supabase (`@supabase/supabase-js`), Vercel Blob (`@vercel/blob`)

## Getting Started

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in the values you need:

```env
# Admin CMS Password (falls back to "admin123" locally if empty)
PAGE_ACCESS_PASSWORD=

# Database (Supabase — optional locally via JSON fallback, required on Vercel)
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=

# Media Storage (Vercel Blob — for uploads in /admin/media & /admin/gallery)
BLOB_READ_WRITE_TOKEN=

# Public Site URL (for SEO metadata, sitemap.xml, and robots.txt)
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Spotify Now Playing (optional — OAuth 2.0 via /admin/settings)
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
# SPOTIFY_REDIRECT_URI=http://127.0.0.1:3000/api/admin/spotify/callback
```

### 3. Run Development Server

```bash
pnpm dev
```

Open `http://localhost:3000` for the public portfolio and `http://localhost:3000/admin` for the Admin CMS.

### 4. Spotify Now Playing Setup (Optional)

1. Create an app in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) with **Web API** enabled.
2. Add your callback URL to **Redirect URIs**:
   - Local: `http://127.0.0.1:3000/api/admin/spotify/callback`
   - Production: `https://your-domain.com/api/admin/spotify/callback`
3. Put `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` in `.env.local` (or Vercel Environment Variables).
4. Open `/admin/settings` → **Home** tab → click **Connect Spotify**.

## Scripts

```bash
pnpm dev        # Start Next.js development server (Turbopack)
pnpm typecheck  # Run TypeScript type check (tsc --noEmit)
pnpm build      # Build production bundle
pnpm start      # Start production server
```

## Project Structure

```text
├── admin/           # Admin CMS shell, editors, i18n, and scoped shadcn-admin styles
├── app/             # Next.js App Router pages (public, /admin, and /api routes)
├── components/      # Shared UI, navigation (Floating Dock, Mobile Drawer, PageTransition), portfolio views
├── config/          # Site constants and default fallback config
├── design-system/   # Core UI primitives, Tailwind v4 globals.css, and theme provider
├── features/        # Home modules (GitHub graph, HomeProjects, NowPlayingPill, Info HUD)
├── lib/             # Auth, Supabase, Vercel Blob, Spotify OAuth, and data loaders
├── public/          # Static assets and fonts
├── resources/       # Default seed content, ID/EN copy dictionary, and icon registry
├── types/           # TypeScript definitions for content and database models
├── utils/           # Date formatting, reading time, recent window, and 250+ tech icon catalog
└── proxy.ts         # Next.js 16 proxy guarding /admin and /api/admin routes
```

## License

Licensed under the [MIT License](./license.md).

## Credits & Acknowledgments

This portfolio builds upon and adapts open-source work from:

- **[bucharitesh.in](https://bucharitesh.in)** by **[Ritesh Bucha](https://github.com/bucharitesh/bucharitesh.in)** — original minimal portfolio template, visual layout, Floating Dock, theme transition, and motion design system.
- **[Magic Portfolio](https://github.com/once-ui-system/magic-portfolio)** by **[Once UI](https://once-ui.com)** — original portfolio structure and content architecture adapted for the Admin CMS.
- Built with [Next.js](https://nextjs.org), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com), [Motion](https://motion.dev), [Radix UI](https://www.radix-ui.com), [TipTap](https://tiptap.dev), [Lucide](https://lucide.dev), and [tech-stack-icons](https://github.com/dheereshagrwal/colored-icons).
