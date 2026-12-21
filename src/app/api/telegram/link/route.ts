import { NextRequest, NextResponse } from "next/server";
import { DAY, LIMITS, rateLimit, requireUser, tooMany, unauthorized } from "@/lib/server-auth";
import { botUsername, chatKey, codeKey, readUser, tgKv, tgToken, userKey } from "@/lib/telegram";

export const runtime = "edge";

/** Is Telegram set up on the server, and is this account linked? */
export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth) return unauthorized(auth);
  const configured = Boolean(tgToken() && tgKv());
  const u = configured ? await readUser(auth.uid) : null;
  return NextResponse.json({ configured, linked: Boolean(u), daily: u?.daily ?? true, weekly: u?.weekly ?? true });
}

/** Start linking: a one-time code inside a t.me deep link, valid for 15 minutes. */
export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth) return unauthorized(auth);
  const kv = tgKv();
  if (!tgToken() || !kv) return NextResponse.json({ error: "not_configured" }, { status: 501 });
  const quota = await rateLimit(auth.uid, "telegramLink", LIMITS.telegramLink, DAY);
  if (!quota.ok) return tooMany(quota.retryAfter, "Telegram link attempts");
  const bot = await botUsername();
  if (!bot) return NextResponse.json({ error: "bot_unreachable" }, { status: 502 });
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const code = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  await kv.put(codeKey(code), auth.uid, { expirationTtl: 900 });
  return NextResponse.json({ url: `https://t.me/${bot}?start=${code}`, bot });
}

/** Unlink: stop all messages and forget the chat. */
export async function DELETE(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth) return unauthorized(auth);
  const kv = tgKv();
  if (!kv) return NextResponse.json({ ok: true });
  const u = await readUser(auth.uid);
  await kv.delete?.(userKey(auth.uid));
  if (u) await kv.delete?.(chatKey(u.chatId));
  return NextResponse.json({ ok: true });
}
