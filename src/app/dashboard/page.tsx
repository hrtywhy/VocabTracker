"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Check, Flame, Hourglass, Snowflake, Target, TrendingUp, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { getVocabularies } from "@/services/vocabService";
import type { Vocabulary } from "@/types";
import {
  getActivity, getCompletedLessons, getDaysToExam, getPlan, getScores, getStreak, savePlan,
  type ActivityLog, type SavedScore, type StudyPlan,
} from "@/lib/study-store";
import {
  criteriaBreakdown, formatDate, overallBand, relativeDay, skillBands, SKILL_HREF, SKILL_LABEL,
  todayStep, weakestSkill, weekPlan, type SkillBand, type SkillId,
} from "@/lib/skill-insights";
import { learnLessons } from "@/content/ielts";
import { getDailyWords } from "@/content/daily-words";
import { getExtras, todayKey } from "@/lib/study-store";
import { freezesAvailable, maintainStreak, weekXp } from "@/lib/xp-store";
import { toast } from "sonner";
import { nudgeIfDue } from "@/lib/device-reminder";
import { loadAnnouncement, type Announcement } from "@/lib/site-content";
import { IeltsStudyPlanner } from "@/components/study/ielts-study-planner";
import { DailyWordsCard } from "@/components/study/daily-words-card";
import { ActivityHeatmap } from "@/components/study/activity-heatmap";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useProfile } from "@/hooks/use-profile";
import { STUDY_SYNC_EVENT } from "@/lib/study-sync";
import { getCampbellState } from "@/lib/campbell-store";

