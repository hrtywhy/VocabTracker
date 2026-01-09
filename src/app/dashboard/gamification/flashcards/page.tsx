"use client"
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { getDueReviews, updateMastery } from "@/services/vocabService";
import { determineNextReview } from "@/lib/srs";
import { Vocabulary } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Loader2, RefreshCw, CheckCircle, HelpCircle, XCircle, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { GENERIC_DISTRACTORS } from "@/data/genericDistractors";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";


interface QuizData {
    q1: { question: string; options: string[]; answer: string };
    q2: { question: string; answer: string; baseAnswer: string };
    q3: { statement: string; isTrue: boolean };
}

export default function PracticePage() {
    const { user } = useAuth();
    const router = useRouter();

    // Original State
    const [reviews, setReviews] = useState<Vocabulary[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showAnswer, setShowAnswer] = useState(false);
    const [loading, setLoading] = useState(true);
    const [finished, setFinished] = useState(false);
    const [bgImage, setBgImage] = useState("/images/batik-pattern.png");

    // Quiz State
    const [quizMode, setQuizMode] = useState(false);
    const [quizStep, setQuizStep] = useState(0); // 0: MC, 1: Fill, 2: TF
    const [quizData, setQuizData] = useState<QuizData | null>(null);
    const [quizSelection, setQuizSelection] = useState<string | null>(null);
    const [quizFeedback, setQuizFeedback] = useState<"correct" | "wrong" | null>(null);
    const [fillInput, setFillInput] = useState("");
    const [shake, setShake] = useState(false);
    const [failCount, setFailCount] = useState(0);

    // Helpers
    const getRandomBg = () => {
        const images = [
            "/images/batik-pattern.png",
            "/images/batik-pattern-2.png",
            "/images/batik-pattern-3.png",
            "/images/batik-gen-1.png",
            "/images/batik-gen-2.png"
        ];
        return images[Math.floor(Math.random() * images.length)];
    }

    // Effect: Load Data
    useEffect(() => {
        if (user) {
            getDueReviews(user.uid).then(data => {
                setReviews(data);
                setLoading(false);
            });
        }
        setBgImage(getRandomBg());
    }, [user]);

    // Navigation Logic
    const nextCard = () => {
        if (currentIndex < reviews.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setShowAnswer(false);

            // Reset Quiz State
            setQuizMode(false);
            setQuizStep(0);
            setQuizData(null);
            setQuizSelection(null);
            setQuizFeedback(null);
            setFillInput("");
            setFailCount(0);

            setBgImage(getRandomBg());
        } else {
            setFinished(true);
        }
    };

    // Rating Logic -> Triggers Quiz
    const handleRate = async (rating: "fail" | "hard" | "easy") => {
        const currentWord = reviews[currentIndex];

        // Update SRS
        const { nextDate, mastery } = determineNextReview(rating, currentWord);
        await updateMastery(currentWord.id, mastery, currentWord.reviewCount + 1, nextDate);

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
        const maskRegex = new RegExp(`\\b${word.word}\\w*\\b`, 'gi');
        const match = word.contextUse.match(maskRegex);
        const correctForm = match ? match[0] : word.word; // The actual word from sentence (e.g. "Running")

        setQuizData({
            q1: { question: `What is the meaning of "${word.word}"?`, options: q1Options, answer: word.meaning },
            q2: {
                question: word.contextUse.replace(maskRegex, "_______"),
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
                setShake(true);
                setTimeout(() => {
                    setShake(false); // Stop shaking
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
                setShake(true);
                setTimeout(() => {
                    setShake(false);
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
                setShake(true);
                setTimeout(() => {
                    setShake(false);
                    setQuizFeedback(null);
                    setQuizSelection(null);
                }, 800);
            }
        }
    };


    // Render States
    // Common Header Component
    const PracticeHeader = () => (
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-indigo-50 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden mb-8">
            {/* Decor Background */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50 blur-3xl pointer-events-none"></div>

            <div className="flex items-center gap-6 z-10 w-full md:w-auto">
                <Link href="/dashboard/gamification" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "rounded-full hover:bg-slate-100 h-10 w-10 text-slate-500")}>
                    <ArrowLeft className="h-6 w-6" />
                </Link>
                <div className="text-center md:text-left">
                    <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 inline-block">
                        Practice Mode
                    </span>
                    <h1 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">Flashcards</h1>
                    <p className="text-slate-500 mt-1 font-medium text-sm">Daily Challenge</p>
                </div>
            </div>
            <div className="z-10">
                {/* Right side placeholder or stats if needed */}
            </div>
        </div>
    );

    // Render States
    if (loading) return (
        <div className="max-w-xl mx-auto mt-10">
            <PracticeHeader />
            <div className="flex justify-center mt-20"><Loader2 className="animate-spin text-indigo-600" /></div>
        </div>
    );

    if (finished) {
        return (
            <div className="max-w-xl mx-auto mt-10">
                <PracticeHeader />
                <div className="flex flex-col items-center justify-center mt-20 space-y-6 animate-in fade-in zoom-in duration-500">
                    <CheckCircle className="h-20 w-20 text-emerald-500" />
                    <div className="text-center">
                        <h2 className="text-3xl font-bold text-slate-800">All caught up!</h2>
                        <p className="text-slate-500 mt-2">You&apos;ve reviewed all your due words for today.</p>
                    </div>
                    <Button onClick={() => router.push("/dashboard")} className="bg-indigo-600 hover:bg-indigo-700">Back to Dashboard</Button>
                </div>
            </div>
        )
    }

    if (reviews.length === 0) {
        return (
            <div className="max-w-xl mx-auto mt-10">
                <PracticeHeader />
                <div className="flex flex-col items-center justify-center mt-20 space-y-6">
                    <div className="bg-slate-100 p-6 rounded-full"><RefreshCw className="h-10 w-10 text-slate-400" /></div>
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-slate-800">No reviews due</h2>
                        <p className="text-slate-500 mt-2">Great job! Check back later or add new words.</p>
                    </div>
                    <Button onClick={() => router.push("/dashboard/vocab/add")} className="bg-slate-900 text-white">Add New Words</Button>
                </div>
            </div>
        )
    }

    const currentWord = reviews[currentIndex];
    const progress = ((currentIndex) / reviews.length) * 100;

    return (
        <div className="max-w-xl mx-auto space-y-8 mt-10">
            {/* Header */}
            <PracticeHeader />

            {/* Progress Bar */}
            {!quizMode && (
                <div className="space-y-2">
                    <div className="flex justify-between text-sm text-slate-500 font-medium">
                        <span>Daily Progress</span>
                        <span>{currentIndex + 1} / {reviews.length}</span>
                    </div>
                    <Progress value={progress} className="h-2 bg-slate-100" />
                </div>
            )}

            {/* Quiz Mode UI */}
            {quizMode && quizData ? (
                <div className="perspective-1000 h-[500px]">
                    <Card className={cn(
                        "w-full h-full flex flex-col items-center justify-center border-slate-200 shadow-xl bg-white relative overflow-hidden animate-in zoom-in duration-300",
                        shake && "animate-shake border-red-500"
                    )}>
                        <div className="absolute inset-0 pointer-events-none opacity-5 bg-center" style={{ backgroundImage: `url("${bgImage}")`, backgroundSize: 'cover' }} />
                        <CardContent className="w-full p-8 space-y-8 relative z-10">

                            {/* Wrong Answer Overlay */}
                            {shake && (
                                <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/50 backdrop-blur-sm animate-in fade-in zoom-in duration-200">
                                    <XCircle className="w-32 h-32 text-red-500 drop-shadow-2xl" />
                                </div>
                            )}

                            {/* Quiz Header */}
                            <div className="text-center space-y-2">
                                <span className="uppercase text-xs font-bold text-indigo-500 tracking-widest">
                                    Mini Quiz ({quizStep + 1}/3)
                                </span>
                                <h3 className="text-xl font-bold text-slate-800">
                                    {quizStep === 0 && "Choose the correct meaning"}
                                    {quizStep === 1 && "Complete the sentence"}
                                    {quizStep === 2 && "True or False?"}
                                </h3>
                            </div>

                            {/* Q1: Multiple Choice */}
                            {quizStep === 0 && (
                                <div className="space-y-4">
                                    <div className="text-center text-lg font-bold text-slate-700 py-4 bg-slate-50 rounded-xl border border-slate-100">
                                        &quot;{currentWord.word}&quot;
                                    </div>
                                    <div className="grid gap-3">
                                        {quizData.q1.options.map((option: string, i: number) => (
                                            <Button
                                                key={i}
                                                variant="outline"
                                                className={cn(
                                                    "w-full h-auto py-4 text-left justify-start whitespace-normal font-normal",
                                                    quizSelection === option && quizFeedback === "correct" && "bg-emerald-100 border-emerald-500 text-emerald-900 hover:bg-emerald-100",
                                                    quizSelection === option && quizFeedback === "wrong" && "bg-red-100 border-red-500 text-red-900 hover:bg-red-100"
                                                )}
                                                onClick={() => handleQuizOption(option)}
                                            >
                                                {option}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Q2: Fill In Blank */}
                            {quizStep === 1 && (
                                <form onSubmit={handleFillSubmit} className="space-y-6">
                                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 text-lg text-slate-700 leading-relaxed text-center font-medium">
                                        {quizData.q2.question}
                                    </div>
                                    <div className="space-y-4">
                                        <input
                                            autoFocus
                                            type="text"
                                            value={fillInput}
                                            onChange={(e) => setFillInput(e.target.value)}
                                            placeholder="Type the missing word..."
                                            className={cn(
                                                "w-full p-4 rounded-lg border-2 border-slate-200 outline-none focus:border-indigo-500 transition-all font-bold text-center text-lg",
                                                quizFeedback === "correct" && "border-emerald-500 bg-emerald-50 text-emerald-700",
                                                quizFeedback === "wrong" && "border-red-500 bg-red-50 text-red-700"
                                            )}
                                        />
                                        <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12">
                                            Check Answer
                                        </Button>
                                    </div>
                                    {quizFeedback === "wrong" && <p className="text-center text-red-500 text-sm font-bold">Correct answer: {quizData.q2.answer}</p>}
                                </form>
                            )}

                            {/* Q3: True or False */}
                            {quizStep === 2 && (
                                <div className="space-y-6">
                                    <div className="bg-slate-50 p-8 rounded-xl border border-slate-100 text-center space-y-4">
                                        <p className="text-lg text-slate-600 italic">
                                            {quizData.q3.statement}
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <Button
                                            className={cn(
                                                "h-16 text-lg font-bold bg-white border-2 border-slate-200 text-slate-700 hover:bg-slate-50",
                                                quizSelection === "true" && quizFeedback === "correct" && "border-emerald-500 bg-emerald-50 text-emerald-700",
                                                quizSelection === "true" && quizFeedback === "wrong" && "border-red-500 bg-red-50 text-red-700"
                                            )}
                                            onClick={() => handleTF(true)}
                                        >
                                            True
                                        </Button>
                                        <Button
                                            className={cn(
                                                "h-16 text-lg font-bold bg-white border-2 border-slate-200 text-slate-700 hover:bg-slate-50",
                                                quizSelection === "false" && quizFeedback === "correct" && "border-emerald-500 bg-emerald-50 text-emerald-700",
                                                quizSelection === "false" && quizFeedback === "wrong" && "border-red-500 bg-red-50 text-red-700"
                                            )}
                                            onClick={() => handleTF(false)}
                                        >
                                            False
                                        </Button>
                                    </div>
                                </div>
                            )}

                        </CardContent>
                    </Card>
                </div>
            ) : (
                /* Original Card UI (Only shown when not in quiz mode) */
                <div className="perspective-1000 h-[500px]">
                    <Card className={cn("w-full h-full flex items-center justify-center cursor-pointer transition-all duration-500 border-slate-200 shadow-xl bg-white relative overflow-hidden", showAnswer ? "" : "hover:border-indigo-300 hover:shadow-2xl")}
                        onClick={() => !showAnswer && setShowAnswer(true)}
                    >
                        {/* Batik Background */}
                        <div
                            className="absolute inset-0 pointer-events-none opacity-10 bg-center transition-all duration-500"
                            style={{ backgroundImage: `url("${bgImage}")`, backgroundSize: 'cover' }}
                        />
                        <CardContent className="text-center p-8 space-y-6 w-full relative z-10 h-full flex flex-col justify-center">
                            <div className="w-full">
                                {/* Front */}
                                {!showAnswer && (
                                    <div className="space-y-4 animate-in fade-in zoom-in duration-300">
                                        <div className="uppercase tracking-widest text-xs font-bold text-slate-400">{currentWord.partOfSpeech}</div>
                                        <h2 className="text-5xl font-bold text-slate-800">{currentWord.word}</h2>
                                        <p className="text-slate-400 text-sm mt-4 font-medium animate-pulse">Tap to reveal</p>
                                    </div>
                                )}

                                {/* Back */}
                                {showAnswer && (
                                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300 w-full">
                                        <h2 className="text-3xl font-bold text-slate-800 mb-2">{currentWord.word}</h2>
                                        <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 text-left">
                                            <p className="text-indigo-900 font-medium leading-relaxed">{currentWord.meaning}</p>
                                        </div>
                                        <div className="text-left space-y-3 text-sm text-slate-600 mt-4">
                                            <div className="border-l-2 border-slate-300 pl-3">
                                                <p className="italic">&quot;{currentWord.contextUse}&quot;</p>
                                            </div>
                                            <p><span className="font-bold text-slate-800 uppercase text-xs tracking-wider">Synonyms:</span> {currentWord.synonyms.join(", ")}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Rating Buttons (Only show if answer revealed AND not in quiz mode) */
                showAnswer && !quizMode && (
                    <div className="grid grid-cols-3 gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <Button variant="outline" className="border-red-200 bg-red-50/50 hover:bg-red-100 hover:border-red-300 hover:text-red-700 flex flex-col h-24 gap-2 transition-all" onClick={() => handleRate('fail')}>
                            <XCircle className="h-6 w-6 text-red-500" />
                            <span className="font-bold">Forgot</span>
                            <span className="text-[10px] text-slate-400 uppercase">Review Tmrw</span>
                        </Button>
                        <Button variant="outline" className="border-amber-200 bg-amber-50/50 hover:bg-amber-100 hover:border-amber-300 hover:text-amber-700 flex flex-col h-24 gap-2 transition-all" onClick={() => handleRate('hard')}>
                            <HelpCircle className="h-6 w-6 text-amber-500" />
                            <span className="font-bold">Hard</span>
                            <span className="text-[10px] text-slate-400 uppercase">3 Days</span>
                        </Button>
                        <Button variant="outline" className="border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100 hover:border-emerald-300 hover:text-emerald-700 flex flex-col h-24 gap-2 transition-all" onClick={() => handleRate('easy')}>
                            <CheckCircle className="h-6 w-6 text-emerald-500" />
                            <span className="font-bold">Easy</span>
                            <span className="text-[10px] text-slate-400 uppercase">7+ Days</span>
                        </Button>
                    </div>
                )
            }
        </div >
    );
}
