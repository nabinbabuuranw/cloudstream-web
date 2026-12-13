import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No R2 incremental cache / D1 tag cache: every page is force-dynamic and
// data comes from Neon, so the default (no-op) cache is correct and keeps
// the free-tier footprint at zero extra services.
export default defineCloudflareConfig();
