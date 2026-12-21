import { NextRequest, NextResponse } from "next/server";
import { dailyMessage, dayKey, dueMessages, localNow, readUser, tgApi, tgKv, tgSend, tgToken, webhookSecret, weeklyMessage, writeUser } from "@/lib/telegram";

export const runtime = "edge";

function authorized(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  return Boolean(secret) && req.headers.get("authorization") === `Bearer ${secret}`;
}

/**
 * Called every hour by the GitHub Actions workflow "Telegram reminders".
 * ?setup=1 (re)registers the webhook and the bot's command menu instead.
 */
export async function POST(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!tgToken()) return NextResponse.json({ error: "TELEGRAM_BOT_TOKEN is not set" }, { status: 501 });
  const kv = tgKv();
  if (!kv?.list) return NextResponse.json({ error: "RATE_LIMIT_KV is not bound" }, { status: 501 });

  if (req.nextUrl.searchParams.get("setup") === "1") {
    const hook = await tgApi("setWebhook", {
      url: `${req.nextUrl.origin}/api/telegram/webhook`,
      secret_token: await webhookSecret(),
      allowed_updates: ["message"],
      drop_pending_updates: true,
    });
    const commands = await tgApi("setMyCommands", {
      commands: [
        { command: "status", description: "Your streak and words due" },
        { command: "stop", description: "Stop all messages" },
      ],
    });
    return NextResponse.json({ webhook: hook.ok, commands: commands.ok, detail: hook.description ?? null });
  }

  const now = Date.now();
  let checked = 0, daily = 0, weekly = 0, failed = 0;
  let cursor: string | undefined;
  do {
    const page = await kv.list({ prefix: "tg:user:", cursor, limit: 1000 });
    for (const { name } of page.keys) {
      const u = await readUser(name.slice("tg:user:".length));
      if (!u) continue;
      checked++;
      const due = dueMessages(u, now);
      if (!due.daily && !due.weekly) continue;
      const local = localNow(u.tzOffset, now);
      const today = dayKey(local);
      if (due.daily) {
        const r = await tgSend(u.chatId, dailyMessage(u, local));
        if (r.ok) { u.lastDaily = today; daily++; } else failed++;
      }
      if (due.weekly) {
        const r = await tgSend(u.chatId, weeklyMessage(u, local));
        if (r.ok) { u.lastWeekly = today; weekly++; } else failed++;
      }
      await writeUser(u);
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);

  return NextResponse.json({ checked, daily, weekly, failed });
}
