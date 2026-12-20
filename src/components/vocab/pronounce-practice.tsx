"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Play, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Lang = "en" | "id";

type RecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function getRecognition(): RecognitionLike | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => RecognitionLike; webkitSpeechRecognition?: new () => RecognitionLike };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

export function speakWord(text: string, rate = 0.9) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB";
  u.rate = rate;
  window.speechSynthesis.speak(u);
}

const clean = (s: string) => s.toLowerCase().replace(/[^a-z' -]/g, "").trim();

/**
 * Listen, record yourself (5 seconds, 2 tries), play both back.
 * Where the browser supports speech recognition it also shows what it heard.
 * Audio never leaves the device.
 */
export function PronouncePractice({ word, lang = "en", className }: { word: string; lang?: Lang; className?: string }) {
  const [recording, setRecording] = useState(false);
  const [tries, setTries] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [heard, setHeard] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recogRef = useRef<RecognitionLike | null>(null);

  useEffect(() => {
    setTries(0);
    setHeard(null);
    setError(null);
    setAudioUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
  }, [word]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    recRef.current?.stream.getTracks().forEach((tr) => tr.stop());
  }, []);

  const stop = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (recRef.current && recRef.current.state !== "inactive") recRef.current.stop();
    recogRef.current?.stop();
  };

  const start = async () => {
    setError(null);
    setHeard(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError(lang === "id" ? "Browser ini tidak bisa merekam suara." : "This browser can't record audio.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
        setAudioUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(blob);
        });
        setRecording(false);
        setTries((n) => n + 1);
      };
      recRef.current = rec;
      rec.start();
      setRecording(true);

      const recog = getRecognition();
      if (recog) {
        recog.lang = "en-US";
        recog.interimResults = false;
        recog.maxAlternatives = 3;
        recog.onresult = (e) => {
          const alts = Array.from(e.results[0] ?? []).map((a) => a.transcript);
          const match = alts.find((a) => clean(a) === clean(word));
          setHeard(match ?? alts[0] ?? "");
        };
        recog.onerror = () => undefined;
        recog.onend = () => undefined;
        recogRef.current = recog;
        try { recog.start(); } catch { /* already running */ }
      }
      timerRef.current = setTimeout(stop, 5000);
    } catch {
      setError(lang === "id" ? "Izinkan akses mikrofon untuk berlatih." : "Allow microphone access to practise.");
    }
  };

  const matched = heard !== null && heard !== "" && clean(heard) === clean(word);
  const outOfTries = tries >= 2 && !recording;

  return (
    <div className={cn("rounded-2xl border bg-muted/30 p-4", className)}>
      <p className="text-sm font-medium">{lang === "id" ? "Latihan pengucapan" : "Say it"}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => speakWord(word)}>
          <Volume2 className="mr-1.5 h-4 w-4" /> {lang === "id" ? "Dengar" : "Listen"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => speakWord(word, 0.6)}>
          {lang === "id" ? "Pelan" : "Slow"}
        </Button>
        {recording ? (
          <Button type="button" size="sm" variant="destructive" onClick={stop}>
            <Square className="mr-1.5 h-4 w-4" /> {lang === "id" ? "Berhenti" : "Stop"}
          </Button>
        ) : (
          <Button type="button" size="sm" onClick={start} disabled={outOfTries}>
            <Mic className="mr-1.5 h-4 w-4" />
            {tries === 0 ? (lang === "id" ? "Rekam (5 dtk)" : "Record (5 s)") : (lang === "id" ? "Coba lagi" : "Try again")}
          </Button>
        )}
        {audioUrl && !recording && (
          <Button type="button" size="sm" variant="ghost" onClick={() => new Audio(audioUrl).play()}>
            <Play className="mr-1.5 h-4 w-4" /> {lang === "id" ? "Suara saya" : "My recording"}
          </Button>
        )}
      </div>
      <div aria-live="polite" className="mt-2 text-xs text-muted-foreground">
        {recording && (lang === "id" ? "Merekam… ucapkan kata ini sekali." : "Recording… say the word once.")}
        {error}
        {heard !== null && !recording && (
          heard === "" ? (lang === "id" ? "Tidak terdengar jelas. Coba lebih dekat ke mikrofon." : "Nothing clear came through. Move closer to the mic.")
          : matched ? <span className="text-emerald-600 dark:text-emerald-400">{lang === "id" ? `Terdengar: “${heard}”. Pas!` : `Heard “${heard}”. That matches.`}</span>
          : <span className="text-amber-700 dark:text-amber-400">{lang === "id" ? `Terdengar: “${heard}”. Dengarkan lagi, lalu ulangi.` : `Heard “${heard}”. Listen again and repeat.`}</span>
        )}
        {outOfTries && !heard && (lang === "id" ? "Dua percobaan selesai. Bandingkan rekaman Anda dengan audio aslinya." : "Two tries done. Compare your recording with the original.")}
      </div>
    </div>
  );
}
