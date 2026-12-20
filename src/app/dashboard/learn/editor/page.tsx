"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, RotateCcw } from "lucide-react";
import { LearnNav, LevelPill } from "@/components/learn/learn-nav";
import { editorChallenges, tokenizeChallenge, type EditorToken } from "@/content/learn-hub";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { getDone, logActivity, markDone, saveScore } from "@/lib/study-store";
import { cn } from "@/lib/utils";

function ChallengeRunner({ challengeId }: { challengeId: string }) {
  const challenge = editorChallenges.find((c) => c.id === challengeId)!;
  const tokens = useMemo(() => tokenizeChallenge(challenge.text), [challenge.text]);
  const errors = tokens.filter((t): t is Extract<EditorToken, { kind: "error" }> => t.kind === "error");
  const { user } = useAuth();
  const id = useLang() === "id";
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [checked, setChecked] = useState(false);

  const toggle = (index: number) => {
    if (checked) return;
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const found = errors.filter((e) => picked.has(e.index)).length;
  const falseAlarms = Array.from(picked).filter((i) => !errors.some((e) => e.index === i)).length;
  const score = Math.max(0, found - falseAlarms);

  const check = () => {
    setChecked(true);
    if (user) {
      saveScore(user.uid, {
        at: new Date().toISOString(),
        kind: "grammar",
        label: `Editor's Challenge: ${challenge.title}`,
        score,
        total: errors.length,
      });
      markDone(user.uid, `editor:${challenge.id}`);
      logActivity(user.uid, { practice: 1 });
    }
  };

  const reset = () => {
    setPicked(new Set());
    setChecked(false);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <Link href="/dashboard/learn/editor" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        {id ? "Semua tantangan" : "All challenges"}
      </Link>
      <header>
        <div className="flex flex-wrap items-center gap-2">
          <LevelPill level={challenge.level} />
          <span className="text-sm text-muted-foreground">{challenge.focus}</span>
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{challenge.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{challenge.task}</p>
      </header>

      <p className="rounded-xl bg-muted/60 px-4 py-3 text-sm">
        {checked
          ? id
            ? `Kamu menemukan ${found} dari ${errors.length} kesalahan${falseAlarms ? `, dengan ${falseAlarms} tandaan yang sebenarnya benar` : ""}.`
            : `You found ${found} of ${errors.length} mistakes${falseAlarms ? `, and marked ${falseAlarms} ${falseAlarms === 1 ? "word that was" : "words that were"} already correct` : ""}.`
          : id
            ? `Ada ${errors.length} kesalahan di esai ini. Ketuk kata yang menurutmu salah, lalu cek.`
            : `This essay has ${errors.length} mistakes. Tap each word you think is wrong, then check.`}
      </p>

      <div className="rounded-2xl border bg-card p-5 text-[1.05rem] leading-9 sm:p-7">
        {tokens.map((t, i) => {
          if (t.kind === "space") return <span key={i}>{t.text}</span>;
          const isPicked = picked.has(t.index);
          const isError = t.kind === "error";
          const text = isError ? t.wrong : t.text;
          let cls = "rounded-sm transition-colors";
          if (!checked) cls = cn(cls, isPicked ? "bg-[#ffe45c] text-[#14213d]" : "hover:bg-muted");
          else if (isError && isPicked) cls = cn(cls, "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100");
          else if (isError) cls = cn(cls, "bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-100");
          else if (isPicked) cls = cn(cls, "bg-muted line-through decoration-muted-foreground");
          return (
            <span key={i}>
              <button
                type="button"
                onClick={() => toggle(t.index)}
                aria-pressed={isPicked}
                disabled={checked}
                className={cn(cls, "cursor-pointer disabled:cursor-default")}
              >
                {checked && isError ? <s className="decoration-red-600">{text}</s> : text}
              </button>
              {checked && isError && (
                <span className="ml-1 rounded bg-emerald-100 px-1 font-medium text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100">{t.right}</span>
              )}
            </span>
          );
        })}
      </div>

      {!checked ? (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={check} className="inline-flex h-11 items-center rounded-xl bg-foreground px-5 font-semibold text-background">
            {id ? "Cek jawaban" : "Check my edits"}
          </button>
          <span className="text-sm text-muted-foreground">{picked.size} {id ? "ditandai" : "marked"}</span>
        </div>
      ) : (
        <>
          <section aria-labelledby="fixes">
            <h2 id="fixes" className="mb-3 text-lg font-semibold">{id ? "Penjelasan" : "The fixes, explained"}</h2>
            <ol className="space-y-3">
              {errors.map((e) => (
                <li key={e.index} className="rounded-xl border p-4">
                  <p className="flex flex-wrap items-center gap-2">
                    <s className="text-muted-foreground decoration-red-600">{e.wrong}</s>
                    <span aria-hidden>→</span>
                    <strong>{e.right}</strong>
                    {picked.has(e.index) ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400"><Check className="size-3.5" aria-hidden /> {id ? "Ketemu" : "Found"}</span>
                    ) : (
                      <span className="text-xs font-medium text-red-700 dark:text-red-400">{id ? "Terlewat" : "Missed"}</span>
                    )}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{e.why}</p>
                </li>
              ))}
            </ol>
          </section>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={reset} className="inline-flex h-11 items-center gap-2 rounded-xl border px-4 font-medium hover:bg-muted">
              <RotateCcw className="size-4" aria-hidden /> {id ? "Coba lagi" : "Try again"}
            </button>
            <Link href="/dashboard/learn/editor" className="inline-flex h-11 items-center rounded-xl bg-foreground px-5 font-semibold text-background">
              {id ? "Tantangan berikutnya" : "Next challenge"}
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function EditorInner() {
  const params = useSearchParams();
  const { user } = useAuth();
  const id = useLang() === "id";
  const [done, setDone] = useState<string[]>([]);
  const activeId = params.get("id");
  const active = editorChallenges.find((c) => c.id === activeId);

  useEffect(() => {
    if (user) setDone(getDone(user.uid));
  }, [user, activeId]);

  if (active) return <ChallengeRunner key={active.id} challengeId={active.id} />;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <LearnNav />
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Editor&apos;s Challenge</h1>
        <p className="mt-1 max-w-2xl text-muted-foreground">
          {id
            ? "Setiap esai Task 2 pendek punya enam kesalahan yang sering muncul di Writing IELTS. Temukan semuanya, lalu lihat koreksi dan alasannya."
            : "Each short Task 2 essay hides six mistakes that often cost marks in IELTS Writing. Find them all, then see each correction and why."}
        </p>
      </header>
      <ul className="grid gap-3 sm:grid-cols-2">
        {editorChallenges.map((c) => {
          const isDone = done.includes(`editor:${c.id}`);
          return (
            <li key={c.id}>
              <Link href={`/dashboard/learn/editor?id=${c.id}`} className="flex h-full flex-col gap-2 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground/40">
                <div className="flex items-center justify-between gap-2">
                  <LevelPill level={c.level} />
                  {isDone && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <Check className="size-3.5" aria-hidden /> {id ? "Selesai" : "Done"}
                    </span>
                  )}
                </div>
                <p className="font-semibold">{c.title}</p>
                <p className="text-sm text-muted-foreground">{c.focus}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function EditorChallengePage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-2xl bg-muted/50" />}>
      <EditorInner />
    </Suspense>
  );
}
