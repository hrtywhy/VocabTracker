"use client";

import { collection, getCountFromServer, query, Timestamp, where } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { getActivity, getExtras, getStreak, todayKey } from "@/lib/study-store";
import { getReminder } from "@/lib/study-reminder";
import { dayXp, weekStart, weekId } from "@/lib/xp-store";

const linkedKey = (uid: string) => `vt_tg_linked_${uid}`;
const lastKey = (uid: string) => `vt_tg_last_${uid}`;

export function telegramLinkedHere(uid: string): boolean {
  try { return localStorage.getItem(linkedKey(uid)) === "1"; } catch { return false; }
}
export function setTelegramLinkedHere(uid: string, linked: boolean) {
  try {
    if (linked) localStorage.setItem(linkedKey(uid), "1");
    else { localStorage.removeItem(linkedKey(uid)); localStorage.removeItem(lastKey(uid)); }
  } catch { /* private mode */ }
}

export async function telegramFetch(path: string, init: RequestInit = {}) {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("Please sign in again.");
  return fetch(path, { ...init, headers: { ...(init.headers || {}), "Content-Type": "application/json", Authorization: `Bearer ${token}` } });
}

async function dueCount(uid: string): Promise<number | undefined> {
  try {
    const q = query(collection(db, "vocabularies"), where("createdBy", "==", uid), where("nextReviewAt", "<=", Timestamp.now()));
    return (await getCountFromServer(q)).data().count;
  } catch {
    return undefined;
  }
}

/** Small progress snapshot for the Telegram bot: streak, last study day, words due and this week's totals. */
export async function buildSnapshot(uid: string, lang: "en" | "id") {
  const log = getActivity(uid);
  const frozen = getExtras(uid).frozen;
  const active = (k: string) => {
    const d = log[k];
    return (!!d && d.words + d.practice + d.lessons > 0) || frozen.includes(k);
  };
  const today = todayKey();
  const lastStudyDay = Object.keys(log).concat(frozen).filter((k) => k <= today && active(k)).sort().pop() ?? null;
  const start = weekStart();
  const week = { id: weekId(), words: 0, practice: 0, lessons: 0, xp: 0, activeDays: 0 };
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const k = todayKey(d);
    const a = log[k];
    if (!a) continue;
    week.words += a.words; week.practice += a.practice; week.lessons += a.lessons;
    week.xp += dayXp(log, k);
    if (a.words + a.practice + a.lessons > 0) week.activeDays++;
  }
  const r = getReminder(uid);
  return {
    lang,
    tzOffset: new Date().getTimezoneOffset(),
    reminderHour: Number((r.time || "19:00").split(":")[0]) || 19,
    reminderDays: r.days,
    streak: getStreak(log, frozen),
    lastStudyDay,
    dueCount: await dueCount(uid),
    week,
  };
}

/** Send the snapshot if this device linked Telegram and something changed since the last send. */
export async function syncTelegram(uid: string, lang: "en" | "id", extra: Record<string, unknown> = {}, force = false) {
  if (!telegramLinkedHere(uid) && !force) return null;
  const snap = { ...(await buildSnapshot(uid, lang)), ...extra };
  const sig = JSON.stringify(snap);
  try { if (!force && localStorage.getItem(lastKey(uid)) === sig) return null; } catch { /* ignore */ }
  const res = await telegramFetch("/api/telegram/sync", { method: "POST", body: sig });
  const data = (await res.json().catch(() => ({}))) as { linked?: boolean };
  if (res.ok && data.linked === false) setTelegramLinkedHere(uid, false);
  if (res.ok) try { localStorage.setItem(lastKey(uid), sig); } catch { /* ignore */ }
  return data;
}