// Per-skill colour, used for band cards, dots and score pills.
const TONE: Record<SkillId, { card: string; shape: string; dot: string; pill: string; ring: string }> = {
  listening: { card: "bg-sky-50 dark:bg-sky-950/30", shape: "bg-sky-200 dark:bg-sky-800/60", dot: "bg-sky-500", pill: "bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200", ring: "ring-sky-500" },
  reading: { card: "bg-emerald-50 dark:bg-emerald-950/30", shape: "bg-emerald-200 dark:bg-emerald-800/60", dot: "bg-emerald-600", pill: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200", ring: "ring-emerald-600" },
  writing: { card: "bg-amber-50 dark:bg-amber-950/30", shape: "bg-amber-200 dark:bg-amber-800/60", dot: "bg-amber-500", pill: "bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200", ring: "ring-amber-500" },
  speaking: { card: "bg-rose-50 dark:bg-rose-950/30", shape: "bg-rose-200 dark:bg-rose-800/60", dot: "bg-rose-500", pill: "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200", ring: "ring-rose-500" },
};
// Tinted card + corner shape for the rest of the dashboard, in the same style as the band cards.
const CARD_BASE = "relative overflow-hidden rounded-3xl p-6 transition-shadow hover:shadow-md [&>*:not([data-shape])]:relative";
const CARD_TONE = {
  violet: { card: "bg-violet-50 dark:bg-violet-950/30", shape: "bg-violet-200 dark:bg-violet-800/60" },
  indigo: { card: "bg-indigo-50 dark:bg-indigo-950/30", shape: "bg-indigo-200 dark:bg-indigo-800/60" },
  lime: { card: "bg-lime-50 dark:bg-lime-950/30", shape: "bg-lime-200 dark:bg-lime-800/60" },
  cyan: { card: "bg-cyan-50 dark:bg-cyan-950/30", shape: "bg-cyan-200 dark:bg-cyan-800/60" },
  fuchsia: { card: "bg-fuchsia-50 dark:bg-fuchsia-950/30", shape: "bg-fuchsia-200 dark:bg-fuchsia-800/60" },
  orange: { card: "bg-orange-50 dark:bg-orange-950/30", shape: "bg-orange-200 dark:bg-orange-800/60" },
} as const;
const CARD_SHAPE = {
  violet: "rounded-full -right-8 -top-8 size-28",
  indigo: "rounded-bl-full -right-1 -top-1 size-20",
  lime: "rounded-tl-[2.5rem] rounded-br-[2.5rem] -right-3 -top-3 size-20 rotate-12",
  cyan: "rounded-full -right-6 -top-6 size-24",
  fuchsia: "rounded-md -right-4 -top-4 size-16 rotate-12",
  orange: "rounded-bl-full -right-1 -top-1 size-20",
} as const;
function cardCls(tone: keyof typeof CARD_TONE, extra = "") {
  return cn(CARD_BASE, CARD_TONE[tone].card, extra);
}
function CardShape({ tone }: { tone: keyof typeof CARD_TONE }) {
  return <span data-shape className={cn("pointer-events-none absolute", CARD_TONE[tone].shape, CARD_SHAPE[tone])} aria-hidden />;
}

// A different corner shape per skill, so the cards read apart even without colour.
const SHAPE: Record<SkillId, string> = {
  listening: "rounded-full -right-6 -top-6 size-20",
  reading: "rounded-tl-[2.5rem] rounded-br-[2.5rem] -right-3 -top-3 size-16 rotate-12",
  writing: "rounded-bl-full -right-1 -top-1 size-16",
  speaking: "rounded-md -right-3 -top-3 size-14",
};

function greeting(lang: "en" | "id") {
  const h = new Date().getHours();
  if (lang === "id") return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 19 ? "Selamat sore" : "Selamat malam";
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function dueCount(vocabs: Vocabulary[]) {
  const now = Date.now();
  return vocabs.filter((v) => {
    const raw = v.nextReviewAt as unknown as { toDate?: () => Date } | null;
    const time = raw && typeof raw.toDate === "function" ? raw.toDate().getTime() : 0;
    return time <= now;
  }).length;
}

export default function Dashboard() {
  const { user } = useAuth();
  const lang = useLang();
  const profile = useProfile();
  const id = lang === "id";
  const [vocabs, setVocabs] = useState<Vocabulary[] | null>(null);
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [scores, setScores] = useState<SavedScore[]>([]);
  const [activity, setActivity] = useState<ActivityLog>({});
  const [lessonsDone, setLessonsDone] = useState<string[]>([]);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  useEffect(() => {
    loadAnnouncement().then((a) => setAnnouncement(a?.active ? a : null));
  }, []);
  const [courseHours, setCourseHours] = useState(0);

  const refresh = () => {
    if (!user) return;
    // Two places can hold the test date and target: the study plan (Settings)
    // and the course planner. Prefer the study plan; fall back to the planner.
    const studyPlan = getPlan(user.uid);
    const hasStudyPlan = !!localStorage.getItem(`vt_study_plan_${user.uid}`);
    const courseState = getCampbellState(user.uid);
    const course = courseState?.settings;
    const minutes = Object.values(courseState?.tasks ?? {}).filter((t) => t.completed).reduce((n, t) => n + (t.minutes || 0), 0);
    setCourseHours(Math.round((minutes / 60) * 10) / 10);
    setPlan({
      ...studyPlan,
      examDate: studyPlan.examDate || course?.examDate || "",
      targetBand: hasStudyPlan ? studyPlan.targetBand : course?.targetBand || studyPlan.targetBand,
    });
    setScores(getScores(user.uid));
    setActivity(getActivity(user.uid));
    setLessonsDone(getCompletedLessons(user.uid).filter((l) => learnLessons.some((x) => x.id === l)));
    const planSet = localStorage.getItem(`vt_study_plan_${user.uid}`);
    const setupDone = localStorage.getItem(`vt_setup_done_${user.uid}`);
    setNeedsSetup(!planSet && !setupDone);
  };

  useEffect(() => {
    if (user) {
      const r = maintainStreak(user.uid);
      if (r.used) toast(id ? "Pembeku streak dipakai untuk kemarin. Streak Anda aman." : "A streak freeze covered yesterday. Your streak is safe.");
      nudgeIfDue(user.uid).catch(() => undefined);
      if (r.earned) toast(id ? "7 hari beruntun: Anda dapat 1 pembeku streak." : "7 days in a row: you earned a streak freeze.");
    }
    refresh();
    if (!user) return;
    getVocabularies(user.uid).then(setVocabs).catch(() => setVocabs([]));
    const onStorage = () => refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onStorage);
    window.addEventListener(STUDY_SYNC_EVENT, onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onStorage);
      window.removeEventListener(STUDY_SYNC_EVENT, onStorage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const target = Number(plan?.targetBand || 6.5);
  const bands = useMemo(() => skillBands(scores), [scores]);
  const overall = overallBand(bands);
  const weakest = weakestSkill(bands);
  const week = useMemo(() => weekPlan(scores, activity, lang), [scores, activity, lang]);
  const due = vocabs ? dueCount(vocabs) : 0;
  const step = todayStep({ bands, target, dueWords: due, week, lang });
  const writingCriteria = criteriaBreakdown(scores, "writing");
  const speakingCriteria = criteriaBreakdown(scores, "speaking");
  const criteriaSkill: "writing" | "speaking" | null = writingCriteria ? "writing" : speakingCriteria ? "speaking" : null;
  const criteria = writingCriteria ?? speakingCriteria;
  const lastFeedback = scores.find((s) => (s.kind === "writing" || s.kind === "speaking") && s.note);
  const daysLeft = plan ? getDaysToExam(plan) : null;
  const streak = user ? getStreak(activity, getExtras(user.uid).frozen) : 0;
  const freezes = user ? freezesAvailable(user.uid) : 0;
  const xpWeek = weekXp(activity);
  const name = profile.name.split(" ")[0] || (id ? "teman" : "there");
  // Skip words already in the bank, so the word of the day is always new to you.
  const owned = new Set((vocabs ?? []).map((v) => v.word.trim().toLowerCase()));
  const wordOfDay = getDailyWords(todayKey(), 60).find((w) => !owned.has(w.word.toLowerCase()));
  const mastered = vocabs?.filter((v) => v.mastery === "mastered").length ?? 0;

  if (!user || !plan) {
    return <div className="mx-auto w-full max-w-6xl space-y-4"><div className="h-24 rounded-2xl bg-muted/50" /><div className="h-56 rounded-3xl bg-muted/50" /></div>;
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 pb-10">
      {/* Greeting + plan chips */}
      <header className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {greeting(lang)}, {name}
        </h1>
        <ul className="flex flex-wrap gap-2 text-sm">
          <li>
            <Link href="/dashboard/settings/account" className="inline-flex h-9 items-center gap-2 rounded-full border bg-card px-3.5 hover:bg-muted">
              <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
              {plan.examDate ? formatDate(plan.examDate, lang) : id ? "Atur tanggal tes" : "Set test date"}
            </Link>
          </li>
          <li className="inline-flex h-9 items-center gap-2 rounded-full border bg-card px-3.5">
            <Target className="size-4 text-muted-foreground" aria-hidden />
            Target {target.toFixed(1)}
          </li>
          {daysLeft !== null && daysLeft >= 0 && (
            <li className={cn("inline-flex h-9 items-center gap-2 rounded-full border px-3.5", daysLeft <= 14 ? "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200" : "bg-card")}>
              <Hourglass className="size-4 text-muted-foreground" aria-hidden />
              {daysLeft === 0
                ? id ? "Tes hari ini" : "Test day"
                : id ? `${daysLeft} hari lagi` : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`}
            </li>
          )}
          <li className="inline-flex h-9 items-center gap-2 rounded-full border bg-card px-3.5">
            <TrendingUp className="size-4 text-muted-foreground" aria-hidden />
            {id ? "Sekarang sekitar" : "Now about"} <strong className="font-semibold">{overall !== null ? overall.toFixed(1) : "–"}</strong>
          </li>
          <li>
            <Link
              href="/dashboard/leaderboard"
              className="inline-flex h-9 items-center gap-2 rounded-full border bg-card px-3.5 hover:bg-muted"
              title={id ? `${freezes} pembeku streak tersedia` : `${freezes} streak ${freezes === 1 ? "freeze" : "freezes"} available`}
            >
              <Flame className={cn("size-4", streak > 0 ? "text-orange-500" : "text-muted-foreground")} aria-hidden />
              {streak}{id ? " hari" : "-day streak"}
              {freezes > 0 && (
                <span className="inline-flex items-center gap-0.5 text-sky-700 dark:text-sky-400">
                  <Snowflake className="size-3.5" aria-hidden />{freezes}
                  <span className="sr-only">{id ? "pembeku streak" : "streak freezes"}</span>
                </span>
              )}
              <span className="text-muted-foreground" aria-hidden>·</span>
              {xpWeek} XP
            </Link>
          </li>
        </ul>
      </header>

      {announcement && (id ? announcement.text_id : announcement.text_en) && (
        <Alert className="rounded-2xl">
          <AlertDescription className="text-foreground">
            {announcement.href ? (
              <Link href={announcement.href} className="underline underline-offset-4">{id ? announcement.text_id : announcement.text_en}</Link>
            ) : (id ? announcement.text_id : announcement.text_en)}
          </AlertDescription>
        </Alert>
      )}

      {!needsSetup && !plan.examDate && (
        <TestDateCard
          lang={lang}
          target={plan.targetBand || "6.5"}
          onSave={(examDate, targetBand) => {
            const next = { ...getPlan(user.uid), examDate, targetBand };
            savePlan(user.uid, next);
            refresh();
          }}
        />
      )}

      {needsSetup && (
        <section aria-label={id ? "Atur rencana belajar" : "Set up your study plan"}>
          <IeltsStudyPlanner view="dashboard" />
        </section>
      )}

      {/* Today's step */}
      <section className={cardCls("violet", "sm:p-8")}>
        <CardShape tone="violet" />
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              {id ? "Langkah hari ini" : "Today's step"}, {step.minutes} {id ? "menit" : "min"}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">{step.title}</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href={step.href} className="inline-flex h-11 items-center rounded-xl bg-foreground px-5 font-semibold text-background hover:opacity-90">
                {step.cta}
              </Link>
              {step.secondary && (
                <Link href={step.secondary.href} className="inline-flex h-11 items-center rounded-xl border px-4 font-medium hover:bg-muted">
                  {step.secondary.label}
                </Link>
              )}
            </div>
          </div>

          {lastFeedback ? (
            <figure className="rounded-2xl border bg-background p-5 shadow-sm">
              <figcaption className="flex items-center gap-2 text-sm">
                <span className={cn("grid size-7 place-items-center rounded-lg text-white", TONE[lastFeedback.kind as SkillId].dot)}>
                  <Sparkles className="size-4" aria-hidden />
                </span>
                <span className="font-semibold">{id ? `Feedback ${SKILL_LABEL[lastFeedback.kind as SkillId]}` : `${SKILL_LABEL[lastFeedback.kind as SkillId]} feedback`}</span>
                <span className="text-muted-foreground">{relativeDay(lastFeedback.at, lang)}</span>
              </figcaption>
              <blockquote className="mt-3 text-sm leading-relaxed">{lastFeedback.note}</blockquote>
              {lastFeedback.band && (
                <p className="mt-3 text-sm text-muted-foreground">
                  {id ? "Perkiraan band" : "Band estimate"} <strong className="text-foreground">{lastFeedback.band}</strong>
                </p>
              )}
            </figure>
          ) : wordOfDay ? (
            <article className="rounded-2xl border bg-background p-5" aria-label={id ? "Kata hari ini" : "Word of the day"}>
              <p className="text-sm text-muted-foreground">{id ? "Kata hari ini" : "Word of the day"}</p>
              <div className="mt-2 flex items-baseline justify-between gap-3">
                <p className="text-3xl font-semibold tracking-tight">
                  <span className="bg-[linear-gradient(transparent_55%,#ffe45c_55%,#ffe45c_92%,transparent_92%)] px-1 dark:text-[#14213d]">{wordOfDay.word}</span>
                </p>
                <span className="rounded border border-foreground px-1.5 text-xs font-bold">{wordOfDay.level}</span>
              </div>
              <p className="mt-1 text-sm italic text-muted-foreground">{wordOfDay.partOfSpeech}</p>
              <p className="mt-3 text-sm">{wordOfDay.meaning}</p>
              <p className="mt-2 text-sm italic text-muted-foreground">{wordOfDay.example}</p>
            </article>
          ) : null}
        </div>
      </section>

      {/* Bands per skill */}
      <section aria-labelledby="bands-title">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 id="bands-title" className="text-xl font-semibold tracking-tight">{id ? "Band kamu" : "Your bands"}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {id ? "Target band " : "Goal band "}
              <strong className="font-semibold text-foreground">{target.toFixed(1)}</strong>
              {plan.examDate ? (id ? ` sebelum ${formatDate(plan.examDate, lang)}` : ` by ${formatDate(plan.examDate, lang)}`) : ""}
              {overall !== null ? (id ? `, sekarang sekitar ${overall.toFixed(1)}` : `, now about ${overall.toFixed(1)}`) : ""}
              {courseHours > 0 ? (id ? `. ${courseHours} jam belajar kursus tercatat.` : `. ${courseHours} course study hours logged.`) : "."}
            </p>
          </div>
          <Link href="/dashboard/mock-test" className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            {id ? "Ambil mock test" : "Take a mock test"}
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {bands.map((b) => (
            <BandCard key={b.skill} band={b} target={target} focus={b.skill === step.skill || (!step.skill && b.skill === weakest)} lang={lang} />
          ))}
        </div>
        <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-block h-3 w-0.5 bg-foreground" aria-hidden />
          {id ? `Garis menandai target ${target.toFixed(1)}. Band = rata-rata 3 hasil terakhir.` : `The line marks your ${target.toFixed(1)} target. Each band is the average of your last 3 results.`}
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Criteria */}
        <section className={cardCls("indigo")} aria-labelledby="criteria-title">
          <CardShape tone="indigo" />
          {criteria && criteriaSkill ? (
            <>
              <h2 id="criteria-title" className="flex items-center gap-3 text-xl font-semibold tracking-tight">
                <span className={cn("size-5 rounded-md", TONE[criteriaSkill].dot)} aria-hidden />
                {id ? `Yang menahan ${SKILL_LABEL[criteriaSkill]}` : `What holds ${SKILL_LABEL[criteriaSkill]} back`}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {id
                  ? `Rata-rata ${criteria.count} cek terakhir, per kriteria penilaian resmi.`
                  : `Average of your last ${criteria.count} ${criteria.count === 1 ? "check" : "checks"}, by the official marking criteria.`}
              </p>
              <ul className="mt-4 divide-y">
                {criteria.rows.map((r) => {
                  const isWeak = r.key === criteria.weakestKey;
                  return (
                    <li key={r.key} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_2.5rem] items-center gap-4 py-3.5">
                      <div>
                        <p className="text-sm">{r.label}</p>
                        {isWeak && <span className="mt-1 inline-block rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">{id ? "Paling lemah" : "Weakest"}</span>}
                      </div>
                      <Meter value={r.band} target={target} weak={isWeak} />
                      <span className="text-right text-sm font-semibold tabular-nums">{r.band.toFixed(1)}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <div className="flex h-full flex-col justify-center">
              <h2 id="criteria-title" className="text-xl font-semibold tracking-tight">{id ? "Lihat apa yang menahan band-mu" : "See what holds your band back"}</h2>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                {id
                  ? "Cek satu esai Writing atau jawaban Speaking dengan AI. Nilai per kriteria akan muncul di sini, dengan kriteria terlemah ditandai."
                  : "Check one Writing essay or Speaking answer with AI. Your score for each marking criterion appears here, with the weakest one marked."}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={SKILL_HREF.writing} className="inline-flex h-10 items-center rounded-xl bg-foreground px-4 text-sm font-semibold text-background">{id ? "Cek Writing" : "Check a Writing essay"}</Link>
                <Link href={SKILL_HREF.speaking} className="inline-flex h-10 items-center rounded-xl border px-4 text-sm font-medium hover:bg-muted">{id ? "Cek Speaking" : "Check a Speaking answer"}</Link>
              </div>
            </div>
          )}
        </section>

        {/* This week */}
        <section className={cardCls("lime")} aria-labelledby="week-title">
          <CardShape tone="lime" />
          <div className="flex items-baseline justify-between">
            <h2 id="week-title" className="text-xl font-semibold tracking-tight">{id ? "Minggu ini" : "This week"}</h2>
            <span className="text-sm text-muted-foreground">{week.filter((w) => w.done).length} {id ? "dari" : "of"} {week.length}</span>
          </div>
          <div className="mt-3 grid grid-cols-5 gap-1.5" aria-hidden>
            {week.map((w) => (
              <span key={w.id} className={cn("h-1.5 rounded-full", w.done ? "bg-emerald-600" : "bg-foreground/10")} />
            ))}
          </div>
          <ul className="mt-3 divide-y divide-foreground/10">
            {week.map((w) => (
              <li key={w.id}>
                <Link href={w.href} className="flex items-center gap-3 py-3 hover:opacity-80">
                  <span className={cn("grid size-5 shrink-0 place-items-center rounded-md border", w.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-foreground/30 bg-background")}>
                    {w.done && <Check className="size-3.5" aria-hidden />}
                  </span>
                  <span className={cn("flex-1 text-sm", w.done && "text-muted-foreground line-through")}>{w.label}</span>
                  {w.done && <span className="sr-only">{id ? "selesai" : "done"}</span>}
                  {!w.done && (w.id === step.skill || (w.id === "review" && step.href === "/dashboard/review")) && (
                    <span className="rounded-full bg-foreground px-2 py-0.5 text-xs font-semibold text-background">{id ? "Hari ini" : "Today"}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent practice */}
        <section className={cardCls("cyan")} aria-labelledby="recent-title">
          <CardShape tone="cyan" />
          <div className="flex items-baseline justify-between">
            <h2 id="recent-title" className="text-xl font-semibold tracking-tight">{id ? "Latihan terakhir" : "Recent practice"}</h2>
            <Link href="/dashboard/practice" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">{id ? "Semua latihan" : "All practice"}</Link>
          </div>
          {scores.length ? (
            <ul className="mt-3 divide-y">
              {scores.slice(0, 5).map((s) => {
                const skill = (["listening", "reading", "writing", "speaking"] as const).includes(s.kind as SkillId) ? (s.kind as SkillId) : null;
                return (
                  <li key={`${s.at}-${s.label}`} className="flex items-center justify-between gap-4 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{s.label}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {relativeDay(s.at, lang)}
                        {skill ? `, ${SKILL_LABEL[skill]}` : s.kind === "mock" ? ", Mock test" : `, ${s.kind}`}
                        {s.total && s.kind !== "writing" && s.kind !== "speaking" && s.kind !== "mock" ? `, ${s.score}/${s.total}` : ""}
                      </p>
                    </div>
                    {s.band && (
                      <span className={cn("shrink-0 rounded-lg px-2.5 py-1 text-sm font-semibold tabular-nums", skill ? TONE[skill].pill : "bg-muted")}>{s.band}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">{id ? "Belum ada latihan. Hasilmu akan muncul di sini." : "No practice yet. Your results will show up here."}</p>
          )}
        </section>

        <div className="flex flex-col gap-6">
          {/* Words */}
          <section className={cardCls("fuchsia")} aria-labelledby="words-title">
            <CardShape tone="fuchsia" />
            <h2 id="words-title" className="text-xl font-semibold tracking-tight">{id ? "Bank kata" : "Word bank"}</h2>
            <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-background/60 p-3">
                <dt className="text-xs font-medium text-muted-foreground">{id ? "Perlu diulang" : "Due now"}</dt>
                <dd className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{vocabs ? due : "–"}</dd>
              </div>
              <div className="rounded-2xl bg-background/60 p-3">
                <dt className="text-xs font-medium text-muted-foreground">{id ? "Total kata" : "Saved"}</dt>
                <dd className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{vocabs ? vocabs.length : "–"}</dd>
              </div>
              <div className="rounded-2xl bg-background/60 p-3">
                <dt className="text-xs font-medium text-muted-foreground">{id ? "Dikuasai" : "Mastered"}</dt>
                <dd className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{vocabs ? mastered : "–"}</dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/dashboard/review" className="inline-flex h-10 items-center rounded-xl bg-foreground px-4 text-sm font-semibold text-background">{id ? "Ulangi sekarang" : "Review now"}</Link>
              <Link href="/dashboard/vocab/add" className="inline-flex h-10 items-center rounded-xl border px-4 text-sm font-medium hover:bg-muted">{id ? "Tambah kata" : "Add a word"}</Link>
            </div>
          </section>

          {/* Learn */}
          <section className={cardCls("orange")} aria-labelledby="learn-title">
            <CardShape tone="orange" />
            <div className="flex items-baseline justify-between">
              <h2 id="learn-title" className="text-xl font-semibold tracking-tight">{id ? "Roadmap belajar" : "Study roadmap"}</h2>
              <Link href="/dashboard/learn/roadmap" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">{id ? "Buka" : "Open"}</Link>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{lessonsDone.length} {id ? "dari" : "of"} {learnLessons.length} {id ? "pelajaran selesai" : "lessons done"}</p>
            <div className="mt-3 h-1.5 rounded-full bg-muted" aria-hidden>
              <div className="h-1.5 rounded-full bg-foreground" style={{ width: `${(lessonsDone.length / learnLessons.length) * 100}%` }} />
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link className="underline-offset-4 hover:underline" href="/dashboard/learn/drills">{id ? "Latihan per tipe soal" : "Drill one question type"}</Link></li>
              <li><Link className="underline-offset-4 hover:underline" href="/dashboard/learn/editor">{id ? "Editor's Challenge: cari kesalahan" : "Editor's Challenge: find the mistakes"}</Link></li>
              <li><Link className="underline-offset-4 hover:underline" href="/dashboard/learn/transcription">{id ? "Transcription: dengar lalu ketik" : "Transcription: listen and type"}</Link></li>
            </ul>
          </section>
        </div>
      </div>

      {!needsSetup && (
        <section id="plan" className="scroll-mt-20" aria-label={id ? "Rencana kursus" : "Course plan"}>
          <IeltsStudyPlanner view="dashboard" />
        </section>
      )}
      <DailyWordsCard onDone={refresh} />
      <ActivityHeatmap log={activity} />
    </div>
  );
}

function Meter({ value, target, weak }: { value: number; target: number; weak?: boolean }) {
  return (
    <div className="relative h-1.5 rounded-full bg-muted" role="img" aria-label={`${value.toFixed(1)} of 9, target ${target.toFixed(1)}`}>
      <div className={cn("h-1.5 rounded-full", weak ? "bg-red-500" : "bg-foreground")} style={{ width: `${(value / 9) * 100}%` }} />
      <span className="absolute -top-1.5 h-4.5 w-0.5 bg-foreground" style={{ left: `${(target / 9) * 100}%` }} aria-hidden />
    </div>
  );
}

function BandCard({ band, target, focus, lang }: { band: SkillBand; target: number; focus: boolean; lang: "en" | "id" }) {
  const id = lang === "id";
  const tone = TONE[band.skill];
  const gap = band.band !== null ? target - band.band : null;
  const delta = band.band !== null && band.previous !== null ? band.band - band.previous : null;
  const status =
    band.band === null
      ? id ? "Belum ada skor" : "No score yet"
      : gap !== null && gap <= 0
        ? id ? "Target tercapai" : "Target reached"
        : id ? `${gap!.toFixed(1)} lagi ke target` : `${gap!.toFixed(1)} to target`;
  return (
    <Link
      href={SKILL_HREF[band.skill]}
      className={cn(
        "relative block overflow-hidden rounded-3xl p-5 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        tone.card,
        focus && "ring-2 ring-foreground",
      )}
    >
      <span className={cn("absolute", tone.shape, SHAPE[band.skill])} aria-hidden />
      <div className="relative flex items-center justify-between">
        <p className="text-sm font-medium">{SKILL_LABEL[band.skill]}</p>
        {focus && <span className="rounded-full bg-foreground px-2 py-0.5 text-xs font-semibold text-background">{id ? "Fokus" : "Focus"}</span>}
      </div>
      <p className="relative mt-3 text-3xl font-semibold tracking-tight tabular-nums">{band.band !== null ? band.band.toFixed(1) : "–"}</p>
      <div className="relative mt-3">
        <Meter value={band.band ?? 0} target={target} />
      </div>
      <p className="relative mt-3 text-sm text-muted-foreground">
        {status}
        {delta !== null && delta !== 0 && (
          <span className={cn("ml-2 font-medium", delta > 0 ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400")}>
            {delta > 0 ? "+" : ""}{delta.toFixed(1)}
          </span>
        )}
      </p>
    </Link>
  );
}

function TestDateCard({ lang, target, onSave }: { lang: "en" | "id"; target: string; onSave: (examDate: string, targetBand: string) => void }) {
  const id = lang === "id";
  const [date, setDate] = useState("");
  const [band, setBand] = useState(target);
  const min = new Date().toISOString().slice(0, 10);
  return (
    <Card className={cardCls("violet", "p-0 border-0 shadow-none")} aria-labelledby="testdate-title">
      <CardShape tone="violet" />
      <CardHeader>
        <CardTitle id="testdate-title" className="text-xl font-semibold tracking-tight">{id ? "Kapan tes IELTS Anda?" : "When is your IELTS test?"}</CardTitle>
        <CardDescription>
          {id ? "Dengan tanggal tes, rencana mingguan dan hitung mundur menyesuaikan waktu yang tersisa." : "With a test date, your weekly plan and countdown fit the time you have left."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); if (date) onSave(date, band); }}>
          <div className="grid gap-1.5">
            <Label htmlFor="td-date">{id ? "Tanggal tes" : "Test date"}</Label>
            <Input id="td-date" type="date" required min={min} value={date} onChange={(e) => setDate(e.target.value)} className="w-44" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="td-band">Target band</Label>
            <Select value={band} onValueChange={setBand}>
              <SelectTrigger id="td-band" className="w-28"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5"].map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit">{id ? "Simpan" : "Save"}</Button>
          <span className="text-sm text-muted-foreground">{id ? "Belum tahu? Lewati saja, bisa diatur nanti." : "Not booked yet? Skip it and set it later."}</span>
        </form>
      </CardContent>
    </Card>
  );
}
