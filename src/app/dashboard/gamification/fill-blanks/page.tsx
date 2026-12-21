"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getVocabularies, markMissed } from "@/services/vocabService";
import { logActivity } from "@/lib/study-store";
import { speak } from "@/lib/speech";
import type { Vocabulary } from "@/types";

function escapeRe(x: string) {
    return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Turn saved words with a usable example sentence into gap-fill questions. */
function ownQuestions(words: Vocabulary[]): Question[] {
    const out: Question[] = [];
    for (const w of words) {
        if (!w.contextUse || w.word.includes(" ")) continue;
        const m = new RegExp(`\\b(${escapeRe(w.word)})\\b`, "i").exec(w.contextUse);
        if (!m) continue;
        out.push({
            id: 1000 + out.length,
            vocabId: w.id,
            part1: w.contextUse.slice(0, m.index).trim(),
            part2: w.contextUse.slice(m.index + m[0].length).trim(),
            answer: m[1],
            hint: w.meaning,
        });
        if (out.length >= 8) break;
    }
    return out;
}
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ArrowLeft, CheckCircle2, XCircle, RefreshCcw, HelpCircle, Lightbulb, Volume2 } from "lucide-react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

type Question = {
    id: number;
    vocabId?: string;
    part1: string;
    part2: string;
    answer: string;
    hint: string;
};

const STATIC_QUESTIONS: Question[] = [
    {
        id: 1,
        part1: "Smartphones have become",
        part2: "in modern society; it is hard to find someone without one.",
        answer: "ubiquitous",
        hint: "Existing or being everywhere at the same time"
    },
    {
        id: 2,
        part1: "Fashion trends are often",
        part2: ", changing with every passing season.",
        answer: "ephemeral",
        hint: "Lasting for a very short time"
    },
    {
        id: 3,
        part1: "He cast a",
        part2: "glance at his watch while his boss was speaking.",
        answer: "surreptitious",
        hint: "Kept secret, especially because it would not be approved of"
    },
    {
        id: 4,
        part1: "She lived a",
        part2: "life through the adventures of the characters in her novels.",
        answer: "vicarious",
        hint: "Experienced in the imagination through the feelings or actions of another"
    },
    {
        id: 5,
        part1: "The city street was a",
        part2: "of car horns and shouting pedestrians.",
        answer: "cacophony",
        hint: "A harsh discordance of sound"
    },
    {
        id: 6,
        part1: "After winning the lottery, his mood was positively",
        part2: ".",
        answer: "ebullient",
        hint: "Cheerful and full of energy"
    },
    {
        id: 7,
        part1: "The",
        part2: "waiter bowed low and hurried to fulfill every whim of the customer.",
        answer: "obsequious",
        hint: "Obedient or attentive to an excessive or servile degree"
    },
    {
        id: 8,
        part1: "He has a",
        part2: "for collecting rare stamps from the 19th century.",
        answer: "penchant",
        hint: "A strong or habitual liking for something"
    },
    {
        id: 9,
        part1: "She was",
        part2: "about her personal life during the interview.",
        answer: "reticent",
        hint: "Not revealing one's thoughts or feelings readily"
    },
    {
        id: 10,
        part1: " The politician was surrounded by",
        part2: "s who constantly flattered him to get favors.",
        answer: "sycophant",
        hint: "A person who acts obsequiously toward someone in order to gain advantage"
    }
];

