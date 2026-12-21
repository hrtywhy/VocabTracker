import { NextRequest, NextResponse } from "next/server";
import { DAY, LIMITS, rateLimit, requireUser, tooMany, unauthorized } from "@/lib/server-auth";
import { dailyMessage, localNow, readUser, tgSend, weeklyMessage } from "@/lib/telegram";

export const runtime = "edge";

/** Send the daily reminder and weekly report now, so the learner can see what they look like. */
export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth) return unauthorized(auth);
  const u = await readUser(auth.uid);
  if (!u) return NextResponse.json({ error: "not_linked" }, { status: 404 });
  const quota = await rateLimit(auth.uid, "telegramTest", LIMITS.telegramTest, DAY);
  if (!quota.ok) return tooMany(quota.retryAfter, "test messages");
  const local = localNow(u.tzOffset);
  const a = await tgSend(u.chatId, dailyMessage(u, local));
  const b = await tgSend(u.chatId, weeklyMessage(u, local));
  if (!a.ok || !b.ok) return NextResponse.json({ error: "send_failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
