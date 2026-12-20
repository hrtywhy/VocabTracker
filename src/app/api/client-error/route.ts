import { NextResponse } from "next/server";

export const runtime = "edge";

// Browser errors are written to the server log, where they show up in
// Cloudflare Pages > Functions > Real-time logs. No personal data is stored.
const seen = new Map<string, number>();

export async function POST(req: Request) {
  const raw = await req.text().catch(() => "");
  if (!raw || raw.length > 8000) return new NextResponse(null, { status: 204 });
  let data: Record<string, unknown>;
  try { data = JSON.parse(raw); } catch { return new NextResponse(null, { status: 204 }); }
  const str = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : undefined);
  const entry = {
    message: str(data.message, 500),
    stack: str(data.stack, 3000),
    page: str(data.page, 300)?.replace(/[?#].*$/, ""),
    source: str(data.source, 40),
    release: str(data.release, 40),
    ua: req.headers.get("user-agent")?.slice(0, 200),
  };
  if (!entry.message) return new NextResponse(null, { status: 204 });
  // Drop repeats of the same error within a minute on this isolate.
  const key = `${entry.message}|${entry.page}`;
  const now = Date.now();
  if ((seen.get(key) ?? 0) > now - 60_000) return new NextResponse(null, { status: 204 });
  seen.set(key, now);
  if (seen.size > 500) seen.clear();
  console.error("[client-error]", JSON.stringify(entry));
  return new NextResponse(null, { status: 204 });
}
