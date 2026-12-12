"use client";

import { useEffect, useState } from "react";
import { getLang, LANG_KEY, type Lang } from "@/lib/i18n";

export function useLang(): Lang {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    const sync = () => setLang(getLang());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("vocabtracker:lang", sync as EventListener);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("vocabtracker:lang", sync as EventListener);
    };
  }, []);

  return lang;
}

export function setLang(lang: Lang) {
  localStorage.setItem(LANG_KEY, lang);
  window.dispatchEvent(new Event("vocabtracker:lang"));
}
