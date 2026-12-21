import { NextRequest, NextResponse } from "next/server";
import { DAY, LIMITS, rateLimit, requireUser, tooMany, unauthorized } from "@/lib/server-auth";
import { readUser, writeUser, type TgUser } from "@/lib/telegram";

export const runtime = "edge";

const int = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};
const dateKey = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);

/** The app sends a small progress snapshot so the hourly job knows what to say. Only for linked accounts. */
export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth) return unauthorized(auth);
  const u = await readUser(auth.uid);
  if (!u) return NextResponse.json({ linked: false });
  const quota = await rateLimit(auth.uid, "telegramSync", LIMITS.telegramSync, DAY);
  if (!quota.ok) return tooMany(quota.retryAfter, "progress syncs");

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const w = (b.week ?? null) as Record<string, unknown> | null;
  const days = Array.isArray(b.reminderDays) ? b.reminderDays.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6) : u.reminderDays;
  const next: TgUser = {
    ...u,
    lang: b.lang === "id" ? "id" : b.lang === "en" ? "en" : u.lang,
    daily: typeof b.daily === "boolean" ? b.daily : u.daily,
    weekly: typeof b.weekly === "boolean" ? b.weekly : u.weekly,
    tzOffset: int(b.tzOffset, -840, 840, u.tzOffset),
    reminderHour: int(b.reminderHour, 0, 23, u.reminderHour),
    reminderDays: days.length ? days : u.reminderDays,
    streak: int(b.streak, 0, 10000, u.streak),
    lastStudyDay: b.lastStudyDay === null ? null : dateKey(b.lastStudyDay) ?? u.lastStudyDay,
    dueCount: int(b.dueCount, 0, 100000, u.dueCount),
    week: w && dateKey(w.id)
      ? {
          id: dateKey(w.id) as string,
          words: int(w.words, 0, 100000, 0),
          practice: int(w.practice, 0, 100000, 0),
          lessons: int(w.lessons, 0, 100000, 0),
          xp: int(w.xp, 0, 1000000, 0),
          activeDays: int(w.activeDays, 0, 7, 0),
        }
      : u.week,
    syncedAt: Date.now(),
  };
  await writeUser(next);
  return NextResponse.json({ linked: true, daily: next.daily, weekly: next.weekly });
}
