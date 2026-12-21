"use client";

import React from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import Link from "next/link";
import { RefreshCw, Clock, Volume2, VolumeX, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

interface GameHeaderProps {
    level: number;
    setLevel: (l: number) => void;
    difficulty: string;
    topic: string;
    score: number;
    total: number;
    timeLeft: number;
    audioEnabled: boolean;
    setAudioEnabled: (v: boolean) => void;
    onReset: () => void;
}

export function GameHeader({
    level,
    difficulty,
    topic,
    score,
    total,
    timeLeft,
    audioEnabled,
    setAudioEnabled,
    onReset,
}: GameHeaderProps) {
    const lang = useLang();
    const diffKey = difficulty.toLowerCase() as "easy" | "medium" | "hard";
    const diffLabel = diffKey === "easy" || diffKey === "medium" || diffKey === "hard" ? t(diffKey, lang) : difficulty;

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? "0" : ""}${s}`;
    };

    return (
        <div className="bg-white dark:bg-card rounded-3xl p-5 sm:p-6 shadow-sm border border-indigo-50 dark:border-border flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">

            {/* Decor Background */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50 blur-3xl pointer-events-none dark:bg-indigo-950/40"></div>

            {/* Left: Title & Info */}
            <div className="flex items-center gap-6 z-10 w-full md:w-auto">
                <Link href="/dashboard/gamification" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "rounded-full hover:bg-slate-100 dark:hover:bg-muted h-10 w-10 text-slate-500 dark:text-muted-foreground")} aria-label={lang === "id" ? "Kembali ke Games" : "Back to Games"}>
                    <ArrowLeft className="h-6 w-6" />
                </Link>
                <div className="text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                        <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider dark:bg-indigo-900/40 dark:text-indigo-400">
                            {t("level", lang)} {level}
                        </span>
                        {/* Audio Toggle inline with level or below? Inline helps access. */}
                        <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-muted px-2 py-0.5 rounded-full border border-slate-100 dark:border-border ml-2">
                            {audioEnabled ? <Volume2 className="h-3 w-3 text-indigo-500" /> : <VolumeX className="h-3 w-3 text-slate-400 dark:text-muted-foreground" />}
                            <Switch
                                aria-label={lang === "id" ? "Suara" : "Sound"}
                                checked={audioEnabled}
                                onCheckedChange={setAudioEnabled}
                                className="scale-75 origin-left"
                            />
                        </div>
                    </div>

                    <h1 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-foreground tracking-tight">
                        {t("difficult", lang)} {diffLabel} <span className="text-indigo-400">:</span> {topic}
                    </h1>
                    <p className="text-slate-500 dark:text-muted-foreground mt-1 font-medium text-sm">{t("matchBoardDesc", lang)}</p>
                </div>
            </div>

            {/* Right: Controls & Stats */}
            <div className="flex flex-wrap items-center justify-center gap-4 z-10">

                {/* Timer */}
                <div className={`flex flex-col items-center justify-center w-16 h-16 rounded-2xl border-2 ${timeLeft < 10 ? 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50 text-red-600' : 'bg-white dark:bg-card border-slate-100 dark:border-border text-slate-600 dark:text-muted-foreground'}`}>
                    <Clock className="h-4 w-4 mb-1 opacity-50" />
                    <span className="font-mono font-bold text-sm leading-none">{formatTime(timeLeft)}</span>
                </div>

                {/* Score Circle */}
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-indigo-50 border-2 border-indigo-100 relative dark:bg-indigo-950/40 dark:border-indigo-900/60">
                    <div className="flex flex-col items-center">
                        <span className="text-xs font-bold text-indigo-300 uppercase leading-none">{t("score", lang)}</span>
                        <span className="text-xl font-black text-indigo-600 leading-none dark:text-indigo-400">{score}/{total}</span>
                    </div>
                </div>

                {/* Reset */}
                <Button
                    variant="outline"
                    size="icon"
                    className="rounded-full h-12 w-12 border-2 hover:bg-white dark:hover:bg-muted hover:text-indigo-600 hover:border-indigo-200 transition-all ml-2 dark:hover:text-indigo-400 dark:hover:border-indigo-900/60"
                    onClick={onReset}
                    title={t("resetLevel", lang)}
                >
                    <RefreshCw className="h-5 w-5" />
                </Button>
            </div>
        </div>
    );
}
