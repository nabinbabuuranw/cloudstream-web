# CloudStream Web (unofficial)

Original, browser-native media center inspired by CloudStream's UX. Not affiliated with CloudStream. Android extensions are never executed; repository management is metadata-only. Playback limited to authorized sources: Internet Archive public-domain/licensed items, YouTube trailers, and admin-configured licensed HLS/MP4.

## Run locally
```bash
npm install        # or: bun install
cp .env.example .env   # set ADMIN_PASSWORD, optional TMDB_API_KEY
npx prisma db push
npm run db:seed    # admin + official repo registration + fixtures + Internet Archive import
npm run build && npm start
```
Dev: `npm run dev`. Tests: `npm test` (Vitest unit), `BASE=http://localhost:3000 npm run smoke`.

## Environment
See `.env.example`: DATABASE_URL, TMDB_API_KEY / TMDB_ACCESS_TOKEN (free from themoviedb.org → Settings → API), ADMIN_EMAIL/PASSWORD, SYNC_INTERVAL_HOURS, REDIS_URL.

## Notes
- Without TMDB key the catalog shows clearly-labelled DEV FIXTURES + real Internet Archive titles.
- First repository sync: login as admin → Repositories → Sync now (or wait for scheduler).
- Production deployment: see DEPLOYMENT.md.
