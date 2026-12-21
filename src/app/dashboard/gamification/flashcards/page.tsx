"use client"
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { getDueReviews, updateMastery } from "@/services/vocabService";
import { determineNextReview, sortByPriority } from "@/lib/srs";
import { logActivity } from "@/lib/study-store";
import { speak as sayWord } from "@/lib/speech";
import { Vocabulary } from "@/types";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, CheckCircle, HelpCircle, Volume2, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { GENERIC_DISTRACTORS } from "@/data/genericDistractors";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";


interface QuizData {
    q1: { question: string; options: string[]; answer: string };
    q2: { question: string; answer: string; baseAnswer: string };
    q3: { statement: string; isTrue: boolean };
}

export default function PracticePage() {
    const { user } = useAuth();
    const lang = useLang();
    const router = useRouter();

    // Original State
    const [reviews, setReviews] = useState<Vocabulary[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showAnswer, setShowAnswer] = useState(false);
    const [loading, setLoading] = useState(true);
    const [finished, setFinished] = useState(false);

    // Quiz State
    const [quizMode, setQuizMode] = useState(false);
    const [quizStep, setQuizStep] = useState(0); // 0: MC, 1: Fill, 2: TF
    const [quizData, setQuizData] = useState<QuizData | null>(null);
    const [quizSelection, setQuizSelection] = useState<string | null>(null);
    const [quizFeedback, setQuizFeedback] = useState<"correct" | "wrong" | null>(null);
    const [fillInput, setFillInput] = useState("");
    const [failCount, setFailCount] = useState(0);



    // Effect: Load Data
    useEffect(() => {
        if (user) {
            getDueReviews(user.uid)
                .then(data => {
                    setReviews(sortByPriority(data));
                    setLoading(false);
                })
                .catch((err) => {
                    console.error("Failed to load due reviews:", err);
                    setReviews([]);
                    setLoading(false);
                });
        }
    }, [user]);

    // Navigation Logic
    const nextCard = () => {
        if (currentIndex < reviews.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setShowAnswer(false);
            resetQuizState();
        } else {
            setFinished(true);
        }
    };

    const prevCard = () => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
            setShowAnswer(false);
            resetQuizState();
        }
    };

    const resetQuizState = () => {
        setQuizMode(false);
        setQuizStep(0);
        setQuizData(null);
        setQuizSelection(null);
        setQuizFeedback(null);
        setFillInput("");
        setFailCount(0);
    };

    const speak = (text: string) => sayWord(text);

    // Rating Logic -> Triggers Quiz
    const handleRate = async (rating: "fail" | "hard" | "easy") => {
        const currentWord = reviews[currentIndex];

        // Update SRS
        const { nextDate, mastery, ease, interval, lapses } = determineNextReview(rating, currentWord);
        try {
            await updateMastery(currentWord.id, mastery, nextDate, { ease, interval, lapses });
            if (user) logActivity(user.uid, { words: 1 });
        } catch (err) {
            console.error("Failed to update mastery:", err);
        }

        // Start Mini Quiz
        startQuiz(currentWord);
    };

    // Quiz Logic
    const startQuiz = (word: Vocabulary) => {
        // 1. Distractors for MC - Filter by Same Part of Speech for relevance
        const samePosWords = reviews.filter(w => w.partOfSpeech === word.partOfSpeech && w.id !== word.id);
        const fallbackWords = reviews.filter(w => w.id !== word.id);

        // Prefer same POS, fallback if not enough
        const pool = samePosWords.length >= 3 ? samePosWords : fallbackWords;
        const initialDistractors = pool.sort(() => 0.5 - Math.random()).slice(0, 3).map(w => w.meaning);

        // Fill remaining slots with Generic Distractors based on length matching
        const distractors = [...initialDistractors];

        if (distractors.length < 3) {
            const targetLength = word.meaning.length;

            // Filter generics to match length complexity (Short < 30, Long > 80, Medium in-between)
            const matchedGenerics = GENERIC_DISTRACTORS.filter(d => {
                if (targetLength < 30) return d.length < 40; // Strict short
                if (targetLength > 80) return d.length > 50; // Strict long
                return d.length >= 20 && d.length <= 100; // Medium
            });

            // Fallback to all if match is too small
            const genericPool = matchedGenerics.length > 10 ? matchedGenerics : GENERIC_DISTRACTORS;

            while (distractors.length < 3) {
                const randomGeneric = genericPool[Math.floor(Math.random() * genericPool.length)];
                // Avoid duplicates
                if (!distractors.includes(randomGeneric) && randomGeneric !== word.meaning) {
                    distractors.push(randomGeneric);
                }
            }
        }

        const q1Options = [word.meaning, ...distractors].sort(() => 0.5 - Math.random());

        // 2. Logic for True/False
        const isTrue = Math.random() > 0.5;
        const randomOtherWord = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : null;

        // For False statement, pick a similar-length generic or other word definition
        let falseMeaning = randomOtherWord?.meaning;
        if (!falseMeaning) {
            const targetLength = word.meaning.length;
            const matchedGenerics = GENERIC_DISTRACTORS.filter(d => {
                if (targetLength < 30) return d.length < 40;
                if (targetLength > 80) return d.length > 50;
                return d.length >= 20 && d.length <= 100;
            });
            const genericPool = matchedGenerics.length > 5 ? matchedGenerics : GENERIC_DISTRACTORS;
            falseMeaning = genericPool[Math.floor(Math.random() * genericPool.length)];
        }

        const q3Meaning = isTrue ? word.meaning : (falseMeaning || "Incorrect meaning");

        // SMART MASKING for Q2
        // Try to match word + suffix (e.g. Run -> Running)
        // Escape the word (it may contain symbols) and cope with words saved without an example sentence.
        const safeWord = word.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const maskRegex = new RegExp(`\\b${safeWord}\\w*\\b`, 'gi');
        const context = word.contextUse || "";
        const match = context.match(maskRegex);
        const correctForm = match ? match[0] : word.word; // The actual word from sentence (e.g. "Running")

        setQuizData({
            q1: { question: `What is the meaning of "${word.word}"?`, options: q1Options, answer: word.meaning },
            q2: {
                question: match
                    ? context.replace(maskRegex, "_______")
                    : `_______ = ${word.meaning}`,
                answer: correctForm,
                baseAnswer: word.word
            },
            q3: { statement: `"${word.word}" means "${q3Meaning}"`, isTrue: isTrue }
        });

        setQuizMode(true);
        setQuizStep(0);
        setQuizFeedback(null);
        setFailCount(0);
    };

    const handleQuizOption = (option: string) => {
        if (!quizData || quizFeedback === "correct") return;

        setQuizSelection(option);
        const isCorrect = option === quizData.q1.answer;

        if (isCorrect) {
            setQuizFeedback("correct");
            setTimeout(() => {
                setQuizStep(1);
                setQuizSelection(null);
                setQuizFeedback(null);
                setFailCount(0);
            }, 1000);
        } else {
            const newFailCount = failCount + 1;
            setFailCount(newFailCount);

            if (newFailCount >= 3) {
                setQuizSelection(quizData.q1.answer);
                setQuizFeedback("correct");
                setTimeout(() => {
                    setQuizStep(1);
                    setQuizSelection(null);
                    setQuizFeedback(null);
                    setFailCount(0);
                }, 2000);
            } else {
                setQuizFeedback("wrong");
                setTimeout(() => {
                    setQuizFeedback(null); // Allow retry
                    setQuizSelection(null);
                }, 800);
            }
        }
    };

    const handleFillSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!quizData || quizFeedback === "correct") return;

        const input = fillInput.toLowerCase().trim();
        const correct = quizData.q2.answer.toLowerCase().trim();
        const base = quizData.q2.baseAnswer.toLowerCase().trim();

        // Allow BOTH exact match (e.g. "Running") OR base match (e.g. "Run")
        const isCorrect = input === correct || input === base;

        if (isCorrect) {
            setQuizFeedback("correct");
            setTimeout(() => {
                setQuizStep(2);
                setQuizSelection(null);
                setQuizFeedback(null);
                setFillInput("");
                setFailCount(0);
            }, 1000);
        } else {
            const newFailCount = failCount + 1;
            setFailCount(newFailCount);

            if (newFailCount >= 3) {
                setFillInput(quizData.q2.answer);
                setQuizFeedback("correct");
                setTimeout(() => {
                    setQuizStep(2);
                    setQuizSelection(null);
                    setQuizFeedback(null);
                    setFillInput("");
                    setFailCount(0);
                }, 2000);
            } else {
                setQuizFeedback("wrong");
                setTimeout(() => {
                    setQuizFeedback(null);
                }, 800);
            }
        }
    };

    const handleTF = (choice: boolean) => {
        if (!quizData || quizFeedback === "correct") return;

        setQuizSelection(choice ? "true" : "false");
        const isCorrect = choice === quizData.q3.isTrue;

        if (isCorrect) {
            setQuizFeedback("correct");
            setTimeout(() => {
                nextCard();
            }, 1000);
        } else {
            const newFailCount = failCount + 1;
            setFailCount(newFailCount);

            if (newFailCount >= 3) {
                setQuizSelection(quizData.q3.isTrue ? "true" : "false");
                setQuizFeedback("correct");
                setTimeout(() => {
                    nextCard();
                }, 2000);
            } else {
                setQuizFeedback("wrong");
                setTimeout(() => {
                    setQuizFeedback(null);
                    setQuizSelection(null);
                }, 800);
            }
        }
    };


    // Render States
    const currentWord = reviews[currentIndex];
    // Calculate progress for the progress bar (completed / total)
    // Assuming 'currentIndex' represents the number of cards "active" in session, but technically 'studied' means finished.
    // For this UI, let's use currentIndex as "studied" count for the progress bar visual.
    const progressPercentage = reviews.length ? Math.round((currentIndex / reviews.length) * 100) : 0;

    return (
        <div className="mx-auto w-full max-w-3xl py-2 font-sans text-slate-800 dark:text-foreground sm:py-4">
            <div className="space-y-6">

                {/* 1️⃣ Progress Card */}
                {!loading && !finished && (
                    <div className="bg-white dark:bg-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm border border-slate-100 dark:border-border flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
                        <div className="flex flex-col gap-1 w-full md:w-auto">
                            <h2 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-foreground">{t("yourProgress", lang)}</h2>
                            <p className="text-slate-400 dark:text-muted-foreground text-xs sm:text-sm font-medium">{t("keepItUp", lang)}</p>
                        </div>

                        <div className="w-full md:w-1/2 flex flex-col gap-2">
                            <div className="flex justify-between items-center text-sm font-bold">
                                <span className="text-indigo-600 dark:text-indigo-400">{currentIndex} / {reviews.length} {t("studied", lang)}</span>
                                <span className="text-slate-400 dark:text-muted-foreground">{progressPercentage}% {t("complete", lang)}</span>
                            </div>
                            <div className="h-3 w-full bg-slate-100 dark:bg-muted rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500 ease-out"
                                    style={{ width: `${progressPercentage}%` }}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* 2️⃣ Flashcard Main Area & 3️⃣ Navigation & 4️⃣ Footer */}
                {loading ? (
                    <div className="flex justify-center py-20"><Loader2 className="animate-spin text-indigo-600 h-10 w-10 dark:text-indigo-400" /></div>
                ) : finished ? (
                    <div className="bg-white dark:bg-card rounded-3xl p-12 text-center shadow-lg border border-slate-100 dark:border-border animate-in fade-in slide-in-from-bottom-4">
                        <CheckCircle className="h-24 w-24 text-emerald-500 mx-auto mb-6" />
                        <h2 className="text-3xl font-black text-slate-800 dark:text-foreground mb-2">{t("allCaughtUp", lang)}</h2>
                        <p className="text-slate-500 dark:text-muted-foreground mb-8 text-lg">{t("reviewedAll", lang)}</p>
                        <Button onClick={() => router.push("/dashboard")} className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-8 py-6 text-lg font-bold shadow-xl shadow-indigo-200 dark:shadow-none">
                            {t("backToDashboard", lang)}
                        </Button>
                    </div>
                ) : reviews.length === 0 ? (
                    <div className="bg-white dark:bg-card rounded-3xl p-12 text-center shadow-lg border border-slate-100 dark:border-border">
                        <RefreshCw className="h-20 w-20 text-indigo-200 mx-auto mb-6" />
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-foreground mb-2">{t("noReviewsDue", lang)}</h2>
                        <p className="text-slate-500 dark:text-muted-foreground mb-8">{t("checkBackLater", lang)}</p>
                        <Button onClick={() => router.push("/dashboard/vocab/add")} className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-8">
                            {t("addNewWords", lang)}
                        </Button>
                    </div>
                ) : (
                    <>
                        {/* Main Card Area */}
                        {!quizMode ? (
                            <div className="relative group perspective-1000">
                                <div
                                    className={cn(
                                        "relative w-full bg-white dark:bg-card rounded-2xl sm:rounded-[2rem] shadow-xl shadow-indigo-100/50 dark:shadow-none border border-slate-100 dark:border-border overflow-hidden transition-all duration-500 min-h-[400px] sm:min-h-[500px] flex flex-col",
                                        "hover:shadow-2xl hover:shadow-indigo-200/50 hover:-translate-y-1",
                                        !showAnswer ? "cursor-pointer" : ""
                                    )}
                                    onClick={() => !showAnswer && setShowAnswer(true)}
                                >
                                    {/* Card Content Container */}
                                    <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 md:p-12 text-center relative z-10">

                                        {!showAnswer ? (
                                            /* FRONT OF CARD */
                                            <div className="w-full flex-col flex items-center gap-4 sm:gap-6 animate-in fade-in zoom-in duration-300">
                                                {/* Part of Speech Pill */}
                                                <span className="px-3 sm:px-4 py-1 sm:py-1.5 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-300 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider inline-block mb-2 sm:mb-4">
                                                    {currentWord.partOfSpeech}
                                                </span>

                                                {/* Main Word */}
                                                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 dark:text-foreground tracking-tight mb-2">
                                                    {currentWord.word}
                                                </h1>

                                                {/* Phonetic */}
                                                <p className="text-base sm:text-lg md:text-xl text-slate-400 dark:text-muted-foreground dark:text-muted-foreground font-serif italic mb-4 sm:mb-6 md:mb-8">
                                                    {currentWord.phonetic || `/${currentWord.word.toLowerCase()}/`}
                                                </p>

                                                {/* Pronounce Button */}
                                                <Button
                                                    onClick={(e) => { e.stopPropagation(); speak(currentWord.word); }}
                                                    className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 sm:px-8 py-4 sm:py-6 text-base sm:text-lg font-bold shadow-lg shadow-indigo-200 gap-2 sm:gap-3 transition-transform active:scale-95 dark:shadow-none"
                                                >
                                                    <Volume2 className="w-5 h-5 sm:w-6 sm:h-6" />
                                                    {t("pronounce", lang) ?? "Pronounce"}
                                                </Button>

                                                {/* Helper Text */}
                                                <div
                                                    className="mt-4 sm:mt-6 md:mt-8 text-slate-400 dark:text-muted-foreground text-xs sm:text-sm font-medium flex items-center gap-2 cursor-pointer hover:text-indigo-500 transition-colors"
                                                    onClick={() => setShowAnswer(true)}
                                                >
                                                    <HelpCircle className="w-4 h-4" />
                                                    {t("tapToFlip", lang)}
                                                </div>
                                            </div>
                                        ) : (
                                            /* BACK OF CARD (Definition) */
                                            <div className="w-full h-full flex flex-col justify-between animate-in fade-in slide-in-from-bottom-8 duration-300">
                                                <div className="space-y-4 sm:space-y-6">
                                                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-foreground">{currentWord.word}</h2>

                                                    <div className="bg-indigo-50 dark:bg-indigo-950/20 p-4 sm:p-6 rounded-xl sm:rounded-2xl text-left border border-indigo-100 dark:border-indigo-900/40">
                                                        <p className="text-indigo-900 dark:text-indigo-100 text-base sm:text-lg font-medium leading-relaxed">{currentWord.meaning}</p>
                                                    </div>

                                                    <div className="text-left space-y-4">
                                                        {currentWord.contextUse && (
                                                            <div className="pl-3 sm:pl-4 border-l-2 sm:border-l-4 border-indigo-200 italic text-slate-600 dark:text-muted-foreground text-sm sm:text-base md:text-lg dark:border-indigo-900/60">
                                                                &quot;{currentWord.contextUse}&quot;
                                                            </div>
                                                        )}
                                                        {(currentWord.synonyms?.length ?? 0) > 0 && (
                                                            <div className="flex flex-wrap gap-2 mt-4">
                                                                {(currentWord.synonyms ?? []).map(syn => (
                                                                    <span key={syn} className="px-3 py-1 bg-slate-100 text-slate-600 dark:text-muted-foreground rounded-lg text-xs font-bold uppercase dark:bg-muted">{syn}</span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* RATING ACTIONS - Integrated at bottom of back card */}
                                                <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-slate-100 dark:border-border w-full">
                                                    <Button variant="outline" className="h-auto py-2 sm:py-3 px-1 sm:px-2 border-red-100 dark:border-red-900/40 bg-red-50 dark:bg-red-950/30 text-red-600 hover:bg-red-100 hover:border-red-200 flex flex-col gap-0.5 sm:gap-1 dark:text-red-400 dark:hover:bg-red-900/40 dark:hover:border-red-900/60" onClick={() => handleRate('fail')}>
                                                        <span className="font-black text-base sm:text-lg">1</span>
                                                        <span className="text-[8px] sm:text-[10px] uppercase font-bold tracking-wider">{t("fail", lang)}</span>
                                                    </Button>
                                                    <Button variant="outline" className="h-auto py-2 sm:py-3 px-1 sm:px-2 border-amber-100 dark:border-amber-900/40 bg-amber-50 dark:bg-amber-950/30 text-amber-600 hover:bg-amber-100 hover:border-amber-200 flex flex-col gap-0.5 sm:gap-1 dark:text-amber-400 dark:hover:bg-amber-900/40 dark:hover:border-amber-900/60" onClick={() => handleRate('hard')}>
                                                        <span className="font-black text-base sm:text-lg">2</span>
                                                        <span className="text-[8px] sm:text-[10px] uppercase font-bold tracking-wider">{t("hard", lang)}</span>
                                                    </Button>
                                                    <Button variant="outline" className="h-auto py-2 sm:py-3 px-1 sm:px-2 border-emerald-100 dark:border-emerald-900/40 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 hover:bg-emerald-100 hover:border-emerald-200 flex flex-col gap-0.5 sm:gap-1 dark:text-emerald-400 dark:hover:bg-emerald-900/40 dark:hover:border-emerald-900/60" onClick={() => handleRate('easy')}>
                                                        <span className="font-black text-base sm:text-lg">3</span>
                                                        <span className="text-[8px] sm:text-[10px] uppercase font-bold tracking-wider">{t("easy", lang)}</span>
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Decorative gradients */}
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 -z-10 pointer-events-none" />
                                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-50/50 dark:bg-purple-950/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 -z-10 pointer-events-none" />
                                </div>

                                {/* 3️⃣ Navigation Controls (Bottom of Card Container) */}
                                <div className="flex items-center justify-between mt-6 sm:mt-8 px-2 sm:px-4">
                                    <Button
                                        variant="outline"
                                        onClick={prevCard}
                                        disabled={currentIndex === 0}
                                        className="rounded-full border-slate-200 dark:border-border text-slate-500 dark:text-muted-foreground dark:text-muted-foreground hover:text-indigo-600 hover:border-indigo-200 w-10 h-10 sm:w-12 sm:h-12 p-0 dark:hover:text-indigo-400 dark:hover:border-indigo-900/60"
                                    >
                                        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </Button>

                                    <span className="text-slate-400 dark:text-muted-foreground font-bold text-xs sm:text-sm uppercase tracking-wider sm:tracking-widest">
                                        {currentIndex + 1} / {reviews.length}
                                    </span>

                                    <Button
                                        onClick={nextCard}
                                        disabled={currentIndex === reviews.length - 1} // Can't go past last card without finishing/rating? 
                                        // Actually, if they haven't rated, nextCard is just browsing. 
                                        // Wait, 'nextCard' logic in this file increments index. 
                                        // The user might want to SKIP rating? 
                                        // For now, let's allow navigation.
                                        className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-white w-10 h-10 sm:w-12 sm:h-12 p-0 shadow-lg shadow-indigo-200 dark:shadow-none"
                                    >
                                        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            /* QUIZ MODE - Keep existing logic but revamp container style lightly for consistency? */
                            /* We can wrap the quiz card in the same container style */
                            <div className="relative w-full bg-white dark:bg-card rounded-[2rem] shadow-xl shadow-indigo-100/50 dark:shadow-none border border-slate-100 dark:border-border overflow-hidden min-h-[500px] flex flex-col animate-in zoom-in duration-300">
                                <div className="p-8 md:p-12 w-full max-w-xl mx-auto flex flex-col items-center justify-center flex-1">
                                    {/* Quiz Header */}
                                    <div className="text-center space-y-2 mb-8">
                                        <span className="uppercase text-xs font-bold text-indigo-500 tracking-widest bg-indigo-50 px-3 py-1 rounded-full dark:bg-indigo-950/40">
{t("question", lang)} • {quizStep + 1}/3
                                        </span>
                                        <h3 className="text-2xl font-black text-slate-800 dark:text-foreground tracking-tight mt-4">
                                            {quizStep === 0 && t("whatDoesItMean", lang)}
                                            {quizStep === 1 && t("fillInBlank", lang)}
                                            {quizStep === 2 && t("trueFalse", lang)}
                                        </h3>
                                    </div>

                                    {/* Q1: Multiple Choice */}
                                    {quizStep === 0 && quizData && (
                                        <div className="w-full space-y-6">
                                            <div className="text-center text-3xl font-black text-indigo-600 py-6 dark:text-indigo-400">
                                                &quot;{currentWord.word}&quot;
                                            </div>
                                            <div className="grid gap-3 w-full">
                                                {quizData.q1.options.map((option: string, i: number) => (
                                                    <button
                                                        key={i}
                                                        className={cn(
                                                            "w-full p-4 rounded-xl text-left font-medium transition-all duration-200 border-2",
                                                            "hover:border-indigo-200 hover:bg-indigo-50",
                                                            quizSelection === option && quizFeedback === "correct"
                                                                ? "bg-emerald-50 border-emerald-500 text-emerald-700 hover:bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 dark:hover:bg-emerald-950/40"
                                                                : quizSelection === option && quizFeedback === "wrong"
                                                                    ? "bg-red-50 border-red-500 text-red-700 hover:bg-red-50 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950/40"
                                                                    : "bg-white dark:bg-card border-slate-100 dark:border-border text-slate-600 dark:text-muted-foreground"
                                                        )}
                                                        onClick={() => handleQuizOption(option)}
                                                    >
                                                        {option}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Q2: Fill In Blank */}
                                    {quizStep === 1 && quizData && (
                                        <form onSubmit={handleFillSubmit} className="w-full space-y-8">
                                            <div className="bg-slate-50 dark:bg-muted p-8 rounded-2xl border border-slate-100 dark:border-border text-xl text-slate-700 dark:text-foreground leading-relaxed text-center font-medium">
                                                {quizData.q2.question}
                                            </div>
                                            <div className="space-y-4">
                                                <input
                                                    autoFocus
                                                    type="text"
                                                    value={fillInput}
                                                    onChange={(e) => setFillInput(e.target.value)}
                                                    placeholder={t("typeMissingWord", lang)}
                                                    className={cn(
                                                        "w-full p-5 rounded-xl border-2 border-slate-200 outline-none focus:border-indigo-500 transition-all font-bold text-center text-xl shadow-sm",
                                                        quizFeedback === "correct" && "border-emerald-500 bg-emerald-50 text-emerald-700",
                                                        quizFeedback === "wrong" && "border-red-500 bg-red-50 text-red-700"
                                                    )}
                                                />
                                                <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-14 text-lg rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none">
                                                    {t("check", lang)}
                                                </Button>
                                            </div>
                                        </form>
                                    )}

                                    {/* Q3: True or False */}
                                    {quizStep === 2 && quizData && (
                                        <div className="w-full space-y-8">
                                            <div className="bg-slate-50 dark:bg-muted p-8 rounded-2xl border border-slate-100 dark:border-border text-center flex flex-col items-center justify-center min-h-[160px]">
                                                <p className="text-xl md:text-2xl font-serif italic text-slate-700 dark:text-foreground leading-relaxed">
                                                    &quot;{quizData.q3.statement}&quot;
                                                </p>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <button
                                                    className={cn(
                                                        "h-20 text-xl font-bold rounded-2xl border-2 transition-all duration-200",
                                                        quizSelection === "true" && quizFeedback === "correct"
                                                            ? "bg-emerald-50 border-emerald-500 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                                                            : quizSelection === "true" && quizFeedback === "wrong"
                                                                ? "bg-red-50 border-red-500 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                                                                : "bg-white dark:bg-card border-slate-100 dark:border-border text-slate-700 dark:text-foreground hover:bg-slate-50 dark:hover:bg-muted hover:border-slate-200 dark:hover:border-border"
                                                    )}
                                                    onClick={() => handleTF(true)}
                                                >
                                                    {t("trueLabel", lang)}
                                                </button>
                                                <button
                                                    className={cn(
                                                        "h-20 text-xl font-bold rounded-2xl border-2 transition-all duration-200",
                                                        quizSelection === "false" && quizFeedback === "correct"
                                                            ? "bg-emerald-50 border-emerald-500 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                                                            : quizSelection === "false" && quizFeedback === "wrong"
                                                                ? "bg-red-50 border-red-500 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                                                                : "bg-white dark:bg-card border-slate-100 dark:border-border text-slate-700 dark:text-foreground hover:bg-slate-50 dark:hover:bg-muted hover:border-slate-200 dark:hover:border-border"
                                                    )}
                                                    onClick={() => handleTF(false)}
                                                >
                                                    {t("falseLabel", lang)}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* 4️⃣ Footer Hint Section */}
                        <div className="mt-6 sm:mt-8 bg-slate-100/50 rounded-xl sm:rounded-2xl p-3 sm:p-4 text-center border border-slate-200/50 flex items-center justify-center gap-2 text-slate-400 dark:text-muted-foreground text-xs sm:text-sm font-medium dark:bg-muted/50 dark:border-border">
                            <Volume2 className="w-4 h-4 opacity-50" />
                            {t("speakerHint", lang)}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
