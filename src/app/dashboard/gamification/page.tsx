"use client";

import React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Timer, HelpCircle, Layers, Sparkles, ArrowRight, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";



export default function GamificationPage() {
    const lang = useLang();
    const challenges = [
      { title: t("flashcards", lang), description: t("flashcards.desc", lang), icon: BookOpen, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-950/30", href: "/dashboard/gamification/flashcards", stats: [{ label: t("questions", lang), value: "-" }, { label: t("timeLimit", lang), value: "-" }] },
      { title: t("matching", lang), description: t("matching.desc", lang), icon: Layers, color: "text-indigo-500", bg: "bg-indigo-50 dark:bg-indigo-950/30", href: "/dashboard/gamification/matching", stats: [{ label: t("questions", lang), value: "15" }, { label: t("timeLimit", lang), value: "60s" }] },
      { title: t("fillBlanks", lang), description: t("fillBlanks.desc", lang), icon: Sparkles, color: "text-pink-500", bg: "bg-pink-50 dark:bg-pink-950/30", href: "/dashboard/gamification/fill-blanks", stats: [{ label: t("questions", lang), value: "10" }, { label: t("timeLimit", lang), value: "-" }] },
    ];
    return (
        <div className="mx-auto w-full max-w-5xl space-y-6 py-2 sm:py-4">
            {/* Header */}
            <div className="space-y-2 py-2 sm:py-4">
                <h1 className="text-3xl font-black tracking-tight text-slate-800 dark:text-foreground sm:text-4xl">
                    {t("chooseChallenge", lang)}
                </h1>
                <p className="max-w-2xl text-sm font-medium text-slate-500 dark:text-muted-foreground sm:text-base">
                    {t("challengeSubtitle", lang)}
                </p>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
                {challenges.map((challenge, idx) => (
                    <Card key={idx} className="group relative flex h-full flex-col overflow-hidden border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-border dark:bg-card">
                        <div className="flex h-full flex-col p-5 sm:p-6">
                            {/* Icon & Title */}
                            <div className="space-y-4">
                                <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-105", challenge.bg)}>
                                    <challenge.icon className={cn("h-6 w-6", challenge.color)} />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-foreground">{challenge.title}</h3>
                                    <p className="text-sm font-medium text-slate-500 dark:text-muted-foreground min-h-[2.5rem]">{challenge.description}</p>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 dark:border-border">
                                {challenge.stats.map((stat, i) => (
                                    <div key={i} className="flex items-center justify-between gap-3 text-sm">
                                        <span className="flex items-center gap-2 font-medium text-slate-400 dark:text-muted-foreground">
                                            {i === 0 ? <HelpCircle className="h-4 w-4 shrink-0" /> : <Timer className="h-4 w-4 shrink-0" />}
                                            {stat.label}
                                        </span>
                                        <span className="font-semibold text-slate-700 dark:text-foreground tabular-nums">{stat.value}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Action */}
                            <Link
                                href={challenge.href}
                                className={cn(buttonVariants({ variant: "default" }), "mt-6 h-11 w-full rounded-xl bg-slate-900 font-semibold text-white hover:bg-indigo-600 dark:bg-primary dark:text-primary-foreground dark:hover:bg-indigo-500")}
                            >
                                {t("startQuiz", lang)} <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
