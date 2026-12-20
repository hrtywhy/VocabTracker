"use client";

import React from "react";
import { Vocabulary } from "@/types";
import { cn } from "@/lib/utils";
import { Volume2, CheckCircle2, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { STAGES, stageLabel } from "@/lib/srs";

interface WordCardProps {
    word: Vocabulary;
    onToggleMastery: (id: string, currentMastery: string) => void;
}

export function WordCard({ word, onToggleMastery }: WordCardProps) {
    const lang = useLang();
    const isMastered = word.mastery === "mastered";

    const playAudio = (e: React.MouseEvent) => {
        e.stopPropagation();
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(word.word);
            utterance.lang = 'en-US';
            window.speechSynthesis.speak(utterance);
        }
    };

    const getLevelColor = (level: string) => {
        switch (level) {
            case "A1":
            case "A2":
                return "text-green-700 bg-green-50 border-green-200 hover:bg-green-100";
            case "B1":
            case "B2":
                return "text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100";
            case "C1":
            case "C2":
                return "text-red-700 bg-red-50 border-red-200 hover:bg-red-100";
            default:
                return "text-slate-700 dark:text-foreground bg-slate-50 dark:bg-muted border-slate-200 dark:border-border";
        }
    };

    return (
        <div className={cn(
            "group relative bg-white dark:bg-card rounded-xl border dark:border-border p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col gap-3 h-full",
            isMastered ? "border-emerald-500 bg-emerald-50/30" : "border-slate-200"
        )}>
            {/* Header: Word & Level & Audio */}
            <div className="flex justify-between items-start">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold text-blue-600 hover:underline cursor-pointer tracking-tight">
                            {word.word}
                        </h3>
                        {/* Audio Button */}
                        <button
                            onClick={playAudio}
                            className="p-1.5 rounded-full text-slate-400 dark:text-muted-foreground hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors"
                            title="Play Pronunciation"
                        >
                            <Volume2 className="h-4 w-4" />
                        </button>
                    </div>
                    {/* Part of Speech */}
                    <p className="text-sm text-slate-500 dark:text-muted-foreground italic font-medium">{word.partOfSpeech}</p>
                </div>

                {/* Top Right: Level & Mastery */}
                <div className="flex flex-col items-end gap-2">
                    <Badge variant="outline" className={cn("px-2 py-0.5 text-xs font-bold border rounded-md uppercase tracking-wider", getLevelColor(word.level))}>
                        {word.level}
                    </Badge>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleMastery(word.id, word.mastery);
                        }}
                        className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors",
                            isMastered
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                                : "border-slate-200 bg-white text-slate-500 hover:border-emerald-200 hover:text-emerald-700 dark:border-border dark:bg-card dark:text-muted-foreground"
                        )}
                        title={isMastered ? t("markedKnown", lang) : t("markKnown", lang)}
                        aria-pressed={isMastered}
                    >
                        {isMastered ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                        {isMastered ? t("markedKnown", lang) : t("markKnown", lang)}
                    </button>
                </div>
            </div>

            {/* Meaning */}
            <div className="text-slate-700 dark:text-foreground font-medium leading-relaxed">
                {word.meaning}
            </div>

            {/* Stage: New, Learning, Strong, Mastered */}
            <div className="flex items-center gap-2" aria-label={`${lang === "id" ? "Tahap" : "Stage"}: ${stageLabel(word.mastery, lang)}`}>
                <div className="flex gap-1" aria-hidden>
                    {STAGES.map((st, i) => (
                        <span
                            key={st}
                            className={cn(
                                "h-1.5 w-6 rounded-full",
                                i <= STAGES.indexOf(word.mastery) ? "bg-emerald-500" : "bg-slate-200 dark:bg-muted",
                            )}
                        />
                    ))}
                </div>
                <span className="text-xs text-muted-foreground">{stageLabel(word.mastery, lang)}</span>
            </div>

            {(word.collocations?.length || word.wordForms?.length) ? (
                <div className="space-y-0.5 text-xs text-muted-foreground">
                    {word.collocations && word.collocations.length > 0 && <p>{word.collocations.join(" · ")}</p>}
                    {word.wordForms && word.wordForms.length > 0 && <p>{word.wordForms.join(", ")}</p>}
                </div>
            ) : null}

            {/* Example Sentence */}
            <div className="mt-auto pt-2">
                <div className="p-3 bg-slate-50 dark:bg-muted border border-slate-100 dark:border-border rounded-lg text-sm text-slate-600 dark:text-muted-foreground italic">
                    &quot;{word.contextUse}&quot;
                </div>
            </div>
        </div>
    );
}
