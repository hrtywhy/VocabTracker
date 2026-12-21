// Server-only helpers for the Telegram study bot (daily streak reminder + weekly report).
//
// Learner data lives in the browser and Firestore, which edge workers can't read with
// the web SDK. So the app sends a small progress snapshot (streak, due words, this
// week's totals) to Cloudflare KV whenever it is open, and the hourly job reads that.
//
// Server settings (Cloudflare Pages → Settings → Variables and secrets):
//   TELEGRAM_BOT_TOKEN  from @BotFather
//   CRON_SECRET         any long random string; the same value goes in GitHub → Secrets
import { getKv, type KV } from "@/lib/server-auth";

export type Lang = "en" | "id";

export type WeekStats = { id: string; words: number; practice: number; lessons: number; xp: number; activeDays: number };

export type TgUser = {
  uid: string;
  chatId: number;
  linkedAt: number;
  lang: Lang;
  daily: boolean;
  weekly: boolean;
  /** Minutes from Date.getTimezoneOffset() (UTC minus local), e.g. -420 for Jakarta. */
  tzOffset: number;
  reminderHour: number;
  reminderDays: number[];
  streak: number;
  lastStudyDay: string | null;
  dueCount: number;
  week: WeekStats | null;
  syncedAt: number;
  lastDaily?: string;
  lastWeekly?: string;
};

export const APP_URL = "https://vocabtracker.pages.dev";
export const userKey = (uid: string) => `tg:user:${uid}`;
export const chatKey = (chatId: number) => `tg:chat:${chatId}`;
export const codeKey = (code: string) => `tg:code:${code}`;

export function tgToken(): string | null {
  return process.env.TELEGRAM_BOT_TOKEN || null;
}

export function tgKv(): KV | null {
  return getKv();
}

export async function tgApi<T = unknown>(method: string, body: Record<string, unknown>): Promise<{ ok: boolean; result?: T; description?: string }> {
  const token = tgToken();
  if (!token) return { ok: false, description: "TELEGRAM_BOT_TOKEN is not set" };
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return (await res.json().catch(() => ({ ok: false, description: `HTTP ${res.status}` }))) as { ok: boolean; result?: T; description?: string };
}

export function tgSend(chatId: number, text: string) {
  return tgApi("sendMessage", { chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true });
}

/** The bot's @username, looked up once and kept in KV for a day. */
export async function botUsername(): Promise<string | null> {
  const kv = tgKv();
  const cached = await kv?.get("tg:bot:username").catch(() => null);
  if (cached) return cached;
  const me = await tgApi<{ username?: string }>("getMe", {});
  const name = me.ok ? me.result?.username ?? null : null;
  if (name && kv) await kv.put("tg:bot:username", name, { expirationTtl: 86400 }).catch(() => undefined);
  return name;
}

/** Secret Telegram sends back on every webhook call, derived from CRON_SECRET so there is one less setting. */
export async function webhookSecret(): Promise<string | null> {
  const base = process.env.CRON_SECRET;
  if (!base) return null;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`telegram-webhook:${base}`));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 48);
}

export async function readUser(uid: string): Promise<TgUser | null> {
  const raw = await tgKv()?.get(userKey(uid)).catch(() => null);
  if (!raw) return null;
  try { return JSON.parse(raw) as TgUser; } catch { return null; }
}

export async function writeUser(u: TgUser) {
  await tgKv()?.put(userKey(u.uid), JSON.stringify(u));
}

// ---- Local time for a learner, from their saved timezone offset ----

/** The learner's local wall-clock time, as a Date whose UTC fields hold local values. */
export function localNow(tzOffset: number, now: number = Date.now()): Date {
  return new Date(now - tzOffset * 60_000);
}

export function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Monday of the local week, matching weekId() in xp-store. */
export function localWeekId(local: Date): string {
  const monday = new Date(local);
  monday.setUTCDate(local.getUTCDate() - ((local.getUTCDay() + 6) % 7));
  return dayKey(monday);
}

function yesterdayKey(local: Date): string {
  const y = new Date(local);
  y.setUTCDate(local.getUTCDate() - 1);
  return dayKey(y);
}

/** Streak as of now: still alive if the last study day was today or yesterday. */
export function liveStreak(u: TgUser, local: Date): number {
  if (!u.lastStudyDay) return 0;
  return u.lastStudyDay === dayKey(local) || u.lastStudyDay === yesterdayKey(local) ? u.streak : 0;
}

