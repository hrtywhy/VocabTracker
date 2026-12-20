"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Headphones, Mic, PenLine, SpellCheck, ArrowRight } from "lucide-react";
import { practiceSets, speakingPrompts } from "@/content/ielts";
import { getScores, type SavedScore } from "@/lib/study-store";
import { BandTrend } from "@/components/study/band-trend";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

export default function PracticePage() {
  const lang = useLang();
  const { user } = useAuth();
  const [scores, setScores] = useState<SavedScore[]>([]);

  useEffect(() => {
    if (user) setScores(getScores(user.uid));
  }, [user]);

  const cards = [
    {
      href: "/dashboard/practice/reading",
      icon: BookOpen,
      title: t("practiceReading", lang),
      desc: t("readingPracticeDesc", lang),
      count: practiceSets.filter((s) => s.skill === "reading").length,
    },
    {
      href: "/dashboard/practice/listening",
      icon: Headphones,
      title: t("practiceListening", lang),
      desc: t("listeningPracticeDesc", lang),
      count: practiceSets.filter((s) => s.skill === "listening").length,
    },
    {
      href: "/dashboard/practice/grammar",
      icon: SpellCheck,
      title: t("practiceGrammar", lang),
      desc: t("grammarPracticeDesc", lang),
      count: practiceSets.filter((s) => s.skill === "grammar").length,
    },
    {
      href: "/dashboard/practice/writing",
      icon: PenLine,
      title: t("practiceWriting", lang),
      desc: t("writingPracticeDesc", lang),
      count: 3,
    },
    {
      href: "/dashboard/practice/speaking",
      icon: Mic,
      title: t("practiceSpeaking", lang),
      desc: t("speakingPracticeDesc", lang),
      count: speakingPrompts.length,
    },
  ];

  return (
    <div className="flex flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("practice", lang)}</h1>
        <p className="text-sm text-muted-foreground">{t("practiceHubDesc", lang)}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((card) => (
          <Link key={card.href} href={card.href}>
            <Card className="h-full transition-colors hover:border-indigo-300">
              <CardContent className="flex items-start gap-4 py-5">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300">
                  <card.icon className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold">{card.title}</h2>
                    <Badge variant="secondary">{card.count} {lang === "id" ? "set" : card.count === 1 ? "set" : "sets"}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{card.desc}</p>
                  <span className="inline-flex items-center text-sm font-medium text-indigo-600 dark:text-indigo-300">
                    {t("startPractice", lang)} <ArrowRight className="ml-1 h-4 w-4" />
                  </span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <BandTrend scores={scores} />

      <div className="mt-2">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{t("recentScores", lang)}</h2>
        {scores.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("noScoresYet", lang)}</p>
        ) : (
          <div className="divide-y rounded-lg border">
            {scores.slice(0, 5).map((s, i) => (
              <div key={`${s.at}-${i}`} className="flex items-center justify-between px-4 py-2 text-sm">
                <div>
                  <p className="font-medium">{s.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(s.at).toLocaleDateString()} · {s.kind}
                  </p>
                </div>
                <span className="font-semibold">
                  {s.score} / {s.total}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