export default function FillBlanksPage() {
    const lang = useLang();
    const { user } = useAuth();
    const [QUESTIONS, setQuestions] = useState<Question[]>(STATIC_QUESTIONS);
    const [ownCount, setOwnCount] = useState(0);

    useEffect(() => {
        if (!user) return;
        getVocabularies(user.uid).then((words) => {
            const due = [...words].sort((a, b) => (a.mastery === "mastered" ? 1 : 0) - (b.mastery === "mastered" ? 1 : 0));
            const own = ownQuestions(due);
            setOwnCount(own.length);
            setQuestions([...own, ...STATIC_QUESTIONS].slice(0, Math.max(10, own.length)));
        }).catch(() => undefined);
    }, [user]);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [submitted, setSubmitted] = useState(false);
    const [score, setScore] = useState(0);
    const [hintsVisible, setHintsVisible] = useState<Record<number, boolean>>({});

    const toggleHint = (id: number) => {
        setHintsVisible(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const handleInputChange = (id: number, value: string) => {
        setAnswers(prev => ({ ...prev, [id]: value }));
        // Reset submitted state if user edits? Maybe no, let them just edit.
        // If they edit after submitted, we should probably clear the validation styling until they submit again?
        // For simplicity, let's keep it simple: once submitted, they can see results. 
        // If they want to try again, they reset.
        if (submitted) {
            setSubmitted(false);
            setScore(0);
        }
    };

    const checkAnswers = () => {
        let newScore = 0;
        QUESTIONS.forEach(q => {
            const userAns = (answers[q.id] || "").trim().toLowerCase();
            if (userAns === q.answer.toLowerCase()) {
                newScore++;
            } else if (q.vocabId) {
                // Missed one of your own words: bring it back in today's review.
                markMissed(q.vocabId).catch(() => undefined);
            }
        });
        setScore(newScore);
        if (!submitted && user) logActivity(user.uid, { practice: 1 });
        setSubmitted(true);

        if (newScore === QUESTIONS.length) {
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#4ade80', '#60a5fa', '#f472b6']
            });
        }
    };

    const resetGame = () => {
        setAnswers({});
        setSubmitted(false);
        setScore(0);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const allFilled = QUESTIONS.every(q => (answers[q.id] || "").trim().length > 0);

    return (
        <div className="mx-auto w-full max-w-3xl py-2 font-sans sm:py-4">
            <div className="space-y-6">

                {/* Header Box */}
                <div className="bg-white dark:bg-card rounded-3xl p-5 sm:p-6 shadow-sm border border-indigo-50 dark:border-border flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">

                    {/* Decor Background */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 dark:bg-indigo-950/20 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50 blur-3xl pointer-events-none"></div>

                    {/* Left: Title & Info */}
                    <div className="flex items-center gap-6 z-10 w-full md:w-auto">
                        <Link href="/dashboard/gamification" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "rounded-full hover:bg-slate-100 dark:hover:bg-muted h-10 w-10 text-slate-500 dark:text-muted-foreground")} aria-label={lang === "id" ? "Kembali ke Games" : "Back to games"}>
                            <ArrowLeft className="h-6 w-6" />
                        </Link>
                        <div className="text-center md:text-left">
                            <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                                <span className="bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                                    {t("band9", lang)}
                                </span>
                            </div>

                            <h1 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-foreground tracking-tight">
                                {t("vocabMasteryFill", lang)}
                            </h1>
                            <p className="text-slate-500 dark:text-muted-foreground mt-1 font-medium text-sm">{t("completeSentences", lang)}</p>
                            {ownCount > 0 && (
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {lang === "id" ? `${ownCount} soal dari kata Anda sendiri. Yang salah masuk ke Review hari ini.` : `${ownCount} from your own words. Misses go into today's review.`}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Right: Score */}
                    <div className="flex items-center justify-center gap-4 z-10">
                        <div className="flex items-center justify-center w-20 h-20 rounded-full bg-indigo-50 border-2 border-indigo-100 relative dark:bg-indigo-950/40 dark:border-indigo-900/60">
                            <div className="flex flex-col items-center">
                                <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase leading-none mb-1">{t("score", lang)}</span>
                                <span className={cn("text-2xl font-black leading-none", score === QUESTIONS.length ? "text-green-600 dark:text-green-400" : "text-indigo-600 dark:text-indigo-400")}>
                                    {score}/{QUESTIONS.length}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Instructions */}
                <Card className="p-6 bg-indigo-600 text-white shadow-xl shadow-indigo-200 overflow-hidden relative border-none dark:shadow-none">
                    <div className="relative z-10">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-2">
                            <HelpCircle className="h-5 w-5 opacity-80" />
                            {t("howToPlay", lang)}
                        </h2>
                        <p className="opacity-90 leading-relaxed">
                            {t("fillBlanksHow", lang)}
                        </p>
                    </div>
                    <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-white/10 to-transparent pointer-events-none" />
                    <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-500 rounded-full blur-3xl opacity-50 pointer-events-none" />
                </Card>

                {/* Questions List */}
                <div className="space-y-4">
                    {QUESTIONS.map((q) => {
                        const userAnswer = answers[q.id] || "";
                        const isCorrect = submitted && userAnswer.trim().toLowerCase() === q.answer.toLowerCase();
                        const isWrong = submitted && !isCorrect;

                        return (
                            <Card
                                key={q.id}
                                className={cn(
                                    "p-6 transition-all duration-300 border-2",
                                    isCorrect ? "border-green-400 bg-green-50/50 dark:bg-green-950/40" :
                                        isWrong ? "border-red-200 bg-red-50/50 dark:border-red-900/60 dark:bg-red-950/40" :
                                            "border-transparent hover:border-indigo-100 hover:shadow-md"
                                )}
                            >
                                <div className="flex flex-col gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className={cn(
                                            "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm",
                                            isCorrect ? "bg-green-500 text-white" :
                                                isWrong ? "bg-red-500 text-white" :
                                                    "bg-indigo-100 text-indigo-600"
                                        )}>
                                            {q.id}
                                        </div>
                                        <div className="flex-grow space-y-3">
                                            <div className="text-lg text-slate-700 dark:text-foreground leading-relaxed font-medium">
                                                {q.part1}
                                                <div className="inline-block mx-2 relative min-w-[120px]">
                                                    <Input
                                                        type="text"
                                                        value={userAnswer}
                                                        onChange={(e) => handleInputChange(q.id, e.target.value)}
                                                        className={cn(
                                                            "h-8 border-0 border-b-2 rounded-none px-1 py-0 focus-visible:ring-0 text-center font-bold bg-transparent transition-colors w-full",
                                                            isCorrect ? "border-green-500 text-green-700 pointer-events-none dark:text-green-400" :
                                                                isWrong ? "border-red-400 text-red-600 dark:text-red-400" :
                                                                    "border-slate-300 dark:border-border focus:border-indigo-500 text-indigo-900 dark:text-foreground placeholder:text-slate-300"
                                                        )}
                                                        placeholder={t("typeHere", lang)}
                                                        autoComplete="off"
                                                    />
                                                </div>
                                                {q.part2}
                                            </div>

                                            {/* Hint Toggle */}
                                            <div className="mt-2 text-sm">
                                                {!hintsVisible[q.id] ? (
                                                    <button
                                                        onClick={() => toggleHint(q.id)}
                                                        className="text-indigo-500 hover:text-indigo-600 font-semibold flex items-center gap-1.5 transition-colors focus:outline-none dark:hover:text-indigo-400"
                                                    >
                                                        <Lightbulb className="h-4 w-4" /> {t("hint", lang)}
                                                    </button>
                                                ) : (
                                                    <div className="text-slate-500 dark:text-muted-foreground italic flex items-start gap-2 bg-indigo-50/50 p-2 rounded-lg animate-in fade-in slide-in-from-top-1 dark:bg-indigo-950/40">
                                                        <Lightbulb className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                                                        <span>{lang === "id" ? "Petunjuk" : "Hint"}: {q.hint}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Logic Feedback */}
                                            {submitted && (
                                                <div className="animate-in fade-in slide-in-from-top-2 pt-2 space-y-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => speak(`${q.part1} ${q.answer} ${q.part2}`)}
                                                        className="flex items-center gap-1.5 text-sm font-semibold text-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                                                    >
                                                        <Volume2 className="h-4 w-4" /> {lang === "id" ? "Dengarkan kalimat" : "Hear the sentence"}
                                                    </button>
                                                    {isCorrect && (
                                                        <div className="flex items-center gap-2 text-green-600 font-bold text-sm dark:text-green-400">
                                                            <CheckCircle2 className="h-4 w-4" />
                                                            {lang === "id" ? "Benar!" : "Correct!"}
                                                        </div>
                                                    )}
                                                    {isWrong && (
                                                        <div className="flex flex-col gap-1 items-start">
                                                            <div className="flex items-center gap-2 text-red-500 font-bold text-sm">
                                                                <XCircle className="h-4 w-4" />
                                                                Incorrect
                                                            </div>
                                                            <div className="text-sm text-slate-600 dark:text-muted-foreground font-medium bg-white/50 dark:bg-muted/50 px-2 py-1 rounded-md border border-slate-100 dark:border-border inline-block">
                                                                ✅ Correct answer: <span className="font-bold text-green-600 dark:text-green-400">{q.answer}</span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>

                {/* Footer Action */}
                <div className="sticky bottom-6 z-20 flex justify-center">
                    {!submitted ? (
                        <Button
                            size="lg"
                            className={cn(
                                "w-full max-w-md h-14 text-lg font-bold shadow-xl transition-all",
                                allFilled
                                    ? "bg-indigo-600 hover:bg-indigo-700 hover:scale-105"
                                    : "bg-slate-300 text-slate-500 dark:text-muted-foreground cursor-not-allowed dark:bg-slate-600"
                            )}
                            disabled={!allFilled}
                            onClick={checkAnswers}
                        >
                            {allFilled ? t("checkAnswers", lang) : t("fillAllBlanksShort", lang)}
                        </Button>
                    ) : (
                        <Button
                            size="lg"
                            variant="destructive"
                            className="w-full max-w-md h-14 text-lg font-bold shadow-xl bg-slate-800 hover:bg-slate-900 hover:scale-105"
                            onClick={resetGame}
                        >
                            <RefreshCcw className="mr-2 h-5 w-5" />
                            {t("playAgain", lang)}
                        </Button>
                    )}
                </div>

                <div className="h-20" /> {/* Spacer for bottom button coverage */}
            </div>
        </div>
    );
}