// ---- Messages ----

const link = (path: string, label: string) => `<a href="${APP_URL}${path}">${label}</a>`;

export function dailyMessage(u: TgUser, local: Date): string {
  const id = u.lang === "id";
  const streak = liveStreak(u, local);
  const due = u.dueCount;
  const lines: string[] = [];
  if (streak > 0) {
    lines.push(id
      ? `🔥 Streak <b>${streak} hari</b> kamu menunggu! Kamu belum belajar hari ini.`
      : `🔥 Your <b>${streak}-day streak</b> is waiting! You haven't studied today.`);
  } else {
    lines.push(id ? "🌱 Mulai streak baru hari ini, cukup 5 menit." : "🌱 Start a new streak today. Five minutes is enough.");
  }
  if (due > 0) lines.push(id ? `📚 ${due} kata siap diulang.` : `📚 ${due} word${due === 1 ? " is" : "s are"} due for review.`);
  lines.push("", `👉 ${link(due > 0 ? "/dashboard/review" : "/dashboard", id ? "Buka VocabTracker" : "Open VocabTracker")}`);
  return lines.join("\n");
}

export function weeklyMessage(u: TgUser, local: Date): string {
  const id = u.lang === "id";
  const thisWeek = localWeekId(local);
  const w: WeekStats = u.week && u.week.id === thisWeek ? u.week : { id: thisWeek, words: 0, practice: 0, lessons: 0, xp: 0, activeDays: 0 };
  const streak = liveStreak(u, local);
  const lines = id
    ? [
        "📊 <b>Laporan mingguan VocabTracker</b>",
        "",
        `📅 Hari aktif: <b>${w.activeDays}/7</b>`,
        `🔤 Kata diulang: <b>${w.words}</b>`,
        `🎯 Latihan: <b>${w.practice}</b>`,
        `📖 Pelajaran: <b>${w.lessons}</b>`,
        `⭐ XP minggu ini: <b>${w.xp}</b>`,
        `🔥 Streak: <b>${streak} hari</b>`,
        u.dueCount > 0 ? `📚 Menunggu diulang: <b>${u.dueCount}</b> kata` : "✅ Tidak ada kata yang menunggu.",
      ]
    : [
        "📊 <b>Your VocabTracker week</b>",
        "",
        `📅 Active days: <b>${w.activeDays}/7</b>`,
        `🔤 Words reviewed: <b>${w.words}</b>`,
        `🎯 Practice sessions: <b>${w.practice}</b>`,
        `📖 Lessons: <b>${w.lessons}</b>`,
        `⭐ XP this week: <b>${w.xp}</b>`,
        `🔥 Streak: <b>${streak} day${streak === 1 ? "" : "s"}</b>`,
        u.dueCount > 0 ? `📚 Waiting for review: <b>${u.dueCount}</b> words` : "✅ Nothing waiting for review.",
      ];
  const cheer = w.activeDays >= 5
    ? (id ? "Minggu yang hebat, pertahankan! 💪" : "Great week, keep it up! 💪")
    : w.activeDays >= 1
      ? (id ? "Bagus! Coba tambah satu hari lagi minggu depan." : "Nice work. Try for one more day next week.")
      : (id ? "Minggu baru, awal baru. Sampai besok! 👋" : "New week, fresh start. See you tomorrow! 👋");
  lines.push("", cheer, `👉 ${link("/dashboard/progress", id ? "Lihat progres" : "See your progress")}`);
  return lines.join("\n");
}

/** Hour (local) when the weekly report goes out on Sunday. */
export const WEEKLY_HOUR = 19;

/** What the hourly job should send to this learner right now, if anything. */
export function dueMessages(u: TgUser, now: number = Date.now()): { daily: boolean; weekly: boolean } {
  const local = localNow(u.tzOffset, now);
  const today = dayKey(local);
  const hour = local.getUTCHours();
  const weekday = local.getUTCDay();
  const daily = u.daily
    && hour === u.reminderHour
    && u.reminderDays.includes(weekday)
    && u.lastStudyDay !== today
    && u.lastDaily !== today;
  const weekly = u.weekly && weekday === 0 && hour === WEEKLY_HOUR && u.lastWeekly !== today;
  return { daily, weekly };
}
