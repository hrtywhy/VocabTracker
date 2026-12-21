"use client";

// One place for reading words aloud, using the browser's built-in voices (free, works offline).
// The accent is a per-device choice saved in localStorage.

export type Accent = "en-GB" | "en-US";
const ACCENT_KEY = "vt_accent";

export function getAccent(): Accent {
  try {
    return localStorage.getItem(ACCENT_KEY) === "en-US" ? "en-US" : "en-GB";
  } catch {
    return "en-GB";
  }
}

export function setAccent(accent: Accent) {
  try { localStorage.setItem(ACCENT_KEY, accent); } catch { /* private mode */ }
}

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Best voice for the accent: prefer natural/online voices, then any voice in that accent, then any English voice. */
function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const norm = (v: SpeechSynthesisVoice) => v.lang.replace("_", "-");
  const same = voices.filter((v) => norm(v) === lang);
  const good = /natural|neural|google|enhanced|premium|siri|samantha|daniel|serena|aria|jenny|libby|sonia/i;
  return same.find((v) => good.test(v.name)) ?? same[0] ?? voices.find((v) => norm(v).startsWith("en"));
}

/** Say a word or sentence. Cancels anything still playing so taps don't queue up. */
export function speak(text: string | null | undefined, opts: { rate?: number; lang?: string } = {}) {
  if (!text || !speechSupported()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const lang = opts.lang ?? getAccent();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = opts.rate ?? 0.9;
  const voice = pickVoice(lang);
  if (voice) u.voice = voice;
  synth.speak(u);
}
