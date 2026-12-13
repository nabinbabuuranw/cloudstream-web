# CloudStream Web — Implementation Plan (fresh build, 2026-12-13)

Built from scratch per user spec; deleted earlier attempt was NOT restored/reused.

## Audit facts
- CloudStream (recloudstream/cloudstream) is GPL-3.0 Android/Kotlin, ships zero sources; extensions are Kotlin/JVM (.cs3/.jar) and cannot run in a browser. This is an original web implementation, unofficial, no copied code/assets.
- Official repo.json: {name, description, manifestVersion:1, pluginLists:[builds/plugins.json]}; plugins.json fields include name/internalName/version/apiVersion/status/authors/description/tvTypes/iconUrl/repositoryUrl/url/fileHash/jarUrl.
- Most third-party providers scrape unauthorized streams — never integrated. Playable catalog = TMDB metadata + YouTube trailers + Internet Archive public-domain/licensed + admin-configured authorized HLS/MP4 only.

## Architecture
Next.js 15 App Router + TypeScript strict + Tailwind 4 + Lucide; Prisma 6 (SQLite local → PostgreSQL prod); bcrypt + DB sessions (HttpOnly cookies); in-process scheduler fallback (30m check, per-repo 6h interval) → BullMQ/Redis in production; HTML5/HLS.js/WebVTT player.
Routes: / /search /movies /series /anime /watchlist /history /details/[id] /watch/[id] /extensions /repositories /settings /admin /login /register.
Repository manager: metadata-only parsing, SSRF guards (HTTPS, DNS private-IP block, redirect revalidation, 10s timeout, size caps), dedupe, change detection, failure preservation, sync history, enable/disable/remove.
Provider layer: MediaProvider interface + registry; native TS adapters (catalog, Internet Archive); Android plugins classified honestly (native-adapter-available / trailers-only / unsupported).
