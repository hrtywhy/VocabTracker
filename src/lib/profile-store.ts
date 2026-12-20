"use client";

export type UserProfile = {
  displayName: string;
  username: string;
  accent: "indigo" | "emerald" | "rose" | "amber" | "sky";
  studyFocus: "ielts" | "general";
  avatarDataUrl: string; // small data URL, optional
  /** When this profile was last saved on any device; the newer copy wins when syncing. */
  updatedAt?: string;
};

/** Fired on window whenever the profile changes, on this device or from the cloud. */
export const PROFILE_EVENT = "vt:profile";

export const DEFAULT_PROFILE: UserProfile = {
  displayName: "",
  username: "",
  accent: "indigo",
  studyFocus: "ielts",
  avatarDataUrl: "",
};

const key = (uid: string) => `vt_profile_${uid}`;

type ChangeHandler = (uid: string) => void;
let changeHandler: ChangeHandler | null = null;
export function setProfileChangeHandler(handler: ChangeHandler | null) {
  changeHandler = handler;
}
function notify(uid: string) {
  if (changeHandler) changeHandler(uid);
}

export function getProfile(uid: string): UserProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = localStorage.getItem(key(uid));
    if (!raw) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<UserProfile>) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(uid: string, profile: UserProfile) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key(uid), JSON.stringify({ ...profile, updatedAt: new Date().toISOString() }));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(PROFILE_EVENT, { detail: uid }));
  notify(uid);
}
