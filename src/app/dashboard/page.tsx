"use client"
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { getVocabularies } from "@/services/vocabService";
import { Vocabulary } from "@/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Brain, CalendarClock, ChevronRight, ClipboardCheck, Clock, Dumbbell, Flame, GraduationCap, Headphones, Mic, PenLine, Target } from "lucide-react";
import Link from "next/link";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { Progress } from "@/components/ui/progress";
import { getActivity, getDaysToExam, getPlan, getScores, getStreak, getWordsToday, type ActivityLog } from "@/lib/study-store";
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
    { href: "/dashboard/practice/reading", icon: BookOpen, label: lang === "id" ? "Latihan Reading" : "Reading practice", tone: "bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300" },
    { href: "/dashboard/practice/listening", icon: Headphones, label: lang === "id" ? "Latihan Listening" : "Listening practice", tone: "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300" },
    { href: "/dashboard/practice/writing", icon: PenLine, label: lang === "id" ? "Latihan Writing" : "Writing practice", tone: "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300" },
    { href: "/dashboard/practice/speaking", icon: Mic, label: lang === "id" ? "Latihan Speaking" : "Speaking practice", tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" },
    { href: "/dashboard/mock-test", icon: ClipboardCheck, label: lang === "id" ? "Ambil Mock Test" : "Take a mock test", tone: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300" },
    { href: "/dashboard/bank", icon: Brain, label: lang === "id" ? "Bank Kata" : "Word bank", tone: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300" },
  ];

  return (
    <div className="flex flex-1 flex-col gap-5">
      <section className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-amber-50 p-5 sm:p-7 dark:border-indigo-950/50 dark:from-indigo-950/30 dark:via-background dark:to-amber-950/10">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Badge className="mb-3 rounded-full bg-white text-indigo-700 hover:bg-white dark:bg-slate-900 dark:text-indigo-300">{lang === "id" ? "Ruang belajar" : "Study space"}</Badge>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {lang === "id" ? `Mau belajar apa hari ini, ${name}?` : `What do you want to learn today, ${name}?`}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {lang === "id" ? "Pilih satu langkah kecil: ulangi kata, latihan skill, atau coba mock test." : "Pick one small step: review words, practice a skill, or try a mock test."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild className="rounded-full bg-indigo-600 hover:bg-indigo-700"><Link href="/dashboard/review">{t("startReview", lang)} <ChevronRight className="ml-1 h-4 w-4" /></Link></Button>
            <Button asChild variant="outline" className="rounded-full"><Link href="/dashboard/learn">{t("learn", lang)}</Link></Button>
            <Button asChild variant="outline" className="rounded-full"><Link href="/dashboard/learn/guide">{lang === "id" ? "Panduan belajar" : "Study guide"}</Link></Button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {actions.map((a) => (
            <Link key={a.href} href={a.href} className="group flex items-center gap-3 rounded-2xl border border-white/80 bg-white/80 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${a.tone}`}>
                <a.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900 dark:text-slate-100">{a.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{lang === "id" ? "Buka" : "Open"}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </section>

      {needsSetup && (
        <Card className="rounded-2xl border-indigo-200 bg-indigo-50/60 dark:border-indigo-900/60 dark:bg-indigo-950/20">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{lang === "id" ? "Atur target belajarmu" : "Set your study goal"}</p>
              <p className="text-sm text-muted-foreground">{lang === "id" ? "Pilih tanggal ujian, target band, dan target harian. Kamu bisa ubah kapan saja." : "Pick your exam date, target band, and daily goal. You can change it anytime."}</p>
            </div>
            <Button asChild className="bg-indigo-600 hover:bg-indigo-700"><Link href="/dashboard/settings/account#study-plan">{lang === "id" ? "Atur sekarang" : "Set it up"}</Link></Button>
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300"><CalendarClock className="h-4 w-4" /></div>
            <div>
              <p className="font-semibold">{lang === "id" ? "Pengingat belajar 35 menit" : "35-minute study reminder"}</p>
              <p className="text-sm text-muted-foreground">{lang === "id" ? "Default jam 14:00. Tambahkan ke Google Calendar atau kirim undangan ke emailmu." : "Default 14:00. Add it to Google Calendar or send an invite to your email."}</p>
            </div>
          </div>
          <Button asChild variant="outline"><Link href="/dashboard/settings/account#study-reminder">{lang === "id" ? "Atur pengingat" : "Set reminder"}</Link></Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("reviewToday", lang)}</CardTitle>
            <BookOpen className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold">{study.due}</div>
            <p className="text-xs text-muted-foreground">{study.due === 0 ? t("noReviewsDue", lang) : t("wordsDueToday", lang)}</p>
            <Button size="sm" asChild className="bg-indigo-600 hover:bg-indigo-700"><Link href="/dashboard/review">{study.due === 0 ? t("openReview", lang) : t("startReview", lang)}</Link></Button>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("streak", lang)}</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold">{study.streak} <span className="text-sm font-normal text-muted-foreground">{t("days", lang)}</span></div>
            <div className="space-y-1">
              <Progress value={Math.min(100, (study.wordsToday / Math.max(1, study.goal)) * 100)} />
              <p className="text-xs text-muted-foreground">{study.wordsToday} / {study.goal} {t("wordsToday", lang)}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{lang === "id" ? "Target & Skor" : "Goal & score"}</CardTitle>
            <Target className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs text-muted-foreground">{t("targetBand", lang)}</p>
                <p className="text-2xl font-bold">{study.targetBand}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">{lang === "id" ? "Skor sekarang" : "Current score"}</p>
                <p className="text-2xl font-bold">{currentBand ?? "—"}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{t("dailyGoal", lang)}: {study.goal} {t("words", lang).toLowerCase()}</p>
            <Button size="sm" variant="outline" asChild><Link href="/dashboard/settings/account#study-plan">{t("editGoal", lang)}</Link></Button>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("examCountdown", lang)}</CardTitle>
            <CalendarClock className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent className="space-y-3">
            {study.daysLeft === null ? (
              <p className="text-sm text-muted-foreground">{t("noExamDate", lang)}</p>
            ) : (
              <div className="text-3xl font-bold">{Math.max(0, study.daysLeft)} <span className="text-sm font-normal text-muted-foreground">{t("days", lang)}</span></div>
            )}
            <Button size="sm" variant="outline" asChild><Link href="/dashboard/settings/account#study-plan">{t("setExamDate", lang)}</Link></Button>
          </CardContent>
        </Card>
      </div>

      <DailyWordsCard onDone={refreshStudy} />

      <Card className="rounded-2xl">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">{lang === "id" ? "Target Minggu Ini" : "Goals of the Week"}</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">{lang === "id" ? "Persentase hari kamu belajar minggu ini (Senin–Minggu)." : "Percent of days you studied this week (Mon–Sun)."}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-indigo-600">{weekPct}%</p>
              <p className="text-xs text-muted-foreground">{weekDays.filter((d)=>d.percent>=100).length}/7 {lang === "id" ? "hari target" : "goal days"}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Progress value={weekPct} />
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((d) => (
              <div key={d.key} className={`rounded-xl border p-2 text-center ${d.percent >= 100 ? "border-emerald-200 bg-emerald-50 dark:border-emerald-900/50 dark:bg-emerald-950/20" : d.isToday ? "border-indigo-200 bg-indigo-50 dark:border-indigo-900/50 dark:bg-indigo-950/20" : "bg-muted/30"}`}>
                <p className="text-[11px] font-medium text-muted-foreground">{d.label}</p>
                <p className={`mt-1 text-sm font-semibold ${d.percent >= 100 ? "text-emerald-700 dark:text-emerald-300" : d.percent > 0 ? "text-indigo-700 dark:text-indigo-300" : "text-foreground"}`}>{d.percent}%</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{lang === "id" ? `100% = target harian tercapai (${study.goal} kata). Latihan/lesson juga menambah progres.` : `100% = daily goal reached (${study.goal} words). Practice/lessons also add progress.`}</p>
        </CardContent>
      </Card>

      {activity && <ActivityHeatmap log={activity} />}

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base">{lang === "id" ? "Progres singkat" : "Quick progress"}</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">{lang === "id" ? "Gambaran belajarmu saat ini." : "A small snapshot of your study."}</p>
            </div>
            <Dumbbell className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-muted/50 p-4">
              <p className="text-xs text-muted-foreground">{t("totalWords", lang)}</p>
              <p className="mt-1 text-2xl font-bold">{vocabs.length}</p>
            </div>
            <div className="rounded-xl bg-muted/50 p-4">
              <p className="text-xs text-muted-foreground">{lang === "id" ? "Kata hari ini" : "Words today"}</p>
              <p className="mt-1 text-2xl font-bold">{study.wordsToday}</p>
            </div>
            <div className="rounded-xl bg-muted/50 p-4">
              <p className="text-xs text-muted-foreground">{lang === "id" ? "Streak" : "Streak"}</p>
              <p className="mt-1 text-2xl font-bold">{study.streak}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base">{lang === "id" ? "Lanjutkan belajar" : "Continue learning"}</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">{lang === "id" ? "Jalur cepat ke fitur yang paling sering dipakai." : "Quick paths to the things you use most."}</p>
            </div>
            <GraduationCap className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent className="grid gap-2">
            {[
              { href: "/dashboard/learn", label: t("learn", lang), icon: GraduationCap },
              { href: "/dashboard/practice", label: t("practice", lang), icon: Dumbbell },
              { href: "/dashboard/mock-test", label: t("mockTest", lang), icon: ClipboardCheck },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium hover:bg-muted/50">
                <span className="flex items-center gap-2"><item.icon className="h-4 w-4 text-muted-foreground" />{item.label}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Clock className="h-3.5 w-3.5" />
        <span>{lang === "id" ? "Tips: sedikit tapi rutin. 10 kata per hari sudah bagus." : "Tip: small and steady wins. 10 words a day is enough."}</span>
      </div>
    </div>
  );
}
