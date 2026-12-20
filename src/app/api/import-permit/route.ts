import { NextResponse } from "next/server";
import { DAY, LIMITS, rateLimit, requireUser, tooMany } from "@/lib/server-auth";

export const runtime = "edge";

const MAX_IMPORT = 30;

/** Bulk Import asks here first: signed in, at most 30 words per batch, 5 batches a day. */
export async function POST(req: Request) {
  const authResult = await requireUser(req);
  if ("error" in authResult) return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  const body = (await req.json().catch(() => ({}))) as { count?: unknown };
  const count = typeof body.count === "number" ? Math.floor(body.count) : 0;
  if (count < 1 || count > MAX_IMPORT) {
    return NextResponse.json({ error: `Import between 1 and ${MAX_IMPORT} words at a time.` }, { status: 400 });
  }
  const quota = await rateLimit(authResult.uid, "bulkImport", LIMITS.bulkImport, DAY);
  if (!quota.ok) return tooMany(quota.retryAfter, "bulk imports");
  return NextResponse.json({ ok: true, remaining: quota.remaining });
}
