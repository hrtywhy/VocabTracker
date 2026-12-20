"use client";

import { getActivity, getExtras, getStreak, saveExtras, todayKey, type ActivityLog } from "@/lib/study-store";

/** XP is worked out from the activity log, so it syncs and can't drift from what you did. */
export const XP_RULES = { word: 3, practice: 10, lesson: 10 } as const;

export function dayXp(log: ActivityLog, key: string): number {
  const d = log[key];
  if (!d) return 0;
  return d.words * XP_RULES.word + d.practice * XP_RULES.practice + d.lessons * XP_RULES.lesson;
}

/** Monday of the week containing `d`, as a date key. */
export function weekStart(d: Date = new Date()): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  const shift = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - shift);
  return x;
}

export function weekId(d: Date = new Date()): string {
  return todayKey(weekStart(d));
}

export function weekXp(log: ActivityLog, d: Date = new Date()): number {
  const start = weekStart(d);
  let sum = 0;
  for (let i = 0; i < 7; i++) {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    sum += dayXp(log, todayKey(day));
  }
  return sum;
}

export function totalXp(log: ActivityLog): number {
  return Object.keys(log).reduce((n, k) => n + dayXp(log, k), 0);
}

export const MAX_FREEZES = 2;

export function freezesAvailable(uid: string): number {
  const e = getExtras(uid);
  return Math.max(0, Math.min(MAX_FREEZES, e.freezeEarned - e.frozen.length));
}

const active = (log: ActivityLog, key: string) => {
  const d = log[key];
  return !!d && d.words + d.practice + d.lessons > 0;
};

/**
 * Run once when the dashboard opens.
 * - If yesterday was missed but the day before was active, spend a freeze to cover it.
 * - Every 7 days of streak earns a freeze, up to two in stock.
 * Returns what happened so the page can say so.
 */
export function maintainStreak(uid: string): { used: boolean; earned: boolean } {
  const log = getActivity(uid);
  const e = getExtras(uid);
  let used = false;
  let earned = false;

  const y = new Date();
  y.setDate(y.getDate() - 1);
  const yKey = todayKey(y);
  const before = new Date(y);
  before.setDate(y.getDate() - 1);
  const bKey = todayKey(before);
  const yCovered = active(log, yKey) || e.frozen.includes(yKey);
  const bCovered = active(log, bKey) || e.frozen.includes(bKey);
  if (!yCovered && bCovered && e.freezeEarned - e.frozen.length > 0) {
    e.frozen = [...e.frozen, yKey];
    used = true;
  }

  const tKey = todayKey();
  const streak = getStreak(log, e.frozen);
  if (active(log, tKey) && streak > 0 && streak % 7 === 0 && !e.grantedOn.includes(tKey)) {
    e.grantedOn = [...e.grantedOn, tKey];
    if (e.freezeEarned - e.frozen.length < MAX_FREEZES) {
      e.freezeEarned += 1;
      earned = true;
    }
  }

  if (used || earned || e.grantedOn.length !== getExtras(uid).grantedOn.length) saveExtras(uid, e);
  return { used, earned };
}

export function streakWithFreezes(uid: string): number {
  return getStreak(getActivity(uid), getExtras(uid).frozen);
}
