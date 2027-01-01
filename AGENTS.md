<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# KIUCLIP / CLIP agent notes

- Brand: **KIUCLIP**. Product/tool: **CLIP** only (capture live streams by URL, detect moments, generate/edit clips, publish to social). There is no separate “KIU” tool/system.
- Product UI is mostly static `public/kiuclip.html` + `public/app.js` (vanilla JS) loading views from `public/*.html`; Next pages are landing/login/paywall (`src/app`).
- No automated tests configured. Use `npm run lint` and `npx tsc --noEmit` for verification.

## Commands
- `npm run dev` — Next.js dev server (http://localhost:3000; main product UI: `/kiuclip.html`).
- `npm run build` / `npm run start` — production build/serve.
- `npm run lint` — ESLint (`eslint.config.mjs`, next core-web-vitals + TS).
- `npm run worker` — local job worker (`scripts/worker.mjs`); polls `POST /api/cron/process-jobs` then `POST /api/cron/process-publications` every 15s. Needs `APP_URL` (default `http://localhost:3000`) and `WORKER_TOKEN` matching the server.
- Manual typecheck: `npx tsc --noEmit`.

## Architecture (what is wired where)
- Next.js App Router app (`src/app`) + static product frontend in `public/`.
- `src/app/page.tsx` is the marketing landing; `src/app/login` and `src/app/paywall` are Next pages; `src/app/dashboard/page.tsx` redirects to `/kiuclip.html`.
- Product UI is the static shell `public/kiuclip.html` driven by large vanilla JS `public/app.js` (and other static HTML assets in `public/`). In-app UX changes usually mean editing `public/app.js`/`public/*.html`, not React components.
- API routes live under `src/app/api/*` (auth, clips, capture-sessions, publications, social, paypal, cron, admin, me, etc.). Shared backend logic is in `src/lib/*`.
- Supabase: browser client `src/lib/supabase.ts`; server cookie client `src/lib/supabase-server.ts`; service-role admin client `src/lib/supabase-admin.ts` (server-only, uses `SUPABASE_SERVICE_ROLE_KEY`).
- Media storage: `src/lib/media-storage.ts` selects backend via `MEDIA_STORAGE` (`supabase` default for Vercel, `local` for the dedicated server). All clips/thumbnails/brand logos/frames go through it. Local mode stores files under `MEDIA_LOCAL_DIR` per `user_id`, enforces per-plan quota (`MEDIA_QUOTA_MB` / `MEDIA_PRO_QUOTA_MB`), and serves files privately via `src/app/api/media/[bucket]/[...path]/route.ts` (session + folder ownership check, HTTP Range support). `Dockerfile` + `docker-compose.yml` package app + worker with ffmpeg/yt-dlp installed; see `DEPLOY.md`.
- SQL migrations are plain files in `supabase/migrations/` (ordered by timestamp filename). Apply manually in order in Supabase SQL editor; there is no repo migration command.

## Auth, plans, and request gating
- `src/proxy.ts` (Next proxy, exported `config.matcher`) is the central gate: suspicious-query blocking, 2MB body limit, API rate limiting (general/expensive/auth tiers), Supabase session refresh, and entitlement redirects for `/kiuclip.html`, `/paywall`, `/dashboard/*`.
- `/kiuclip.html` requires an entitled user; non-entitled users are redirected to `/paywall`; entitled users on paywall are redirected to `/kiuclip.html?plan=...`.
- Plan/entitlement source of truth is `src/lib/account.ts` (`kiu` $7/3 captures, `kiu_pro` $20/6 captures; 24h trial from `user.created_at`). Paid state is read from `memberships` (preferred) and falls back to `app_metadata` (server-controlled). Superadmin/admin bypass billing (`SUPERADMIN_EMAILS` / `NEXT_PUBLIC_SUPERADMIN_EMAILS` / app_metadata role flags); only superadmin is "owner" for admin screens.
- CSRF: **intentionally disabled** — it repeatedly blocked legitimate actions for existing users (`kiu_csrf_v2` / `X-CSRF-TOKEN` headers left in the frontend are ignored). Do **not** re-enable CSRF enforcement without the user's explicit request.

## Media/worker/runtime gotchas
- Clip generation (`src/lib/clip-engine.ts`) requires system binaries `ffmpeg`/`ffprobe` and `yt-dlp` (not npm deps). Missing binaries break clip/capture flows at runtime.
- Cron routes (`/api/cron/process-jobs`, `/api/cron/process-publications`) expect `x-worker-token` matching `WORKER_TOKEN` in production; misconfig/missing token returns 401/503.
- `next.config.ts` sets `cacheComponents: true` and a strict-ish CSP with hardcoded Supabase/PayPal/social endpoints; update CSP when adding external services.
- `public/sw.js` is served with no-store headers (see `next.config.ts`).

## Env/config
- Copy `.env.example` to `.env.local` for local dev; never commit `.env.local`. `.env.example` currently contains real-looking values/placeholders mixed in—treat as sensitive and do not propagate secrets.
- Required integrations are wired through env: Supabase, PayPal (plan IDs/webhook), social OAuth creds, `WORKER_TOKEN`, `NEXT_PUBLIC_APP_URL`.
- Path alias: `@/*` -> `./src/*` (tsconfig).