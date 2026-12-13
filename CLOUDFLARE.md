# Cloudflare Workers hosting (alternative to Render)

CloudStream Web runs on Cloudflare Workers via
[OpenNext for Cloudflare](https://opennext.js.org/cloudflare)
(`@opennextjs/cloudflare`), with Neon PostgreSQL as the database.
The same codebase still builds for Render/Node (`npm run build`).

## How it fits together

- `wrangler.jsonc` — Worker `cloudstream-web`, `nodejs_compat`,
  `global_fetch_strictly_public`, static assets from `.open-next/assets`.
- `open-next.config.ts` — default config, no R2/D1 cache (all pages are
  `force-dynamic`, data lives in Neon).
- Database: Prisma + `@prisma/adapter-neon` (Neon serverless driver over
  WebSocket). No native query-engine binary or raw TCP, so it works in
  Workers and Node alike. `DATABASE_URL` must be the Neon **pooled**
  connection string.
- Scheduler: Workers isolates are short-lived, so the in-process
  `setInterval` scheduler is disabled (`DISABLE_SCHEDULER=1` var).
  Repository sync is triggered through `POST /api/cron/sync` with an
  `x-cron-secret` header instead (see below).
- SSRF guard: `dns.lookup` does not resolve in workerd, so
  `src/lib/security.ts` falls back to DNS-over-HTTPS
  (cloudflare-dns.com) for the private-IP check. The
  `global_fetch_strictly_public` flag also blocks private-IP fetches.

## Verified locally (2026-12-13)

- `npm run build:cf` — OpenNext build complete.
- `wrangler deploy --dry-run` — total upload 9,422 KiB / **gzip
  2,312 KiB**, under the Workers Free 3 MiB gzip limit.
- `wrangler dev` (local workerd): `/api/health` 200, `/` 200,
  `/login` 200, `POST /api/cron/sync` without secret → 401.
- `npm run build` (Render/Node) still passes; unit tests 9/9.

Not yet verified: a real deploy against the live Neon database
(needs the pooled `DATABASE_URL` as a Worker secret).

## Deploy steps (needs account owner approval)

```bash
npm install
npx wrangler login            # Cloudflare account sign-in
npx wrangler secret put DATABASE_URL     # Neon pooled connection string
npx wrangler secret put ADMIN_EMAIL
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put CRON_SECRET      # any long random string
# optional: npx wrangler secret put TMDB_API_KEY
npm run deploy:cf             # opennextjs-cloudflare build && deploy
```

Before first deploy, create the tables and seed data in Neon from a
machine with the connection string:

```bash
DATABASE_URL=<neon-pooled-url> npx prisma db push
DATABASE_URL=<neon-pooled-url> npm run db:seed
```

The Worker is then live at `https://cloudstream-web.<account>.workers.dev`
(custom domain can be attached in the Cloudflare dashboard).

## Repository sync cron

Point any external cron (cron-job.org, GitHub Actions schedule, or a
tiny scheduled Worker) at it every 30 minutes; repositories sync when
their per-repo interval (default 6h) is due:

```bash
curl -X POST -H "x-cron-secret: $CRON_SECRET" \
  https://cloudstream-web.<account>.workers.dev/api/cron/sync
```

## Free-tier notes

- Workers Free: 100k requests/day, 10ms CPU per request (the app is
  mostly I/O-bound; bcryptjs login/register is the main CPU cost and
  may be slow or hit limits under load — Workers Paid raises this).
- No sleep/cold-start wait like Render Free; Neon free tier still
  autosuspends compute when idle, so the first DB query after idle
  can take a few seconds.
- In-memory rate limiting is per-isolate on Workers (best-effort),
  same caveat as the multi-instance Node deployment.

<!-- Cloudflare build trigger: 2026-12-13 -->

## Database tables on Cloudflare

`prisma db push`/seed do not run automatically on Workers. Two options:

1. Set `DATABASE_URL` (and `ADMIN_PASSWORD`) as Cloudflare **build
   variables** — `npm run build:cf` then runs db push + idempotent seed
   before the OpenNext build.
2. Or after deploy, create tables + admin + official repository with:
   `curl -X POST -H "x-setup-secret: <ADMIN_PASSWORD>" https://<worker>/api/admin/setup`
   (idempotent, safe to repeat; catalog seed still needs option 1 or
   admin import).
