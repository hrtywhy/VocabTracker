"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Clock, Lightbulb } from "lucide-react";
import { learnLessons } from "@/content/ielts";
import { getCompletedLessons, toggleLesson } from "@/lib/study-store";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { LearnNav } from "@/components/learn/learn-nav";

const PRACTICE_LINK: Record<string, { href: string; key: "practiceReading" | "practiceListening" | "practiceWriting" | "practiceGrammar" }> = {
  format: { href: "/dashboard/practice/reading", key: "practiceReading" },
  "reading-types": { href: "/dashboard/practice/reading", key: "practiceReading" },
  "listening-traps": { href: "/dashboard/practice/listening", key: "practiceListening" },
  "writing-task2": { href: "/dashboard/practice/writing", key: "practiceWriting" },
  "writing-task1": { href: "/dashboard/practice/writing", key: "practiceWriting" },
  speaking: { href: "/dashboard/mock-test", key: "practiceWriting" },
  cohesion: { href: "/dashboard/practice/grammar", key: "practiceGrammar" },
  "common-errors": { href: "/dashboard/practice/grammar", key: "practiceGrammar" },
};

export default function LearnPage() {
  const lang = useLang();
  const { user } = useAuth();
  const [completed, setCompleted] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (user) setCompleted(getCompletedLessons(user.uid));
  }, [user]);

  // Deep link from the roadmap: /dashboard/learn?lesson=<id>
  useEffect(() => {
    const lesson = new URLSearchParams(window.location.search).get("lesson");
    if (lesson && learnLessons.some((l) => l.id === lesson)) setActiveId(lesson);
  }, []);

  const active = learnLessons.find((l) => l.id === activeId) ?? null;
  const percent = Math.round((completed.length / learnLessons.length) * 100);

  const mark = (id: string) => {
    if (!user) return;
    setCompleted(toggleLesson(user.uid, id));
  };

  if (active) {
    const link = PRACTICE_LINK[active.id];
    const isDone = completed.includes(active.id);
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 pt-0">
        <Button variant="ghost" className="w-fit px-0" onClick={() => setActiveId(null)}>
          <ArrowLeft className="mr-2 h-4 w-4" /> {t("allLessons", lang)}
        </Button>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              <Clock className="mr-1 h-3 w-3" /> {active.minutes} {t("minutes", lang)}
            </Badge>
            {isDone && <Badge className="bg-green-600">{t("completed", lang)}</Badge>}
          </div>
          <h1 className="text-2xl font-bold tracking-tight">{active.title}</h1>
          <p className="text-sm text-muted-foreground">{active.goal}</p>
        </div>

        {active.sections.map((section) => (
          <Card key={section.heading}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{section.heading}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">{section.body}</p>
            </CardContent>
          </Card>
        ))}

        <Card className="border-amber-300/60 bg-amber-50/60 dark:bg-amber-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Lightbulb className="h-4 w-4 text-amber-500" /> {t("examTips", lang)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {active.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-2">
          <Button className={isDone ? "bg-green-600 hover:bg-green-700" : "bg-indigo-600 hover:bg-indigo-700"} onClick={() => mark(active.id)}>
            <CheckCircle2 className="mr-2 h-4 w-4" /> {isDone ? t("completed", lang) : t("markComplete", lang)}
          </Button>
          {link && (
            <Button variant="outline" asChild>
              <Link href={link.href}>
                {t(link.key, lang)} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 pt-0">
      <LearnNav />
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("learn", lang)}</h1>
        <p className="text-sm text-muted-foreground">{t("learnDesc", lang)}</p>
      </div>

      <div className="max-w-sm space-y-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{t("roadmapProgress", lang)}</span>
          <span>
            {completed.length} / {learnLessons.length}
          </span>
        </div>
        <Progress value={percent} />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {learnLessons.map((lesson, index) => {
          const isDone = completed.includes(lesson.id);
          return (
            <button key={lesson.id} onClick={() => setActiveId(lesson.id)} className="text-left">
              <Card className="h-full transition-colors hover:border-indigo-300">
                <CardContent className="flex items-start gap-3 py-4">
                  {isDone ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-500" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground/40" />
                  )}
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      {t("lesson", lang)} {index + 1} · {lesson.minutes} {t("minutes", lang)}
                    </p>
                    <p className="font-medium leading-snug">{lesson.title}</p>
                    <p className="text-sm text-muted-foreground">{lesson.goal}</p>
                  </div>
                </CardContent>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}
