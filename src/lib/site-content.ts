"use client";

import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export type Announcement = { text_en: string; text_id: string; href?: string; active: boolean; updatedAt: string };

const ref = () => doc(db, "site", "announcement");

export async function loadAnnouncement(): Promise<Announcement | null> {
  try {
    const snap = await getDoc(ref());
    return snap.exists() ? (snap.data() as Announcement) : null;
  } catch {
    return null;
  }
}

/** Only works for accounts with the admin claim; Firestore rules refuse everyone else. */
export async function saveAnnouncement(a: Omit<Announcement, "updatedAt">) {
  await setDoc(ref(), { ...a, updatedAt: new Date().toISOString() });
}
