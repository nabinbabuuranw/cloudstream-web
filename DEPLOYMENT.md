# Deployment

## Database (production PostgreSQL)
1. Create Neon (or any) PostgreSQL project; copy connection string.
2. In `prisma/schema.prisma` change datasource provider to `postgresql`.
3. Set `DATABASE_URL` (with `?sslmode=require`), run `npx prisma migrate dev --name init` locally against it or `npx prisma db push`, then `npm run db:seed`.

## App (Vercel or any Node host)
- Build: `npm run build`; start: `npm start`. Node 20+.
- Env: DATABASE_URL, TMDB_API_KEY, ADMIN_EMAIL, ADMIN_PASSWORD (strong), SYNC_INTERVAL_HOURS=6.
- Vercel Hobby is non-commercial only; serverless instances make the in-process scheduler unreliable — use the cron route pattern: schedule an external cron (e.g. Vercel Cron / GitHub Actions) to call an admin sync, or run on a persistent Node host (Render/Railway/VPS).

## Background sync (Redis + BullMQ)
Local/single-instance: built-in in-process scheduler (checks every 30 min, per-repo interval default 6h, locks + failure preservation).
Production scale-out: set REDIS_URL and run a BullMQ worker that calls `syncDueRepositories()` from `src/lib/repository.ts` on a repeatable 6h job with exponential backoff; the web tier must not run the in-process scheduler then (`DISABLE_SCHEDULER=1`).

## Free-tier limits (verify before relying)
Neon free: limited storage/compute. Render free: sleeps after 15 min idle. Vercel Hobby: non-commercial, bandwidth caps.

## Checklist
- [ ] Strong ADMIN_PASSWORD, TMDB key set
- [ ] PostgreSQL migrated + seeded, official repo synced
- [ ] HTTPS domain, scheduler/cron verified, backups enabled

## Render + Neon (prepared 2026-12-13)
1. Create Neon project (neon.tech, free) -> copy DATABASE_URL connection string.
2. Create GitHub repo nabinbabuuranw/cloudstream-web (public), push main.
3. Render: New Web Service from repo (render.yaml blueprint: free, Singapore, health /api/health) or Blueprint deploy.
4. Set env vars in Render: DATABASE_URL (Neon), ADMIN_EMAIL, ADMIN_PASSWORD, TMDB_API_KEY (optional).
5. Build runs prisma db push (creates tables) + next build; seed via Render shell: npm run db:seed.
