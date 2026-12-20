"use client"

import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { getVocabularies, updateVocab } from "@/services/vocabService";
import { Vocabulary } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { WordCard } from "@/components/vocab/word-card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Upload } from "lucide-react";
import Link from "next/link";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

export default function VocabListPage() {
    const lang = useLang();
    const { user } = useAuth();
    const [vocabs, setVocabs] = useState<Vocabulary[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterLevel, setFilterLevel] = useState<string>("ALL");
    const [showUnknownOnly, setShowUnknownOnly] = useState(false);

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
        let list = vocabs;
        if (filterLevel !== "ALL") list = list.filter(v => v.level === filterLevel);
        if (showUnknownOnly) list = list.filter(v => v.mastery !== "mastered");
        return list;
    }, [vocabs, filterLevel, showUnknownOnly]);

    const masteryCount = useMemo(() => {
        return vocabs.filter(v => v.mastery === "mastered").length;
    }, [vocabs]);

    const unknownCount = Math.max(0, vocabs.length - masteryCount);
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
                v.id === id ? { ...v, mastery: currentMastery as typeof v.mastery } : v
            ));
        }
    };

    return (
        <div className="mx-auto w-full max-w-7xl space-y-6 sm:space-y-8">

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">{t("bankWord", lang)}</h1>
                    <p className="text-sm text-muted-foreground">{t("wordList", lang)}</p>
                </div>
                <Button asChild variant="outline">
                    <Link href="/dashboard/vocab/import"><Upload className="mr-2 h-4 w-4" />{t("bulkImport", lang)}</Link>
                </Button>
            </div>

            {/* 1. Top Control Bar */}
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 sm:gap-6 bg-white dark:bg-card p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-sm border border-slate-100 dark:border-border min-h-[110px]">

                {/* Level Filter */}
                <div className="w-full min-w-0 max-w-full overflow-x-auto pb-2 xl:w-auto xl:pb-0">
                    <Tabs defaultValue="ALL" className="w-auto" onValueChange={setFilterLevel}>
                        <TabsList className="bg-slate-100/50 dark:bg-muted/50 p-1">
                            <TabsTrigger value="ALL" className="rounded-lg min-w-[5rem] data-[state=active]:bg-white dark:data-[state=active]:bg-background data-[state=active]:shadow-sm">{t("allLevels", lang)}</TabsTrigger>
                            <TabsTrigger value="C2" className="rounded-lg min-w-[3.5rem] data-[state=active]:bg-white dark:data-[state=active]:bg-background data-[state=active]:shadow-sm text-red-700">C2</TabsTrigger>
                            <TabsTrigger value="C1" className="rounded-lg min-w-[3.5rem] data-[state=active]:bg-white dark:data-[state=active]:bg-background data-[state=active]:shadow-sm text-red-700">C1</TabsTrigger>
                            <TabsTrigger value="B2" className="rounded-lg min-w-[3.5rem] data-[state=active]:bg-white dark:data-[state=active]:bg-background data-[state=active]:shadow-sm text-amber-800">B2</TabsTrigger>
                            <TabsTrigger value="B1" className="rounded-lg min-w-[3.5rem] data-[state=active]:bg-white dark:data-[state=active]:bg-background data-[state=active]:shadow-sm text-amber-800">B1</TabsTrigger>
                            <TabsTrigger value="A2" className="rounded-lg min-w-[3.5rem] data-[state=active]:bg-white dark:data-[state=active]:bg-background data-[state=active]:shadow-sm text-green-800">A2</TabsTrigger>
                            <TabsTrigger value="A1" className="rounded-lg min-w-[3.5rem] data-[state=active]:bg-white dark:data-[state=active]:bg-background data-[state=active]:shadow-sm text-green-800">A1</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>

                {/* Progress + Unknown filter */}
                <div className="flex w-full flex-col gap-3 xl:w-auto xl:min-w-[260px] xl:shrink-0">
                    <div className="flex-1 space-y-1.5 text-right">
                        <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground">
                            <span>{t("mastery", lang)}</span>
                            <span>{masteryCount} / {vocabs.length}</span>
                        </div>
                        <Progress value={progressValue} className="h-2.5 bg-slate-100" indicatorClassName="bg-emerald-500" />
                    </div>
                    <div className="flex items-center justify-end gap-2">
                        <span className="text-xs text-muted-foreground">{unknownCount} {t("unknownWords", lang)}</span>
                        <Button
                            type="button"
                            variant={showUnknownOnly ? "default" : "outline"}
                            size="sm"
                            className={showUnknownOnly ? "bg-slate-900 text-white dark:bg-primary" : ""}
                            onClick={() => setShowUnknownOnly((v) => !v)}
                        >
                            {showUnknownOnly ? <Eye className="mr-1.5 h-3.5 w-3.5" /> : <EyeOff className="mr-1.5 h-3.5 w-3.5" />}
                            {showUnknownOnly ? t("showAllWords", lang) : t("showUnknownOnly", lang)}
                        </Button>
                    </div>
                </div>
            </div>

            {/* 2. Word Card Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-48 rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-card p-6 space-y-4">
                            <Skeleton className="h-8 w-1/3" />
                            <Skeleton className="h-4 w-1/4" />
                            <Skeleton className="h-16 w-full" />
                        </div>
                    ))}
                </div>
            ) : (
                <>
                    {vocabs.length === 0 ? (
                        <div className="flex min-h-[320px] w-full flex-col items-center justify-center gap-3 rounded-3xl border border-dashed bg-card px-6 py-16 text-center">
                            <h3 className="text-xl font-semibold tracking-tight">{lang === "id" ? "Bank Kata Anda masih kosong" : "Your word bank is empty"}</h3>
                            <p className="max-w-md text-sm text-muted-foreground">
                                {lang === "id"
                                    ? "Tambahkan kata yang Anda temui saat membaca atau mendengar. Setiap kata dijadwalkan untuk diulas tepat sebelum Anda lupa."
                                    : "Add words you meet while reading or listening. Each one is scheduled for review just before you'd forget it."}
                            </p>
                            <div className="mt-2 flex flex-wrap justify-center gap-2">
                                <Link href="/dashboard/vocab/add" className="inline-flex h-10 items-center rounded-xl bg-foreground px-4 text-sm font-semibold text-background">{t("addFirstWord", lang)}</Link>
                                <Link href="/dashboard/vocab/packs" className="inline-flex h-10 items-center rounded-xl border px-4 text-sm font-medium hover:bg-muted">{lang === "id" ? "Pakai paket kata per topik" : "Start with a topic word pack"}</Link>
                                <Link href="/dashboard/vocab/import" className="inline-flex h-10 items-center rounded-xl border px-4 text-sm font-medium hover:bg-muted">{t("bulkImport", lang)}</Link>
                            </div>
                        </div>
                    ) : filteredVocabs.length === 0 ? (
                        <div className="w-full flex flex-col items-center justify-center text-center py-20 bg-white dark:bg-card rounded-3xl border border-slate-100 dark:border-border border-dashed animate-in fade-in zoom-in duration-300 min-h-[400px]">
                            <div className="bg-slate-50 dark:bg-muted p-4 rounded-full mb-4">
                                <span className="text-4xl">🔍</span>
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-foreground mb-2">{t("noWordsForLevel", lang)} {filterLevel}</h3>
                            <p className="text-slate-500 dark:text-muted-foreground max-w-xs mx-auto">{t("noWordsForLevelDesc", lang)}</p>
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
