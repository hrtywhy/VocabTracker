"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { DEFAULT_PROFILE, getProfile, PROFILE_EVENT, type UserProfile } from "@/lib/profile-store";

/**
 * The signed-in user's profile, kept current: it updates when the profile is
 * saved on this device, synced from another device, or changed in another tab.
 */
export function useProfile(): UserProfile & { name: string } {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    if (!user) return;
    const load = () => setProfile(getProfile(user.uid));
    load();
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key === `vt_profile_${user.uid}`) load();
    };
    window.addEventListener(PROFILE_EVENT, load);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(PROFILE_EVENT, load);
      window.removeEventListener("storage", onStorage);
    };
  }, [user]);

  // One name everywhere: the saved display name, then the sign-in name, then the email.
  const name = profile.displayName || user?.displayName || user?.email?.split("@")[0] || "";
  return { ...profile, name };
}
