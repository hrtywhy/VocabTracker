"use client";

// Syncs study data (plan, activity, scores, lessons, mistakes) to the signed-in
// user's own Firestore document. Falls back silently to local-only when the
// network or the security rules refuse the write.
//
// The document lives under users/{uid}/vocab so it uses the security rule that
// is already deployed for the owner's private user data. The matching game
// filters this reserved document id out.

import { doc, getDoc, onSnapshot, setDoc, type Unsubscribe } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { exportStudyData, mergeStudyData, setStudyChangeHandler } from "@/lib/study-store";
import { setProfileChangeHandler } from "@/lib/profile-store";
import { setReminderChangeHandler } from "@/lib/study-reminder";
import { pushLeaderboard } from "@/lib/leaderboard";
import { writeReminderState } from "@/lib/device-reminder";

export type SyncState = "idle" | "syncing" | "synced" | "error";

let state: SyncState = "idle";
const listeners = new Set<(state: SyncState) => void>();
let pushTimer: ReturnType<typeof setTimeout> | null = null;
let activeUid: string | null = null;
let handlerInstalled = false;
let unsubscribeLive: Unsubscribe | null = null;

/** Fired on window after cloud changes are merged, so open pages can refresh. */
export const STUDY_SYNC_EVENT = "vt:study-sync";

function setState(next: SyncState) {
  state = next;
  listeners.forEach((listener) => listener(next));
}

export function getSyncState() {
  return state;
}

export function subscribeSyncState(listener: (state: SyncState) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const STUDY_DOC_ID = "study_data";
const studyDoc = (uid: string) => doc(db, "users", uid, "vocab", STUDY_DOC_ID);

export async function pullStudyData(uid: string) {
  setState("syncing");
  try {
    const snapshot = await getDoc(studyDoc(uid));
    if (snapshot.exists()) {
      mergeStudyData(uid, snapshot.data() as Parameters<typeof mergeStudyData>[1]);
    }
    setState("synced");
  } catch {
    setState("error");
  }
}

async function pushNow(uid: string) {
  setState("syncing");
  try {
    // JSON round-trip drops undefined values, which Firestore rejects.
    const payload = JSON.parse(JSON.stringify(exportStudyData(uid)));
    await setDoc(studyDoc(uid), payload, { merge: true });
    setState("synced");
    // The weekly board is best effort; a refused write must not mark sync as failed.
    pushLeaderboard(uid).catch(() => undefined);
    writeReminderState(uid).catch(() => undefined);
  } catch {
    setState("error");
  }
}

export function scheduleStudyPush(uid: string, delay = 1500) {
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushTimer = null;
    void pushNow(uid);
  }, delay);
}

/** Listen for changes made on other devices and merge them as they arrive. */
function listenLive(uid: string) {
  unsubscribeLive?.();
  unsubscribeLive = onSnapshot(
    studyDoc(uid),
    (snapshot) => {
      // Our own writes echo back first with pending writes; skip those.
      if (!snapshot.exists() || snapshot.metadata.hasPendingWrites) return;
      mergeStudyData(uid, snapshot.data() as Parameters<typeof mergeStudyData>[1]);
      window.dispatchEvent(new CustomEvent(STUDY_SYNC_EVENT, { detail: uid }));
    },
    () => setState("error"),
  );
}

export function stopStudySync() {
  unsubscribeLive?.();
  unsubscribeLive = null;
  activeUid = null;
}

/** Call once per signed-in user. Pulls the cloud copy, keeps listening, and pushes every local change. */
export async function startStudySync(uid: string) {
  activeUid = uid;
  await pullStudyData(uid);
  listenLive(uid);
  if (!handlerInstalled) {
    handlerInstalled = true;
    setStudyChangeHandler((changedUid) => {
      if (activeUid === changedUid) scheduleStudyPush(changedUid);
    });
    setProfileChangeHandler((changedUid) => {
      if (activeUid === changedUid) scheduleStudyPush(changedUid);
    });
    setReminderChangeHandler((changedUid) => {
      if (activeUid === changedUid) scheduleStudyPush(changedUid);
    });
  }
  scheduleStudyPush(uid, 4000);
}
