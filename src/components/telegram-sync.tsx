"use client";

import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { syncTelegram, telegramLinkedHere } from "@/lib/telegram-client";

/** Keeps the Telegram bot's copy of your progress fresh: on open and a few seconds after each study action. */
export function TelegramSync() {
  const { user } = useAuth();
  const lang = useLang();
  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = () => { if (telegramLinkedHere(uid)) void syncTelegram(uid, lang).catch(() => undefined); };
    const later = () => { clearTimeout(timer); timer = setTimeout(run, 5000); };
    const initial = setTimeout(run, 3000);
    window.addEventListener("vt-study-change", later);
    return () => { clearTimeout(initial); clearTimeout(timer); window.removeEventListener("vt-study-change", later); };
  }, [user, lang]);
  return null;
}
