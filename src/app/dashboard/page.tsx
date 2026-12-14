"use client"
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { getVocabularies } from "@/services/vocabService";
import { Vocabulary } from "@/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";


import { Book, Clock, Flame, Target, TrendingUp, CalendarClock } from "lucide-react";
import Link from "next/link";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { Skeleton } from "@/components/ui/skeleton"
import { VocabDataTable } from "@/components/vocab-data-table";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { getActivity, getDaysToExam, getPlan, getStreak, getWordsToday, type ActivityLog } from "@/lib/study-store";
import { ActivityHeatmap } from "@/components/study/activity-heatmap";
import { DailyWordsCard } from "@/components/study/daily-words-card";

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const lang = useLang();
  const router = useRouter();
  const [vocabs, setVocabs] = useState<Vocabulary[]>([]);
  const [loading, setLoading] = useState(true);
  const [study, setStudy] = useState<{
    streak: number;
    wordsToday: number;
    goal: number;
    due: number;
    daysLeft: number | null;
    targetBand: string;
  }>({ streak: 0, wordsToday: 0, goal: 10, due: 0, daysLeft: null, targetBand: "6.5" });
  const [activity, setActivity] = useState<ActivityLog | null>(null);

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
  };

  useEffect(() => {
    refreshStudy();
  }, [user, vocabs]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      const fetchData = async () => {
        try {
          const all = await getVocabularies(user.uid);
          setVocabs(all);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [user, authLoading, router]);

  if (authLoading || (!user && loading)) {
    return (
      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
        <div className="grid auto-rows-min gap-4 md:grid-cols-3">
          <div className="bg-muted/50 aspect-video rounded-xl" />
          <div className="bg-muted/50 aspect-video rounded-xl" />
          <div className="bg-muted/50 aspect-video rounded-xl" />
        </div>
        <div className="bg-muted/50 min-h-[100vh] flex-1 rounded-xl md:min-h-min" />
      </div>
    )
  }

  // Get current week of the month (1-4)
  const getCurrentWeek = () => {
    const now = new Date();
    const dayOfMonth = now.getDate();
    return Math.ceil(dayOfMonth / 7);
  };

  // Calculate words added per week this month
  const getWeeklyData = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Initialize weeks with 0
    const weekData = [
      { week: "W1", words: 0 },
      { week: "W2", words: 0 },
      { week: "W3", words: 0 },
      { week: "W4", words: 0 },
    ];

    // Count words per week
    vocabs.forEach(vocab => {
      if (vocab.createdAt) {
        const createdDate = vocab.createdAt.toDate();
        const createdMonth = createdDate.getMonth();
        const createdYear = createdDate.getFullYear();

        // Only count words from current month
        if (createdMonth === currentMonth && createdYear === currentYear) {
          const dayOfMonth = createdDate.getDate();
          const weekIndex = Math.ceil(dayOfMonth / 7) - 1; // 0-indexed

          if (weekIndex >= 0 && weekIndex < 4) {
            weekData[weekIndex].words++;
          }
        }
      }
    });

    return weekData;
  };

  const currentWeek = getCurrentWeek();
  const weeklyData = getWeeklyData();

  return (
    <div className="flex flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("dashboard", lang)}</h1>
        <p className="text-sm text-muted-foreground">{t("dashboardSubtitle", lang)}</p>
      </div>
      {/* Today: review queue, streak, exam countdown */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card className="bg-muted/50 rounded-xl border-0 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("reviewToday", lang)}</CardTitle>
            <Book className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold">{study.due}</div>
            <p className="text-xs text-muted-foreground">{study.due === 0 ? t("noReviewsDue", lang) : t("wordsDueToday", lang)}</p>
            <Button size="sm" asChild className="bg-indigo-600 hover:bg-indigo-700">
              <Link href="/dashboard/review">{study.due === 0 ? t("openReview", lang) : t("startReview", lang)}</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-muted/50 rounded-xl border-0 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("streak", lang)}</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold">
              {study.streak} <span className="text-sm font-normal text-muted-foreground">{t("days", lang)}</span>
            </div>
            <div className="space-y-1">
              <Progress value={Math.min(100, (study.wordsToday / Math.max(1, study.goal)) * 100)} />
              <p className="text-xs text-muted-foreground">
                {study.wordsToday} / {study.goal} {t("wordsToday", lang)}
              </p>
            </div>
            <Button size="sm" variant="outline" asChild>
              <Link href="/dashboard/settings/study-plan">{t("editGoal", lang)}</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-muted/50 rounded-xl border-0 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("examCountdown", lang)}</CardTitle>
            <CalendarClock className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent className="space-y-3">
            {study.daysLeft === null ? (
              <p className="text-sm text-muted-foreground">{t("noExamDate", lang)}</p>
            ) : (
              <>
                <div className="text-3xl font-bold">
                  {Math.max(0, study.daysLeft)} <span className="text-sm font-normal text-muted-foreground">{t("days", lang)}</span>
                </div>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Target className="h-3 w-3" /> {t("targetBand", lang)} {study.targetBand}
                </p>
              </>
            )}
            <Button size="sm" variant="outline" asChild>
              <Link href="/dashboard/settings/study-plan">{t("setExamDate", lang)}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <DailyWordsCard onDone={refreshStudy} />

      {activity && <ActivityHeatmap log={activity} />}

      {/* Responsive grid: 1 column on mobile, 3 columns on desktop */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {/* Stat 1: Total Words Learned */}
        <Card className="bg-muted/50 rounded-xl flex flex-col justify-between border-0 shadow-none min-h-[140px]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("totalWords", lang)}</CardTitle>
            <Book className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl sm:text-4xl font-bold">{vocabs.length}</div>
            <p className="text-xs text-muted-foreground mt-2">{t("wordsInLibrary", lang)}</p>
          </CardContent>
        </Card>

        {/* Stat 2: Weekly Progress Bar Chart */}
        <Card className="bg-muted/50 rounded-xl flex flex-col justify-between border-0 shadow-none min-h-[140px] sm:col-span-2 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("weeklyProgress", lang)}</CardTitle>
            <TrendingUp className="h-4 w-4 text-sky-500" />
          </CardHeader>
          <CardContent>
            <div className="h-20 sm:h-24">
              <ChartContainer
                config={{
                  words: {
                    label: "Words",
                    color: "hsl(200, 100%, 50%)", // Sky blue
                  },
                }}
                className="h-full w-full"
              >
                <BarChart
                  accessibilityLayer
                  data={weeklyData}
                  margin={{ top: 5, right: 0, left: 0, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.3} />
                  <XAxis
                    dataKey="week"
                    tickLine={false}
                    tickMargin={6}
                    axisLine={false}
                    tick={{ fontSize: 10 }}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Bar dataKey="words" fill="var(--color-words)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </div>
            <p className="text-xs text-muted-foreground mt-2">{t("currentlyWeek", lang)} {currentWeek}</p>
          </CardContent>
        </Card>

        {/* Stat 3: Words Reviewed */}
        <Card className="bg-muted/50 rounded-xl flex flex-col justify-between border-0 shadow-none min-h-[140px]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("wordsReviewed", lang)}</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl sm:text-4xl font-bold">
              {vocabs.filter(v => v.reviewCount > 0).length}
            </div>
            <p className="text-xs text-muted-foreground mt-2">{t("wordsPracticed", lang)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Vocabulary Bank Section - Responsive */}
      <div className="bg-muted/50 min-h-[50vh] flex-1 rounded-xl md:min-h-min p-4 sm:p-6 border-0 shadow-none">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-semibold tracking-tight">{t("vocabularyBank", lang)}</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">{t("vocabularyBankDesc", lang)}</p>
          </div>
        </div>
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="min-w-full inline-block align-middle">
              {vocabs.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                  <p>{t("noWordsYet", lang)}</p>
                  <Link href="/dashboard/vocab/add" className="mt-4"><Button>{t("addFirstWord", lang)}</Button></Link>
                </div>
              ) : (
                <VocabDataTable data={vocabs} />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
