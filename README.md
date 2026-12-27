# Mitzuki (`@mitzuki.exe`) — Community Hub & Mitztery Confession

A handcrafted, Japanese-inspired community hub, social directory, and anonymous **Mitztery Confession** storytelling platform built for **Mitzuki** and the **Dango** community.

## Highlights

- **Bespoke editorial design & custom illustrations**: Warm washi paper (`#F4EDE4`), sumi charcoal ink (`#1A1716`), crimson-rose wax (`#B8424A`), matcha moss (`#4F6B4E`), and lantern amber (`#C48A3A`) — paired with custom ink-and-gouache artwork in `public/images/`.
- **Mitztery Confession (Anonymous Mailbox)**: Recreates the original Google Form (`Anonymous Codename` & `Story you want to share? (˶◜ᵕ◝˶)`), adding character counters, inline validation, `localStorage` draft auto-save, Clear form, duplicate-submission protection, honeypot/timing guards, rate limiting, and a 3D folding letter + wax-seal mailbox animation.
- **No visitor accounts required**: Submitting stories never asks for sign-in or email. Raw IP addresses are never stored on story records.
- **Dynamic Community & Social Directory**: Driven by PostgreSQL with verified URLs from `https://ln.ki/mitzuki.exe` (TikTok, Instagram, Discord, Dango Tip Box, and Original Form Archive).
- **Private Owner Dashboard (`/admin`)**: Protected by Auth.js Credentials + bcrypt password hashing + rate-limited sign-in. Manage stories (search, filter, sort, read/unread, featured, private notes, archive, delete, CSV export), announcements/events, social links, and mailbox pause controls.
- **Render-ready deployment**: Includes `render.yaml`, initial Prisma migration, health check endpoint (`/api/health`), and `.env.example`.

## Stack

- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4
- **Motion**: Framer Motion & GSAP (ScrollTrigger), with `prefers-reduced-motion` support
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: Auth.js v5 (`next-auth`) — single preconfigured owner account
- **Icons**: Lucide React

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your values:

   ```bash
   cp .env.example .env
   ```

   Generate a secure `AUTH_SECRET`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

   Set `OWNER_EMAIL` and `OWNER_PASSWORD` (at least 12 characters) for the single owner account. No credentials are hardcoded in the source code.

3. **Run database migrations & initialize the owner account**

   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npm run owner:init
   ```

   `npm run owner:init` (`prisma/seed.ts`):
   - Creates (or updates, if matching `OWNER_EMAIL`) the single `OWNER` account.
   - Seeds default `SiteSetting` values (`submissionsEnabled: true`).
   - Seeds the verified social links from `https://ln.ki/mitzuki.exe`.
   - Does **not** insert any fake stories or fake announcements.

4. **Start the development server**

   ```bash
   npm run dev
   ```

   - Public hub: `http://localhost:3000`
   - Private owner dashboard: `http://localhost:3000/admin` (intentionally unlinked from public navigation)

## Deploying to Render

This repository ships with [`render.yaml`](./render.yaml) defining:

1. **`mitzuki-postgres`** — Render PostgreSQL database for persistent storage across deployments and restarts.
2. **`mitzuki-hub`** — Render Web Service running:
   - Build command: `npm ci --include=dev && npx prisma generate && npm run build`
   - Start command: `npx prisma migrate deploy && npm run start`
   - Health check path: `/api/health`

### Step-by-step Render Deployment

1. Push this project to a GitHub/GitLab repository.
2. In Render, choose **New + -> Blueprint** and select the repository. Render reads `render.yaml` automatically.
3. Supply the prompted environment variables (`sync: false`):
   - `NEXT_PUBLIC_SITE_URL`: your Render URL (e.g. `https://mitzuki-hub.onrender.com`)
   - `AUTH_URL`: same canonical URL (e.g. `https://mitzuki-hub.onrender.com`)
   - `OWNER_EMAIL`: Mitzuki's private sign-in email
   - `OWNER_PASSWORD`: a strong unique password (minimum 12 characters)
   - `OWNER_NAME`: `Mitzuki`
4. Wait for the first deploy to finish (this runs `prisma migrate deploy` automatically).
5. Open the Web Service **Shell** tab in Render and initialize the owner account, default settings, and verified social links once:

   ```bash
   npm run owner:init
   ```

6. Visit `/admin` to sign in. After initializing the owner account, you can optionally remove `OWNER_PASSWORD` from Render's environment variables or keep it safely for future password resets via `npm run owner:init`.

## Security & Privacy Notes

- No public registration page, visitor accounts, or public login buttons.
- Every `/admin` page and `/api/admin/**` route validates the owner session server-side.
- Login and story submissions are rate-limited using expiring HMAC-SHA256 keyed hashes in PostgreSQL (`RateLimitBucket`), so raw IP addresses are never stored on story records.
- CSV export neutralizes spreadsheet formula injection (CWE-1236) and prepends a UTF-8 BOM for clean Excel compatibility.
- Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Robots-Tag: noindex` on `/admin`) are set in `next.config.ts`.
