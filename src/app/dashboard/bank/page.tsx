"use client"

import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { getVocabularies, updateVocab } from "@/services/vocabService";
import { Vocabulary } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { WordCard } from "@/components/vocab/word-card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function VocabListPage() {
    const { user } = useAuth();
    const [vocabs, setVocabs] = useState<Vocabulary[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterLevel, setFilterLevel] = useState<string>("ALL");

    useEffect(() => {
        if (user) {
            setLoading(true);
            getVocabularies(user.uid).then(data => {
                setVocabs(data);
                setLoading(false);
            });
        }
    }, [user]);

    // Derived State
    const filteredVocabs = useMemo(() => {
        if (filterLevel === "ALL") return vocabs;
        return vocabs.filter(v => v.level === filterLevel);
    }, [vocabs, filterLevel]);

    const masteryCount = useMemo(() => {
        return vocabs.filter(v => v.mastery === "mastered").length;
    }, [vocabs]);

    const progressValue = vocabs.length > 0 ? (masteryCount / vocabs.length) * 100 : 0;

    // Handlers
    const handleToggleMastery = async (id: string, currentMastery: string) => {
        const newMastery = currentMastery === "mastered" ? "learning" : "mastered";

        // Optimistic UI Update
        setVocabs(prev => prev.map(v =>
            v.id === id ? { ...v, mastery: newMastery } : v
        ));

        try {
            await updateVocab(id, { mastery: newMastery });
        } catch (error) {
            console.error("Failed to update mastery", error);
            // Revert on error
            setVocabs(prev => prev.map(v =>
                v.id === id ? { ...v, mastery: currentMastery as any } : v // Cast if type mismatch
            ));
        }
    };

    return (
        <div className="space-y-6 sm:space-y-8 p-3 sm:p-4 md:p-8 w-full max-w-7xl mx-auto min-h-screen">

            {/* 1. Top Control Bar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6 bg-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-sm border border-slate-100 min-h-[110px]">

                {/* Level Filter */}
                <div className="w-full md:w-auto overflow-x-auto pb-2 md:pb-0 shrink-0">
                    <Tabs defaultValue="ALL" className="w-auto" onValueChange={setFilterLevel}>
                        <TabsList className="bg-slate-100/50 p-1">
                            <TabsTrigger value="ALL" className="rounded-lg min-w-[5rem] data-[state=active]:bg-white data-[state=active]:shadow-sm">All Levels</TabsTrigger>
                            <TabsTrigger value="C2" className="rounded-lg min-w-[3.5rem] data-[state=active]:bg-white data-[state=active]:shadow-sm text-red-600">C2</TabsTrigger>
                            <TabsTrigger value="C1" className="rounded-lg min-w-[3.5rem] data-[state=active]:bg-white data-[state=active]:shadow-sm text-red-500">C1</TabsTrigger>
                            <TabsTrigger value="B2" className="rounded-lg min-w-[3.5rem] data-[state=active]:bg-white data-[state=active]:shadow-sm text-amber-600">B2</TabsTrigger>
                            <TabsTrigger value="B1" className="rounded-lg min-w-[3.5rem] data-[state=active]:bg-white data-[state=active]:shadow-sm text-amber-500">B1</TabsTrigger>
                            <TabsTrigger value="A2" className="rounded-lg min-w-[3.5rem] data-[state=active]:bg-white data-[state=active]:shadow-sm text-green-600">A2</TabsTrigger>
                            <TabsTrigger value="A1" className="rounded-lg min-w-[3.5rem] data-[state=active]:bg-white data-[state=active]:shadow-sm text-green-500">A1</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>

                {/* Progress Indicator */}
                <div className="flex items-center gap-4 w-full md:w-auto min-w-[200px] shrink-0">
                    <div className="flex-1 space-y-1.5 text-right">
                        <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                            <span>Mastery</span>
                            <span>{masteryCount} / {vocabs.length}</span>
                        </div>
                        <Progress value={progressValue} className="h-2.5 bg-slate-100" indicatorClassName="bg-emerald-500" />
                    </div>
                </div>
            </div>

            {/* 2. Word Card Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-48 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                            <Skeleton className="h-8 w-1/3" />
                            <Skeleton className="h-4 w-1/4" />
                            <Skeleton className="h-16 w-full" />
                        </div>
                    ))}
                </div>
            ) : (
                <>
                    {filteredVocabs.length === 0 ? (
                        <div className="w-full flex flex-col items-center justify-center text-center py-20 bg-white rounded-3xl border border-slate-100 border-dashed animate-in fade-in zoom-in duration-300 min-h-[400px]">
                            <div className="bg-slate-50 p-4 rounded-full mb-4">
                                <span className="text-4xl">🔍</span>
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">No words found for {filterLevel}</h3>
                            <p className="text-slate-500 max-w-xs mx-auto">None of your words match this level filter. Try adding some new ones!</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 auto-rows-fr">
                            {filteredVocabs.map((vocab) => (
                                <WordCard
                                    key={vocab.id}
                                    word={vocab}
                                    onToggleMastery={handleToggleMastery}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    )
}
