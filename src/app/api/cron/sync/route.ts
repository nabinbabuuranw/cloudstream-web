import { NextResponse } from "next/server";
import { syncDueRepositories } from "@/lib/repository";

export const dynamic = "force-dynamic";

// For hosts without a long-lived process (Cloudflare Workers): trigger the
// same due-repository sync the in-process scheduler runs on Render/Node.
// Call from an external cron (e.g. cron-job.org, GitHub Actions) or a tiny
// scheduled Worker every 30 minutes:
//   curl -X POST -H "x-cron-secret: $CRON_SECRET" https://<host>/api/cron/sync
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET not configured" }, { status: 503 });
  }
  if (req.headers.get("x-cron-secret") !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await syncDueRepositories();
  return NextResponse.json({ ok: true });
}
