"use client";

import React from "react";
import Link from "next/link";
import { Timer, HelpCircle, Layers, Sparkles, ArrowRight, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

// Tinted cards with a corner shape, in the same style as the dashboard cards.
const TONES = {
  sky: { card: "bg-sky-50 dark:bg-sky-950/30", shape: "bg-sky-200 dark:bg-sky-800/60 rounded-full -right-8 -top-8 size-28", icon: "bg-sky-100 text-sky-600 dark:bg-sky-900/60 dark:text-sky-300" },
  pink: { card: "bg-pink-50 dark:bg-pink-950/30", shape: "bg-pink-200 dark:bg-pink-800/60 rounded-tl-[2.5rem] rounded-br-[2.5rem] -right-3 -top-3 size-20 rotate-12", icon: "bg-pink-100 text-pink-600 dark:bg-pink-900/60 dark:text-pink-300" },
  indigo: { card: "bg-indigo-50 dark:bg-indigo-950/30", shape: "bg-indigo-200 dark:bg-indigo-800/60 rounded-bl-full -right-1 -top-1 size-24", icon: "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/60 dark:text-indigo-300" },
} as const;

export default function GamificationPage() {
  const lang = useLang();
  const id = lang === "id";
  // Same order as the Games menu in the sidebar.
  const challenges = [
    { title: t("flashcards", lang), description: t("flashcards.desc", lang), icon: BookOpen, tone: TONES.sky, href: "/dashboard/gamification/flashcards", stats: [id ? "Kata yang jatuh tempo" : "Your due words", id ? "Tanpa batas" : "No limit"] },
    { title: t("fillBlanks", lang), description: t("fillBlanks.desc", lang), icon: Sparkles, tone: TONES.pink, href: "/dashboard/gamification/fill-blanks", stats: ["10", id ? "Tanpa batas" : "No limit"] },
    { title: t("matching", lang), description: t("matching.desc", lang), icon: Layers, tone: TONES.indigo, href: "/dashboard/gamification/matching", stats: ["12", "60s"] },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 py-2 sm:py-4">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t("chooseChallenge", lang)}</h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">{t("challengeSubtitle", lang)}</p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {challenges.map((c) => (
          <article
            key={c.href}
            className={cn("group relative flex h-full flex-col overflow-hidden rounded-3xl p-6 transition-all hover:-translate-y-0.5 hover:shadow-md", c.tone.card)}
          >
            <span className={cn("pointer-events-none absolute", c.tone.shape)} aria-hidden />
            <div className="relative flex flex-1 flex-col">
              <div className={cn("flex size-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-105", c.tone.icon)}>
                <c.icon className="size-6" aria-hidden />
              </div>
              <h2 className="mt-4 text-xl font-semibold tracking-tight">{c.title}</h2>
              <p className="mb-5 mt-1 text-sm text-muted-foreground">{c.description}</p>

              <dl className="mt-auto space-y-2 border-t border-foreground/10 pt-4 text-sm">
                {[t("questions", lang), t("timeLimit", lang)].map((label, i) => (
                  <div key={label} className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      {i === 0 ? <HelpCircle className="size-4 shrink-0" aria-hidden /> : <Timer className="size-4 shrink-0" aria-hidden />}
                      {label}
                    </dt>
                    <dd className="font-semibold tabular-nums">{c.stats[i]}</dd>
                  </div>
                ))}
              </dl>

              <Link
                href={c.href}
                className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-foreground font-semibold text-background transition-opacity hover:opacity-90"
              >
                {t("startQuiz", lang)} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
