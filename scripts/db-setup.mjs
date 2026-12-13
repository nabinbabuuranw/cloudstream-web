// Build-time database setup for Cloudflare Workers Builds.
// Runs `prisma db push` + seed ONLY when DATABASE_URL is present in the
// build environment (set it as a Cloudflare *build* variable; the runtime
// secret is not visible to builds). Without it, the build still succeeds
// and tables can be created after deploy via POST /api/admin/setup.
import { execSync } from "node:child_process";

if (!process.env.DATABASE_URL) {
  console.log(
    "[db-setup] DATABASE_URL not set in build env — skipping db push/seed. " +
      "Create tables after deploy via POST /api/admin/setup (x-setup-secret header).",
  );
  process.exit(0);
}

const run = (cmd) => {
  console.log("[db-setup]", cmd);
  execSync(cmd, { stdio: "inherit", env: process.env });
};

run("npx prisma db push --skip-generate");
run("node prisma/seed.mjs");
console.log("[db-setup] tables + seed done");
