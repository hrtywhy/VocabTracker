"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Headphones, BookOpen } from "lucide-react";
import { PracticeRunner } from "@/components/practice/practice-runner";
import { LearnNav, LevelPill } from "@/components/learn/learn-nav";
import { drills, findDrill } from "@/content/learn-hub";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { getDone, markDone } from "@/lib/study-store";
import { cn } from "@/lib/utils";

function DrillsInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const id = useLang() === "id";
  const [done, setDone] = useState<string[]>([]);
  const [skill, setSkill] = useState<"all" | "reading" | "listening">("all");
  const active = findDrill(params.get("set"));

  useEffect(() => {
    if (user) setDone(getDone(user.uid));
  }, [user, active]);

  if (active) {
    return (
      <PracticeRunner
        key={active.set.id}
        set={active.set}
        backHref="/dashboard/learn/drills"
        onResult={() => {
          if (user) {
            markDone(user.uid, `drill:${active.set.id}`);
            setDone(getDone(user.uid));
          }
        }}
        continueAction={{
          label: id ? "Pilih drill lain" : "Choose another drill",
          onClick: () => router.push("/dashboard/learn/drills"),
        }}
      />
    );
  }

  const list = drills.filter((d) => skill === "all" || d.set.skill === skill);
  const types = Array.from(new Set(list.map((d) => `${d.set.skill}|${d.questionType}`)));

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <LearnNav />
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{id ? "Latihan per tipe soal" : "Question-type drills"}</h1>
          <p className="mt-1 max-w-2xl text-muted-foreground">
            {id
              ? "Set pendek yang melatih satu tipe soal Reading atau Listening. Mulai dari level 1, setiap drill menjelaskan aturan tipe soalnya dulu."
              : "Short sets that train one Reading or Listening question type. Start at level 1; each drill explains the rules for its question type first."}
          </p>
        </div>
        <div className="inline-flex rounded-xl border p-1 text-sm" role="group" aria-label={id ? "Filter skill" : "Filter by skill"}>
          {(["all", "reading", "listening"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSkill(s)}
              aria-pressed={skill === s}
              className={cn("rounded-lg px-3 py-1.5 font-medium", skill === s ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}
            >
              {s === "all" ? (id ? "Semua" : "All") : s === "reading" ? "Reading" : "Listening"}
            </button>
          ))}
        </div>
      </header>

      {types.map((key) => {
        const [sk, type] = key.split("|");
        const items = list.filter((d) => d.set.skill === sk && d.questionType === type).sort((a, b) => a.level - b.level);
        const Icon = sk === "reading" ? BookOpen : Headphones;
        return (
          <section key={key} aria-labelledby={`h-${key}`}>
            <h2 id={`h-${key}`} className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <Icon className={cn("size-4", sk === "reading" ? "text-emerald-600" : "text-sky-600")} aria-hidden />
              {sk === "reading" ? "Reading" : "Listening"}: {type}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {items.map((d) => {
                const isDone = done.includes(`drill:${d.set.id}`);
                return (
                  <li key={d.set.id}>
                    <Link
                      href={`/dashboard/learn/drills?set=${d.set.id}`}
                      className="flex h-full flex-col gap-2 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <LevelPill level={d.level} cefr={d.cefr} />
                        {isDone && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            <Check className="size-3.5" aria-hidden /> {id ? "Selesai" : "Done"}
                          </span>
                        )}
                      </div>
                      <p className="font-semibold">{d.set.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {d.set.questions.length} {id ? "soal" : "questions"}, {d.set.minutes} {id ? "menit" : "min"}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export default function DrillsPage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-2xl bg-muted/50" />}>
      <DrillsInner />
    </Suspense>
  );
}
