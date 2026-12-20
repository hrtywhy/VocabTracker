"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Play, RotateCcw, Snail } from "lucide-react";
import { LearnNav, LevelPill } from "@/components/learn/learn-nav";
import { diffWords, transcriptions, type DiffPart } from "@/content/learn-hub";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { getDone, logActivity, markDone, saveScore } from "@/lib/study-store";
import { cn } from "@/lib/utils";

function speak(text: string, rate: number, onEnd: () => void) {
  if (typeof window === "undefined" || !window.speechSynthesis) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB";
  u.rate = rate;
  u.onend = onEnd;
  u.onerror = onEnd;
  window.speechSynthesis.speak(u);
  return true;
}

function Runner({ itemId }: { itemId: string }) {
  const index = transcriptions.findIndex((t) => t.id === itemId);
  const item = transcriptions[index];
  const next = transcriptions[index + 1];
  const { user } = useAuth();
  const id = useLang() === "id";
  const [typed, setTyped] = useState("");
  const [plays, setPlays] = useState(0);
  const [playing, setPlaying] = useState<"normal" | "slow" | null>(null);
  const [result, setResult] = useState<{ parts: DiffPart[]; correct: number; total: number } | null>(null);
  const [noVoice, setNoVoice] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => () => { if (typeof window !== "undefined") window.speechSynthesis?.cancel(); }, []);

  const play = (mode: "normal" | "slow") => {
    const ok = speak(item.sentence, mode === "slow" ? 0.7 : 0.95, () => setPlaying(null));
    if (!ok) { setNoVoice(true); return; }
    setPlaying(mode);
    setPlays((p) => p + 1);
    inputRef.current?.focus();
  };

  const check = () => {
    const r = diffWords(item.sentence, typed);
    setResult(r);
    if (user) {
      saveScore(user.uid, {
        at: new Date().toISOString(),
        kind: "listening",
        label: `Transcription: ${item.title}`,
        score: r.correct,
        total: r.total,
      });
      if (r.correct === r.total) markDone(user.uid, `trans:${item.id}`);
      logActivity(user.uid, { practice: 1 });
    }
  };

  const perfect = result && result.correct === result.total && !result.parts.some((p) => p.status === "extra");

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <Link href="/dashboard/learn/transcription" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        {id ? "Semua kalimat" : "All sentences"}
      </Link>
      <header>
        <LevelPill level={item.level} cefr={item.cefr} />
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{item.title}</h1>
        <p className="mt-1 text-muted-foreground">
          {id ? "Dengarkan kalimatnya, ketik persis yang kamu dengar, lalu cek." : "Listen to the sentence, type exactly what you hear, then check."}
        </p>
      </header>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => play("normal")} className="inline-flex h-11 items-center gap-2 rounded-xl bg-foreground px-5 font-semibold text-background">
          <Play className="size-4" aria-hidden /> {playing === "normal" ? (id ? "Memutar…" : "Playing…") : id ? "Putar" : "Play"}
        </button>
        <button type="button" onClick={() => play("slow")} className="inline-flex h-11 items-center gap-2 rounded-xl border px-4 font-medium hover:bg-muted">
          <Snail className="size-4" aria-hidden /> {id ? "Pelan" : "Slower"}
        </button>
        <span className="self-center text-sm text-muted-foreground">{plays} {id ? "kali diputar" : plays === 1 ? "play" : "plays"}</span>
      </div>
      {noVoice && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {id ? "Browser ini tidak bisa memutar suara. Coba Chrome atau Safari terbaru." : "This browser can't play the voice. Try a recent Chrome or Safari."}
        </p>
      )}

      <label className="grid gap-2">
        <span className="text-sm font-medium">{id ? "Yang kamu dengar" : "What you heard"}</span>
        <textarea
          ref={inputRef}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          disabled={!!result}
          rows={3}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          className="rounded-xl border bg-background p-3 text-[1.05rem] leading-relaxed focus:outline-none focus:ring-2 focus:ring-foreground/30"
          placeholder={id ? "Ketik di sini…" : "Type here…"}
        />
      </label>

      {!result ? (
        <button
          type="button"
          onClick={check}
          disabled={!typed.trim()}
          className="inline-flex h-11 w-fit items-center rounded-xl bg-foreground px-5 font-semibold text-background disabled:opacity-40"
        >
          {id ? "Cek" : "Check"}
        </button>
      ) : (
        <section className="space-y-5" aria-live="polite">
          <div className="rounded-2xl border bg-card p-5">
            <p className="text-sm font-medium">
              {perfect
                ? id ? "Sempurna, semua kata benar." : "Perfect, every word is right."
                : id ? `${result.correct} dari ${result.total} kata benar.` : `${result.correct} of ${result.total} words right.`}
            </p>
            <p className="mt-3 text-[1.05rem] leading-8">
              {result.parts.map((p, i) => (
                <span key={i}>
                  <span
                    className={cn(
                      "rounded px-0.5",
                      p.status === "missing" && "bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-100",
                      p.status === "extra" && "text-muted-foreground line-through",
                    )}
                    title={p.status === "missing" ? (id ? "terlewat atau salah" : "missed or misheard") : p.status === "extra" ? (id ? "tidak ada di audio" : "not in the audio") : undefined}
                  >
                    {p.word}
                  </span>{" "}
                </span>
              ))}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              {id ? "Kalimat asli:" : "The sentence:"} <span className="text-foreground">{item.sentence}</span>
            </p>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span><span className="rounded bg-red-100 px-1 text-red-900 dark:bg-red-900/40 dark:text-red-100">{id ? "merah" : "red"}</span> {id ? "= terlewat atau salah dengar" : "= missed or misheard"}</span>
              <span><span className="line-through">{id ? "coret" : "struck"}</span> {id ? "= tidak ada di audio" : "= not in the audio"}</span>
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-lg font-semibold">{id ? "Kosakata di kalimat ini" : "Words in this sentence"}</h2>
            <dl className="divide-y rounded-2xl border">
              {item.words.map((w) => (
                <div key={w.word} className="grid gap-1 p-4 sm:grid-cols-[10rem_1fr]">
                  <dt className="font-semibold">{w.word}</dt>
                  <dd className="text-sm">
                    {w.meaning}
                    <span className="block text-muted-foreground">{w.id}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => { setResult(null); setTyped(""); }} className="inline-flex h-11 items-center gap-2 rounded-xl border px-4 font-medium hover:bg-muted">
              <RotateCcw className="size-4" aria-hidden /> {id ? "Coba lagi" : "Try again"}
            </button>
            {next && (
              <Link href={`/dashboard/learn/transcription?id=${next.id}`} className="inline-flex h-11 items-center rounded-xl bg-foreground px-5 font-semibold text-background">
                {id ? "Kalimat berikutnya" : "Next sentence"}
              </Link>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

function TranscriptionInner() {
  const params = useSearchParams();
  const { user } = useAuth();
  const id = useLang() === "id";
  const [done, setDone] = useState<string[]>([]);
  const activeId = params.get("id");
  const active = transcriptions.find((t) => t.id === activeId);

  useEffect(() => {
    if (user) setDone(getDone(user.uid));
  }, [user, activeId]);

  if (active) return <Runner key={active.id} itemId={active.id} />;

  const levels = Array.from(new Set(transcriptions.map((t) => t.level)));
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <LearnNav />
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Transcription Challenge</h1>
        <p className="mt-1 max-w-2xl text-muted-foreground">
          {id
            ? "Dengarkan satu kalimat, ketik persis, lalu pelajari kosakata IELTS di dalamnya. Melatih telinga untuk detail kecil seperti -s dan kata sambung."
            : "Listen to one sentence, type it exactly, then learn the IELTS words in it. It trains your ear for small details like a final -s and linking words."}
        </p>
      </header>
      {levels.map((lv) => (
        <section key={lv} aria-labelledby={`lv-${lv}`}>
          <h2 id={`lv-${lv}`} className="mb-3 text-lg font-semibold">Level {lv}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {transcriptions.filter((t) => t.level === lv).map((t) => {
              const isDone = done.includes(`trans:${t.id}`);
              return (
                <li key={t.id}>
                  <Link href={`/dashboard/learn/transcription?id=${t.id}`} className="flex h-full flex-col gap-2 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground/40">
                    <div className="flex items-center justify-between gap-2">
                      <LevelPill level={t.level} cefr={t.cefr} />
                      {isDone && <Check className="size-4 text-emerald-600" aria-label={id ? "Selesai" : "Done"} />}
                    </div>
                    <p className="font-semibold">{t.title}</p>
                    <p className="text-sm text-muted-foreground">{t.sentence.split(" ").length} {id ? "kata" : "words"}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default function TranscriptionPage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-2xl bg-muted/50" />}>
      <TranscriptionInner />
    </Suspense>
  );
}
