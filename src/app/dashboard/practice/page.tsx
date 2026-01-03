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
import { Loader2, RefreshCw, CheckCircle, HelpCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PracticePage() {
    const { user } = useAuth();
    const router = useRouter();
    const [reviews, setReviews] = useState<Vocabulary[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showAnswer, setShowAnswer] = useState(false);
    const [loading, setLoading] = useState(true);
    const [finished, setFinished] = useState(false);

    const [bgImage, setBgImage] = useState("/images/batik-pattern.png");

    useEffect(() => {
        if (user) {
            getDueReviews(user.uid).then(data => {
                setReviews(data);
                setLoading(false);
            });
        }
        // Set random background image
        const images = [
            "/images/batik-pattern.png",
            "/images/batik-pattern-2.png",
            "/images/batik-pattern-3.png",
            "/images/batik-gen-1.png",
            "/images/batik-gen-2.png"
        ];
        // Ensure random selection is different if possible or just random
        setBgImage(images[Math.floor(Math.random() * images.length)]);
    }, [user]);

    const handleRate = async (rating: "fail" | "hard" | "easy") => {
        const currentWord = reviews[currentIndex];
        const { nextDate, mastery } = determineNextReview(rating, currentWord);

        await updateMastery(currentWord.id, mastery, currentWord.reviewCount + 1, nextDate);

        if (currentIndex < reviews.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setShowAnswer(false);
            // Randomize background again for next card
            const images = [
                "/images/batik-pattern.png",
                "/images/batik-pattern-2.png",
                "/images/batik-pattern-3.png",
                "/images/batik-gen-1.png",
                "/images/batik-gen-2.png"
            ];
            // Pick a random image ensuring it changes? Or just random is fine
            let newImg = images[Math.floor(Math.random() * images.length)];
            // Simple logic to try to get a different one
            if (newImg === bgImage && images.length > 1) {
                const otherImages = images.filter(i => i !== bgImage);
                newImg = otherImages[Math.floor(Math.random() * otherImages.length)];
            }
            setBgImage(newImg);
        } else {
            setFinished(true);
        }
    };

    if (loading) return <div className="flex justify-center mt-20"><Loader2 className="animate-spin text-indigo-600" /></div>;

    if (finished) {
        return (
            <div className="flex flex-col items-center justify-center mt-20 space-y-6 animate-in fade-in zoom-in duration-500">
                <CheckCircle className="h-20 w-20 text-emerald-500" />
                <div className="text-center">
                    <h2 className="text-3xl font-bold text-slate-800">All caught up!</h2>
                    <p className="text-slate-500 mt-2">You've reviewed all your due words for today.</p>
                </div>
                <Button onClick={() => router.push("/dashboard")} className="bg-indigo-600 hover:bg-indigo-700">Back to Dashboard</Button>
            </div>
        )
    }

    if (reviews.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center mt-20 space-y-6">
                <div className="bg-slate-100 p-6 rounded-full"><RefreshCw className="h-10 w-10 text-slate-400" /></div>
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-slate-800">No reviews due</h2>
                    <p className="text-slate-500 mt-2">Great job! Check back later or add new words.</p>
                </div>
                <Button onClick={() => router.push("/dashboard/vocab/add")} className="bg-slate-900 text-white">Add New Words</Button>
            </div>
        )
    }

    const currentWord = reviews[currentIndex];
    const progress = ((currentIndex) / reviews.length) * 100;

    return (
        <div className="max-w-xl mx-auto space-y-8 mt-10">
            <div className="space-y-2">
                <div className="flex justify-between text-sm text-slate-500 font-medium">
                    <span>Daily Progress</span>
                    <span>{currentIndex + 1} / {reviews.length}</span>
                </div>
                <Progress value={progress} className="h-2 bg-slate-100" />
            </div>

            <div className="perspective-1000 h-[400px]">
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
                                            <p className="italic">"{currentWord.contextUse}"</p>
                                        </div>
                                        <p><span className="font-bold text-slate-800 uppercase text-xs tracking-wider">Synonyms:</span> {currentWord.synonyms.join(", ")}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {
                showAnswer && (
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
