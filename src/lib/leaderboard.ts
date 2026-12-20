"use client";

import { collection, deleteDoc, doc, getDocs, limit, orderBy, query, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getActivity, getExtras, saveExtras } from "@/lib/study-store";
import { weekId, weekXp } from "@/lib/xp-store";

export type LeaderEntry = { uid: string; name: string; xp: number; updatedAt: string };

const entryRef = (week: string, uid: string) => doc(db, "leaderboard", week, "entries", uid);

/** "Wahyu Pratama" -> "Wahyu P." so the board never shows full names. */
export function publicName(full: string | undefined | null): string {
  const parts = (full ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Learner";
  const first = parts[0].slice(0, 20);
  return parts[1] ? `${first} ${parts[1][0].toUpperCase()}.` : first;
}

function profileName(uid: string): string {
  try {
    const raw = localStorage.getItem(`vt_profile_${uid}`);
    if (raw) return (JSON.parse(raw) as { displayName?: string }).displayName ?? "";
  } catch { /* ignore */ }
  return "";
}

export function isOptedIn(uid: string): boolean {
  return !!getExtras(uid).leaderboard?.on;
}

export async function setOptIn(uid: string, on: boolean, fallbackName?: string) {
  const e = getExtras(uid);
  e.leaderboard = { on, at: new Date().toISOString() };
  saveExtras(uid, e);
  if (on) await pushLeaderboard(uid, fallbackName);
  else await deleteDoc(entryRef(weekId(), uid)).catch(() => undefined);
}

/** Write this week's XP. Called after every sync push while opted in. */
export async function pushLeaderboard(uid: string, fallbackName?: string) {
  if (!isOptedIn(uid)) return;
  const xp = Math.min(20000, weekXp(getActivity(uid)));
  const entry: LeaderEntry = {
    uid,
    name: publicName(profileName(uid) || fallbackName),
    xp,
    updatedAt: new Date().toISOString(),
  };
  await setDoc(entryRef(weekId(), uid), entry);
}

export async function loadLeaderboard(week = weekId()): Promise<LeaderEntry[]> {
  const snap = await getDocs(query(collection(db, "leaderboard", week, "entries"), orderBy("xp", "desc"), limit(50)));
  return snap.docs.map((d) => d.data() as LeaderEntry);
}
