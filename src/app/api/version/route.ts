import { NextResponse } from "next/server";

export const runtime = "edge";

// The commit this deploy was built from, so release checks can wait for the new version.
const COMMIT = process.env.NEXT_PUBLIC_COMMIT_SHA || "unknown";

export async function GET() {
  return NextResponse.json({ commit: COMMIT }, { headers: { "Cache-Control": "no-store" } });
}
