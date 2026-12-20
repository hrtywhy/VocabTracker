"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { LearnNav } from "@/components/learn/learn-nav";
import { roadmap, transcriptions, type RoadmapStep } from "@/content/learn-hub";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { getCompletedLessons, getDone, getPlan, getScores, type SavedScore } from "@/lib/study-store";
import { SKILL_LABEL, SKILLS, skillBands, weakestSkill, type SkillId } from "@/lib/skill-insights";
import { cn } from "@/lib/utils";

const DOT: Record<SkillId, string> = {
  listening: "bg-sky-500",
  reading: "bg-emerald-600",
  writing: "bg-amber-500",
  speaking: "bg-rose-500",
};

type Ctx = { lessons: string[]; done: string[]; scores: SavedScore[] };

function stepHref(step: RoadmapStep, ctx: Ctx): string {
  switch (step.kind) {
    case "lesson": return `/dashboard/learn?lesson=${step.id}`;
    case "drill": return `/dashboard/learn/drills?set=${step.id}`;
    case "editor": return `/dashboard/learn/editor?id=${step.id}`;
    case "trans": {
      const next = transcriptions.find((t) => t.level === step.level && !ctx.done.includes(`trans:${t.id}`))
        ?? transcriptions.find((t) => t.level === step.level);
      return next ? `/dashboard/learn/transcription?id=${next.id}` : "/dashboard/learn/transcription";
    }
    case "practice": return `/dashboard/practice/${step.skill}`;
    case "mock": return "/dashboard/mock-test";
  }
}

function stepDone(step: RoadmapStep, ctx: Ctx): boolean {
  switch (step.kind) {
    case "lesson": return ctx.lessons.includes(step.id);
    case "drill": return ctx.done.includes(`drill:${step.id}`);
    case "editor": return ctx.done.includes(`editor:${step.id}`);
    case "trans": {
      const atLevel = transcriptions.filter((t) => t.level === step.level);
      const finished = atLevel.filter((t) => ctx.done.includes(`trans:${t.id}`)).length;
      return finished >= Math.min(2, atLevel.length);
    }
    case "practice":
      return ctx.scores.some((s) => s.kind === step.skill && !s.label.startsWith("Transcription") && !s.label.startsWith("Editor"));
    case "mock": return ctx.scores.some((s) => s.kind === "mock");
  }
}

export default function RoadmapPage() {
  const { user } = useAuth();
  const id = useLang() === "id";
  const [ctx, setCtx] = useState<Ctx>({ lessons: [], done: [], scores: [] });
  const [target, setTarget] = useState(6.5);
  const [skill, setSkill] = useState<SkillId | null>(null);

  useEffect(() => {
    if (!user) return;
    const scores = getScores(user.uid);
    setCtx({ lessons: getCompletedLessons(user.uid), done: getDone(user.uid), scores });
    setTarget(Number(getPlan(user.uid).targetBand || 6.5));
    setSkill((s) => s ?? weakestSkill(skillBands(scores)) ?? "reading");
  }, [user]);

  const bands = useMemo(() => skillBands(ctx.scores), [ctx.scores]);
  const active = skill ?? "reading";
  const band = bands.find((b) => b.skill === active)?.band ?? null;
  const currentStage = band === null ? 0 : band < 6 ? 0 : band < 7 ? 1 : 2;
  const stages = roadmap[active];

  const progress = (s: SkillId) => {
    const all = roadmap[s].flatMap((st) => st.steps);
    return { done: all.filter((st) => stepDone(st, ctx)).length, total: all.length };
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <LearnNav />
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{id ? "Roadmap belajar" : "Study roadmap"}</h1>
        <p className="mt-1 max-w-2xl text-muted-foreground">
          {id
            ? `Jalur per skill dari band 5 ke 7+. Langkah tercentang otomatis saat kamu menyelesaikannya. Target-mu ${target.toFixed(1)}.`
            : `A path for each skill from band 5 to 7+. Steps tick themselves off as you finish them. Your target is ${target.toFixed(1)}.`}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist" aria-label={id ? "Pilih skill" : "Choose a skill"}>
        {SKILLS.map((s) => {
          const p = progress(s);
          const b = bands.find((x) => x.skill === s)?.band;
          return (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={active === s}
              onClick={() => setSkill(s)}
              className={cn(
                "rounded-2xl border p-3 text-left transition-colors",
                active === s ? "border-foreground bg-card" : "hover:border-foreground/40",
              )}
            >
              <span className="flex items-center gap-2 font-medium">
                <span className={cn("size-2.5 rounded-full", DOT[s])} aria-hidden />
                {SKILL_LABEL[s]}
              </span>
              <span className="mt-1 block text-sm text-muted-foreground">
                {b !== null && b !== undefined ? `Band ${b.toFixed(1)}, ` : ""}
                {p.done}/{p.total} {id ? "langkah" : "steps"}
              </span>
            </button>
          );
        })}
      </div>

      <ol className="relative space-y-4 border-l pl-6" role="tabpanel">
        {stages.map((stage, i) => {
          const finished = stage.steps.every((st) => stepDone(st, ctx));
          const here = i === currentStage;
          return (
            <li key={stage.band} className="relative">
              <span
                className={cn(
                  "absolute -left-[33px] top-5 grid size-4 place-items-center rounded-full border-2 bg-background",
                  finished ? "border-emerald-600 bg-emerald-600" : here ? "border-foreground" : "border-muted-foreground/40",
                )}
                aria-hidden
              >
                {finished && <Check className="size-2.5 text-white" />}
              </span>
              <section className={cn("rounded-2xl border p-5", here ? "bg-card ring-1 ring-foreground" : "bg-card/60")}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-lg font-semibold">{stage.band}</h2>
                  {here && <span className="rounded-full bg-foreground px-2 py-0.5 text-xs font-semibold text-background">{id ? "Kamu di sini" : "You are here"}</span>}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{stage.goal}</p>
                <ul className="mt-3 divide-y">
                  {stage.steps.map((st, j) => {
                    const ok = stepDone(st, ctx);
                    return (
                      <li key={j}>
                        <Link href={stepHref(st, ctx)} className="flex items-center gap-3 py-2.5 hover:opacity-80">
                          <span className={cn("grid size-5 shrink-0 place-items-center rounded-md border", ok ? "border-emerald-600 bg-emerald-600 text-white" : "border-foreground/30")}>
                            {ok && <Check className="size-3.5" aria-hidden />}
                          </span>
                          <span className={cn("flex-1", ok && "text-muted-foreground line-through")}>{st.label}</span>
                          {ok && <span className="sr-only">{id ? "selesai" : "done"}</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
