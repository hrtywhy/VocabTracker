import { NextRequest, NextResponse } from "next/server";
import { APP_URL, chatKey, codeKey, dailyMessage, liveStreak, localNow, readUser, tgKv, tgSend, userKey, webhookSecret, writeUser, type TgUser } from "@/lib/telegram";

export const runtime = "edge";

type Update = { message?: { chat?: { id?: number; type?: string }; text?: string; from?: { language_code?: string } } };

const HELP_EN = "Commands:\n/status – your streak and words due\n/stop – stop all messages\n\nManage reminders in the app: Account → Telegram.";
const HELP_ID = "Perintah:\n/status – streak dan kata yang menunggu\n/stop – hentikan semua pesan\n\nAtur pengingat di aplikasi: Akun → Telegram.";

/** Telegram calls this for every message sent to the bot. */
export async function POST(req: NextRequest) {
  const expected = await webhookSecret();
  if (!expected || req.headers.get("x-telegram-bot-api-secret-token") !== expected) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const kv = tgKv();
  const update = (await req.json().catch(() => ({}))) as Update;
  const msg = update.message;
  const chatId = msg?.chat?.id;
  const text = (msg?.text ?? "").trim();
  // Private chats only; always answer 200 so Telegram doesn't retry.
  if (!kv || !chatId || msg?.chat?.type !== "private") return NextResponse.json({ ok: true });
  const id = (msg.from?.language_code ?? "").startsWith("id");

  if (text.startsWith("/start")) {
    const code = text.split(/\s+/)[1] ?? "";
    const uid = /^[a-f0-9]{32}$/.test(code) ? await kv.get(codeKey(code)) : null;
    if (!uid) {
      await tgSend(chatId, id
        ? `Hai! 👋 Untuk menghubungkan akunmu, buka VocabTracker → Akun → Telegram, lalu ketuk <b>Hubungkan Telegram</b>.\n${APP_URL}/dashboard/settings/account#telegram`
        : `Hi! 👋 To link your account, open VocabTracker → Account → Telegram and tap <b>Connect Telegram</b>.\n${APP_URL}/dashboard/settings/account#telegram`);
      return NextResponse.json({ ok: true });
    }
    await kv.delete?.(codeKey(code));
    const old = await readUser(uid);
    if (old && old.chatId !== chatId) await kv.delete?.(chatKey(old.chatId));
    const user: TgUser = old
      ? { ...old, chatId, linkedAt: Date.now() }
      : {
          uid, chatId, linkedAt: Date.now(), lang: id ? "id" : "en", daily: true, weekly: true,
          tzOffset: -420, reminderHour: 19, reminderDays: [0, 1, 2, 3, 4, 5, 6],
          streak: 0, lastStudyDay: null, dueCount: 0, week: null, syncedAt: 0,
        };
    await writeUser(user);
    await kv.put(chatKey(chatId), uid);
    await tgSend(chatId, user.lang === "id"
      ? "✅ Terhubung! Kamu akan dapat:\n🔥 Pengingat streak di jam pengingatmu, hanya jika belum belajar hari itu\n📊 Laporan mingguan setiap Minggu jam 19.00\n\nKetik /stop kapan saja untuk berhenti."
      : "✅ Connected! You'll get:\n🔥 A streak reminder at your reminder time, only on days you haven't studied yet\n📊 A weekly report every Sunday at 7 pm\n\nSend /stop any time to stop.");
    return NextResponse.json({ ok: true });
  }

  const uid = await kv.get(chatKey(chatId));
  const user = uid ? await readUser(uid) : null;

  if (text.startsWith("/stop")) {
    if (uid) {
      await kv.delete?.(userKey(uid));
      await kv.delete?.(chatKey(chatId));
    }
    await tgSend(chatId, id ? "🛑 Berhenti. Kamu tidak akan menerima pesan lagi." : "🛑 Stopped. You won't get any more messages.");
    return NextResponse.json({ ok: true });
  }

  if (text.startsWith("/status") && user) {
    const local = localNow(user.tzOffset);
    const streak = liveStreak(user, local);
    const studied = user.lastStudyDay === local.toISOString().slice(0, 10);
    await tgSend(chatId, studied
      ? (user.lang === "id" ? `✅ Sudah belajar hari ini. Streak: <b>${streak} hari</b> 🔥` : `✅ You've studied today. Streak: <b>${streak} days</b> 🔥`)
      : dailyMessage(user, local));
    return NextResponse.json({ ok: true });
  }

  await tgSend(chatId, (user?.lang ?? (id ? "id" : "en")) === "id" ? HELP_ID : HELP_EN);
  return NextResponse.json({ ok: true });
}
