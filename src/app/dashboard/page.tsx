"use client"
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { getVocabularies } from "@/services/vocabService";
import { Vocabulary } from "@/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Brain, CalendarClock, ChevronRight, ClipboardCheck, Dumbbell, Flame, GraduationCap, Headphones, Mic, PenLine, Target } from "lucide-react";
import Link from "next/link";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { Progress } from "@/components/ui/progress";
import { getActivity, getDaysToExam, getPlan, getScores, getStreak, getWordsToday, todayKey, type ActivityLog } from "@/lib/study-store";
import { buildPlan as buildCampbellPlan, getStudyStreak as getCampbellStreak, skillColor } from "@/lib/campbell-store";
import { ActivityHeatmap } from "@/components/study/activity-heatmap";
import { DailyWordsCard } from "@/components/study/daily-words-card";

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const lang = useLang();
  const router = useRouter();
  const [vocabs, setVocabs] = useState<Vocabulary[]>([]);
  const [loading, setLoading] = useState(true);
  const [study, setStudy] = useState({
    streak: 0, wordsToday: 0, goal: 10, due: 0, daysLeft: null as number | null, targetBand: "6.5",
  });
  const [activity, setActivity] = useState<ActivityLog | null>(null);
  const [currentBand, setCurrentBand] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [campbell, setCampbell] = useState<{ todayTasks: { id: string; title: string; minutes: number; completed: boolean; skill: string }[]; todaySkill?: string; todayMinutes: number; nextTitle?: string; nextMeta?: string; progressPct: number; done: number; total: number; streak: number } | null>(null);

  const weekDays = (() => {
    const now = new Date();
    const day = now.getDay(); // 0 Sun
    const diffToMonday = (day + 6) % 7;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday);
    const goal = Math.max(1, study.goal || 10);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const key = `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, "0")}-${`${d.getDate()}`.padStart(2, "0")}`;
      const a = activity?.[key];
      const words = a?.words ?? 0;
      const practice = a?.practice ?? 0;
      const lessons = a?.lessons ?? 0;
      const any = words + practice + lessons > 0;
      // 100% when daily word goal met; otherwise proportional, with small credit for practice/lesson.
      const finalPct = words >= goal ? 100 : Math.min(99, Math.max(any ? 10 : 0, Math.round((words / goal) * 100) + (practice > 0 ? 15 : 0) + (lessons > 0 ? 10 : 0)));
      const isToday = key === `${now.getFullYear()}-${`${now.getMonth() + 1}`.padStart(2, "0")}-${`${now.getDate()}`.padStart(2, "0")}`;
      const labels = lang === "id" ? ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"] : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const label = labels[i];
      return { key, label, percent: finalPct, isToday, any };
    });
  })();
  const weekPct = Math.round(weekDays.reduce((sum, d) => sum + d.percent, 0) / 7);

  const refreshStudy = () => {
    if (!user) return;
    const plan = getPlan(user.uid);
    const log = getActivity(user.uid);
    const now = Date.now();
    const due = vocabs.filter((v) => {
      const raw = v.nextReviewAt as unknown as { toDate?: () => Date } | null;
      const time = raw && typeof raw.toDate === "function" ? raw.toDate().getTime() : 0;
      return time <= now;
    }).length;
    setActivity(log);
    setStudy({
      streak: getStreak(log),
      wordsToday: getWordsToday(log),
      goal: plan.dailyGoal,
      due,
      daysLeft: getDaysToExam(plan),
      targetBand: plan.targetBand,
    });
    const scores = getScores(user.uid);
    const latest = scores.find((s) => s.band);
    setCurrentBand(latest?.band ?? null);
    const planSet = typeof window !== "undefined" && localStorage.getItem(`vt_study_plan_${user.uid}`);
    const setupDone = typeof window !== "undefined" && localStorage.getItem(`vt_setup_done_${user.uid}`);
    setNeedsSetup(!planSet && !setupDone);

    try {
      const cp = buildCampbellPlan(user.uid);
      const tasks = Object.values(cp.state.tasks);
      const today = todayKey();
      const todayTasks = tasks.filter((t) => t.date === today).sort((a,b)=>a.lectureNumber-b.lectureNumber);
      const next = tasks.filter((t)=>!t.completed).sort((a,b)=>a.date.localeCompare(b.date) || a.lectureNumber-b.lectureNumber)[0];
      const done = tasks.filter((t)=>t.completed).length;
      setCampbell({
        todayTasks: todayTasks.map((t)=>({ id: t.id, title: t.title, minutes: t.minutes, completed: t.completed, skill: t.skill })),
        todaySkill: todayTasks.find((t)=>t.kind!=="vocab")?.skill || todayTasks[0]?.skill,
        todayMinutes: todayTasks.reduce((n,t)=>n+t.minutes,0),
        nextTitle: next ? `L${next.lectureNumber}: ${next.title}` : undefined,
        nextMeta: next ? `${next.skill} · ${next.date}` : undefined,
        progressPct: tasks.length ? Math.round((done/tasks.length)*100) : 0,
        done,
        total: tasks.length,
        streak: getCampbellStreak(tasks),
      });
    } catch {
      setCampbell(null);
    }
  };

  useEffect(() => {
    refreshStudy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, vocabs]);

  useEffect(() => {
    if (!authLoading && !user) { router.push("/login"); return; }
    if (user) {
      getVocabularies(user.uid).then(setVocabs).catch(console.error).finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || (!user && loading)) {
    return <div className="flex flex-1 flex-col gap-4 p-4 pt-0"><div className="h-40 rounded-2xl bg-muted/50" /><div className="grid gap-4 md:grid-cols-3"><div className="h-32 rounded-2xl bg-muted/50" /><div className="h-32 rounded-2xl bg-muted/50" /><div className="h-32 rounded-2xl bg-muted/50" /></div></div>;
  }

  const name = user?.displayName?.split(" ")[0] || (lang === "id" ? "teman" : "friend");
  const actions = [
    { href: "/dashboard/mr-campbell", icon: GraduationCap, label: "Mr. Campbell", tone: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300" },
    { href: "/dashboard/practice/reading", icon: BookOpen, label: lang === "id" ? "Latihan Reading" : "Reading practice", tone: "bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300" },
    { href: "/dashboard/practice/listening", icon: Headphones, label: lang === "id" ? "Latihan Listening" : "Listening practice", tone: "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300" },
    { href: "/dashboard/practice/writing", icon: PenLine, label: lang === "id" ? "Latihan Writing" : "Writing practice", tone: "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300" },
    { href: "/dashboard/practice/speaking", icon: Mic, label: lang === "id" ? "Latihan Speaking" : "Speaking practice", tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" },
    { href: "/dashboard/mock-test", icon: ClipboardCheck, label: lang === "id" ? "Ambil Mock Test" : "Take a mock test", tone: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300" },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6">
      <section className="rounded-2xl border bg-card p-6 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{lang === "id" ? "Ruang belajar" : "Study space"}</p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {lang === "id" ? `Halo, ${name}` : `Welcome back, ${name}`}
            </h1>
            <p className="text-sm leading-6 text-muted-foreground">
              {lang === "id" ? "Pilih satu hal untuk dikerjakan sekarang. Progress kecil tetap dihitung." : "Pick one thing to work on now. Small progress still counts."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild className="bg-indigo-600 text-white hover:bg-indigo-700"><Link href="/dashboard/review">{t("startReview", lang)} <ChevronRight className="ml-1 h-4 w-4" /></Link></Button>
            <Button asChild variant="outline"><Link href="/dashboard/learn/guide">{lang === "id" ? "Panduan belajar" : "Study guide"}</Link></Button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {actions.map((a) => (
            <Link key={a.href} href={a.href} className="group flex items-center gap-3 rounded-xl border bg-background/60 p-4 transition-colors duration-150 hover:border-indigo-200 hover:bg-indigo-50/50 dark:hover:border-indigo-900/60 dark:hover:bg-indigo-950/20">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${a.tone}`}>
                <a.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">{a.label}</p>
                <p className="text-xs text-muted-foreground">{lang === "id" ? "Buka" : "Open"}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {needsSetup ? (
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-5 dark:border-indigo-900/50 dark:bg-indigo-950/10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">{lang === "id" ? "Atur target belajarmu" : "Set your study goal"}</p>
                <p className="text-sm text-muted-foreground">{lang === "id" ? "Pilih tanggal ujian, target band, dan target harian." : "Pick your exam date, target band, and daily goal."}</p>
              </div>
              <Button asChild size="sm" className="bg-indigo-600 text-white hover:bg-indigo-700"><Link href="/dashboard/settings/account#study-plan">{lang === "id" ? "Atur sekarang" : "Set it up"}</Link></Button>
            </div>
          </div>
        ) : null}
        <div className={`rounded-2xl border bg-card p-5 ${needsSetup ? "" : "lg:col-span-2"}`}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <CalendarClock className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">{lang === "id" ? "Pengingat belajar 35 menit" : "35-minute study reminder"}</p>
                <p className="text-sm text-muted-foreground">{lang === "id" ? "Default 14:00. Tambah ke Google Calendar atau kirim undangan ke email." : "Default 14:00. Add to Google Calendar or send an invite by email."}</p>
              </div>
            </div>
            <Button asChild size="sm" variant="outline"><Link href="/dashboard/settings/account#study-reminder">{lang === "id" ? "Atur" : "Set up"}</Link></Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="rounded-2xl border bg-card shadow-none transition-colors hover:border-indigo-200/80 dark:hover:border-indigo-900/50">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
            <div className="space-y-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("reviewToday", lang)}</CardTitle>
              <div className="text-3xl font-semibold tracking-tight">{study.due}</div>
            </div>
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400"><BookOpen className="h-4 w-4" /></div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground">{study.due === 0 ? t("noReviewsDue", lang) : t("wordsDueToday", lang)}</p>
            <Button size="sm" variant={study.due > 0 ? "default" : "outline"} asChild className={study.due > 0 ? "bg-indigo-600 text-white hover:bg-indigo-700" : ""}><Link href="/dashboard/review">{study.due === 0 ? t("openReview", lang) : t("startReview", lang)}</Link></Button>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border bg-card shadow-none transition-colors hover:border-indigo-200/80 dark:hover:border-indigo-900/50">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
            <div className="space-y-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("streak", lang)}</CardTitle>
              <div className="text-3xl font-semibold tracking-tight">{study.streak} <span className="text-sm font-normal text-muted-foreground">{t("days", lang)}</span></div>
            </div>
            <div className="rounded-lg bg-orange-50 p-2 text-orange-600 dark:bg-orange-950/30 dark:text-orange-400"><Flame className="h-4 w-4" /></div>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={Math.min(100, (study.wordsToday / Math.max(1, study.goal)) * 100)} className="h-1.5" />
            <p className="text-xs text-muted-foreground">{study.wordsToday} / {study.goal} {t("wordsToday", lang)}</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border bg-card shadow-none transition-colors hover:border-indigo-200/80 dark:hover:border-indigo-900/50">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
            <div className="space-y-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">{lang === "id" ? "Target & Skor" : "Goal & score"}</CardTitle>
              <div className="text-3xl font-semibold tracking-tight">{study.targetBand}</div>
            </div>
            <div className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Target className="h-4 w-4" /></div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{lang === "id" ? "Skor sekarang" : "Current score"}</span>
              <span className="font-medium text-foreground">{currentBand ?? "—"}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{t("dailyGoal", lang)}</span>
              <span className="font-medium text-foreground">{study.goal} {t("words", lang).toLowerCase()}</span>
            </div>
            <Button size="sm" variant="ghost" asChild className="h-8 px-0 text-indigo-600 hover:bg-transparent hover:text-indigo-700 dark:text-indigo-400"><Link href="/dashboard/settings/account#study-plan">{t("editGoal", lang)} <ChevronRight className="ml-1 h-3.5 w-3.5" /></Link></Button>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border bg-card shadow-none transition-colors hover:border-indigo-200/80 dark:hover:border-indigo-900/50">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
            <div className="space-y-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("examCountdown", lang)}</CardTitle>
              <div className="text-3xl font-semibold tracking-tight">{study.daysLeft === null ? "—" : Math.max(0, study.daysLeft)} {study.daysLeft !== null && <span className="text-sm font-normal text-muted-foreground">{t("days", lang)}</span>}</div>
            </div>
            <div className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><CalendarClock className="h-4 w-4" /></div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground">{study.daysLeft === null ? t("noExamDate", lang) : (lang === "id" ? "sampai hari ujian" : "until exam day")}</p>
            <Button size="sm" variant="ghost" asChild className="h-8 px-0 text-indigo-600 hover:bg-transparent hover:text-indigo-700 dark:text-indigo-400"><Link href="/dashboard/settings/account#study-plan">{t("setExamDate", lang)} <ChevronRight className="ml-1 h-3.5 w-3.5" /></Link></Button>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border bg-card shadow-none">
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400"><GraduationCap className="h-4 w-4" /></div>
                <CardTitle className="text-base font-semibold">Mr. Campbell</CardTitle>
              </div>
              <p className="text-sm text-muted-foreground">{lang === "id" ? "Rencana belajar IELTS dari kursus Keino Campbell." : "Your IELTS study plan from the Keino Campbell course."}</p>
            </div>
            <Button asChild variant="outline" size="sm"><Link href="/dashboard/mr-campbell">{lang === "id" ? "Buka planner" : "Open planner"} <ChevronRight className="ml-1 h-4 w-4" /></Link></Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">{lang === "id" ? "Hari ini" : "Today"}</span>
                {campbell?.todaySkill && <span className={`rounded-full px-2.5 py-1 font-medium ${skillColor(campbell.todaySkill as any).bg}`}>{campbell.todaySkill}</span>}
                <span className="text-muted-foreground">{campbell?.todayMinutes ?? 0} min</span>
              </div>
              {campbell && campbell.todayTasks.length > 0 ? (
                <div className="space-y-2">
                  {campbell.todayTasks.slice(0, 3).map((task) => (
                    <div key={task.id} className="flex items-start gap-3 rounded-xl border bg-background/40 px-3 py-2.5">
                      <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${task.completed ? "bg-emerald-500" : "bg-slate-300"}`} />
                      <div className="min-w-0">
                        <p className={`text-sm ${task.completed ? "text-muted-foreground line-through" : "text-foreground"}`}>{task.title}</p>
                        <p className="text-xs text-muted-foreground">{task.minutes} min</p>
                      </div>
                    </div>
                  ))}
                  {campbell.todayTasks.length > 3 && <p className="text-xs text-muted-foreground">+{campbell.todayTasks.length - 3} {lang === "id" ? "tugas lagi" : "more tasks"}</p>}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">{lang === "id" ? "Tidak ada tugas hari ini. Buka planner untuk melihat jadwal." : "No tasks for today. Open the planner to see your schedule."}</div>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <div className="rounded-xl border bg-muted/20 p-4">
                <p className="text-xs text-muted-foreground">{lang === "id" ? "Progres rencana" : "Plan progress"}</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight">{campbell?.progressPct ?? 0}%</p>
                <p className="mt-1 text-xs text-muted-foreground">{campbell?.done ?? 0}/{campbell?.total ?? 0} {lang === "id" ? "tugas" : "tasks"}</p>
              </div>
              <div className="rounded-xl border bg-muted/20 p-4">
                <p className="text-xs text-muted-foreground">{lang === "id" ? "Berikutnya" : "Up next"}</p>
                <p className="mt-1 text-sm font-medium leading-5 text-foreground">{campbell?.nextTitle ?? (lang === "id" ? "Belum ada tugas" : "No upcoming task")}</p>
                {campbell?.nextMeta && <p className="mt-1 text-xs text-muted-foreground">{campbell.nextMeta}</p>}
              </div>
              <div className="rounded-xl border bg-muted/20 p-4">
                <p className="text-xs text-muted-foreground">{lang === "id" ? "Streak planner" : "Planner streak"}</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight">{campbell?.streak ?? 0}<span className="ml-1 text-sm font-normal text-muted-foreground">{lang === "id" ? "hari" : "days"}</span></p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <DailyWordsCard onDone={refreshStudy} />

      <Card className="rounded-2xl border bg-card shadow-none">
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-base font-semibold">{lang === "id" ? "Target minggu ini" : "Goals of the week"}</CardTitle>
              <p className="text-sm text-muted-foreground">{lang === "id" ? "Persentase belajar per hari (Senin–Minggu)." : "Your study progress by day (Mon–Sun)."}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-2xl font-semibold tracking-tight text-foreground">{weekPct}<span className="text-base font-normal text-muted-foreground">%</span></p>
              <p className="text-xs text-muted-foreground">{weekDays.filter((d)=>d.percent>=100).length}/7 {lang === "id" ? "hari mencapai target" : "days reached goal"}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={weekPct} className="h-1.5" />
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((d) => (
              <div key={d.key} className={`rounded-lg border px-1 py-3 text-center transition-colors ${d.percent >= 100 ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-950/20" : d.isToday ? "border-indigo-200 bg-indigo-50/50 dark:border-indigo-900/50 dark:bg-indigo-950/20" : "border-transparent bg-muted/40 hover:bg-muted/70"}`}>
                <p className="text-[11px] font-medium text-muted-foreground">{d.label}</p>
                <p className={`mt-1.5 text-sm font-semibold tabular-nums ${d.percent >= 100 ? "text-emerald-700 dark:text-emerald-300" : d.percent > 0 ? "text-foreground" : "text-muted-foreground"}`}>{d.percent}%</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{lang === "id" ? `100% = target harian tercapai (${study.goal} kata). Latihan/lesson juga menambah progres.` : `100% = daily goal reached (${study.goal} words). Practice/lessons also add progress.`}</p>
        </CardContent>
      </Card>

      {activity && <ActivityHeatmap log={activity} />}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-2xl border bg-card shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">{lang === "id" ? "Ringkasan" : "Overview"}</CardTitle>
            <p className="text-sm text-muted-foreground">{lang === "id" ? "Angka penting dari progres belajarmu." : "Key numbers from your progress."}</p>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border bg-muted/20 p-4 transition-colors hover:bg-muted/40">
              <p className="text-xs text-muted-foreground">{t("totalWords", lang)}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">{vocabs.length}</p>
            </div>
            <div className="rounded-xl border bg-muted/20 p-4 transition-colors hover:bg-muted/40">
              <p className="text-xs text-muted-foreground">{lang === "id" ? "Kata hari ini" : "Words today"}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">{study.wordsToday}</p>
            </div>
            <div className="rounded-xl border bg-muted/20 p-4 transition-colors hover:bg-muted/40">
              <p className="text-xs text-muted-foreground">{lang === "id" ? "Streak" : "Streak"}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">{study.streak}<span className="ml-1 text-sm font-normal text-muted-foreground">{t("days", lang)}</span></p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border bg-card shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">{lang === "id" ? "Aksi cepat" : "Quick actions"}</CardTitle>
            <p className="text-sm text-muted-foreground">{lang === "id" ? "Jalan pintas ke hal yang sering dipakai." : "Shortcuts to the things you use most."}</p>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            {[
              { href: "/dashboard/vocab/add", label: t("addNewWord", lang) },
              { href: "/dashboard/practice/reading", label: "Reading" },
              { href: "/dashboard/practice/listening", label: "Listening" },
              { href: "/dashboard/learn/guide", label: lang === "id" ? "Panduan belajar" : "Study guide" },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="group flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm text-foreground transition-colors hover:border-indigo-200 hover:bg-indigo-50/40 dark:hover:border-indigo-900/50 dark:hover:bg-indigo-950/20">
                <span>{item.label}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
