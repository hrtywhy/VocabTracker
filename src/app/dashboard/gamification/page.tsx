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
        <div className="min-h-screen bg-[#f0f4f8] dark:bg-background p-4 md:p-8 font-sans">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* Header */}
                <div className="text-center space-y-4 py-8">
                    <h1 className="text-4xl md:text-5xl font-black text-slate-800 dark:text-foreground tracking-tight">
                        {t("chooseChallenge", lang)}
                    </h1>
                    <p className="text-lg text-slate-500 dark:text-muted-foreground font-medium max-w-2xl mx-auto">
                        {t("challengeSubtitle", lang)}
                    </p>
                </div>

                {/* Grid */}
                <div className="grid md:grid-cols-3 gap-6">
                    {challenges.map((challenge, idx) => (
                        <Card key={idx} className="relative overflow-hidden border-2 border-transparent hover:border-indigo-100 transition-all duration-300 hover:shadow-xl group bg-white dark:bg-card">
                            <div className="p-6 md:p-8 space-y-6">
                                {/* Icon & Title */}
                                <div className="space-y-4">
                                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", challenge.bg)}>
                                        <challenge.icon className={cn("h-7 w-7", challenge.color)} />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold text-slate-800 dark:text-foreground">{challenge.title}</h3>
                                        <p className="text-slate-500 dark:text-muted-foreground text-sm font-medium mt-1">{challenge.description}</p>
                                    </div>
                                </div>

                                {/* Stats */}
                                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-border">
                                    {challenge.stats.map((stat, i) => (
                                        <div key={i} className="flex justify-between items-center text-sm">
                                            <span className="text-slate-400 dark:text-muted-foreground font-medium flex items-center gap-2">
                                                {i === 0 ? <HelpCircle className="h-4 w-4" /> : <Timer className="h-4 w-4" />}
                                                {stat.label}:
                                            </span>
                                            <span className="font-bold text-slate-700 dark:text-foreground">{stat.value}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Action */}
                                <Link
                                    href={challenge.href}
                                    className={cn(buttonVariants({ variant: "default" }), "w-full bg-slate-900 dark:bg-primary hover:bg-indigo-600 text-white font-bold h-12 rounded-xl transition-colors group-hover:shadow-lg group-hover:shadow-indigo-200 cursor-pointer")}
                                >
                                    {t("startQuiz", lang)} <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </div>

                            {/* Hover Gradient Effect */}
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/0 to-indigo-50/0 group-hover:from-indigo-50/50 dark:from-indigo-950/20 group-hover:to-transparent pointer-events-none transition-all duration-500" />
                        </Card>
                    ))}
                </div>

            </div>
        </div>
    );
}
