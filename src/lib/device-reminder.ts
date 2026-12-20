"use client";

import { getActivity, todayKey } from "@/lib/study-store";
import { getReminder } from "@/lib/study-reminder";

// The service worker can't read localStorage, so the reminder settings and
// "studied today?" flag are mirrored into a small Cache Storage entry it can read.
const STATE_CACHE = "vt-state";
const STATE_URL = "/__vt_state";

export async function writeReminderState(uid: string) {
  if (typeof caches === "undefined") return;
  const r = getReminder(uid);
  const day = getActivity(uid)[todayKey()];
  const state = {
    enabled: r.enabled && localStorage.getItem(`vt_device_reminder_${uid}`) === "on",
    time: r.time,
    days: r.days,
    studiedOn: day && day.words + day.practice + day.lessons > 0 ? todayKey() : null,
  };
  const cache = await caches.open(STATE_CACHE);
  await cache.put(STATE_URL, new Response(JSON.stringify(state), { headers: { "Content-Type": "application/json" } }));
}

export function deviceReminderSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator;
}

export function deviceReminderOn(uid: string): boolean {
  try { return localStorage.getItem(`vt_device_reminder_${uid}`) === "on" && Notification.permission === "granted"; } catch { return false; }
}

type PeriodicSyncManager = { register: (tag: string, opts: { minInterval: number }) => Promise<void>; unregister: (tag: string) => Promise<void> };

/**
 * Turn on notifications on this device. Returns "periodic" when the browser will
 * wake the app in the background (installed Chrome/Edge on Android or desktop),
 * "open-only" when reminders can only show while the app is open, or "denied".
 */
export async function enableDeviceReminder(uid: string): Promise<"periodic" | "open-only" | "denied"> {
  if (!deviceReminderSupported()) return "denied";
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return "denied";
  localStorage.setItem(`vt_device_reminder_${uid}`, "on");
  await writeReminderState(uid);
  const reg = await navigator.serviceWorker.ready;
  const periodic = (reg as unknown as { periodicSync?: PeriodicSyncManager }).periodicSync;
  if (periodic) {
    try {
      await periodic.register("vt-reminder", { minInterval: 6 * 60 * 60 * 1000 });
      return "periodic";
    } catch { /* not installed or not allowed */ }
  }
  return "open-only";
}

export async function disableDeviceReminder(uid: string) {
  localStorage.removeItem(`vt_device_reminder_${uid}`);
  await writeReminderState(uid);
  try {
    const reg = await navigator.serviceWorker.ready;
    await (reg as unknown as { periodicSync?: PeriodicSyncManager }).periodicSync?.unregister("vt-reminder");
  } catch { /* ignore */ }
}

/** While the app is open: if it's past reminder time and nothing was studied today, nudge once. */
export async function nudgeIfDue(uid: string) {
  if (!deviceReminderOn(uid)) return;
  const r = getReminder(uid);
  const now = new Date();
  const [h, m] = r.time.split(":").map(Number);
  const key = `vt_nudged_${todayKey()}`;
  const day = getActivity(uid)[todayKey()];
  const studied = !!day && day.words + day.practice + day.lessons > 0;
  if (studied || !r.days.includes(now.getDay()) || now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, "1");
  const reg = await navigator.serviceWorker.ready;
  await reg.showNotification("Time for today's 35 minutes", {
    body: "Your review and today's step are waiting.",
    icon: "/pwa/icon-192.png",
    tag: "vt-reminder",
    data: { url: "/dashboard" },
  });
}
