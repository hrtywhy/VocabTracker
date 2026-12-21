"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { DragStartEvent, DragEndEvent } from "@dnd-kit/core";
import confetti from "canvas-confetti";
import { GameHeader } from "@/components/gamification/match-game/GameHeader";
import { MatchingBoard } from "@/components/gamification/match-game/MatchingBoard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, Trophy, Play } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";
import { getVocabularies, markMissed } from "@/services/vocabService";
import { logActivity } from "@/lib/study-store";
import { speak as sayWord } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

type WordPair = {
    id: string;
    en: string;
    targetVal: string;
    type: "text" | "emoji";
    visual?: string;
};

const LEVEL_CONFIG = {
    1: { diff: "Easy", topic: "IELTS General", mode: "beginner" },
    2: { diff: "Medium", topic: "IELTS Visuals", mode: "visual" },
    3: { diff: "Hard", topic: "IELTS Abstract", mode: "ielts" },
};

export default function MatchingGamePage() {
    const { user } = useAuth();
    const lang = useLang();

    const [level, setLevel] = useState(1);
    const [words, setWords] = useState<WordPair[]>([]);
    const [loading, setLoading] = useState(true);

    // Game State
    const [isReady, setIsReady] = useState(false);
    const [gameActive, setGameActive] = useState(false);

    const [itemsLeft, setItemsLeft] = useState<WordPair[]>([]);
    const [itemsRight, setItemsRight] = useState<WordPair[]>([]);
    const [matchedIds, setMatchedIds] = useState<string[]>([]);
    const [shakeId, setShakeId] = useState<string | null>(null);
    const [wrongTargetId, setWrongTargetId] = useState<string | null>(null);
    const [dragActiveId, setDragActiveId] = useState<string | null>(null);
    // Tap-to-match: tap a word, then tap its meaning (works without dragging, and with the keyboard).
    const [selectedId, setSelectedId] = useState<string | null>(null);
    // True when level 1 uses the learner's own words, so misses can go back into their review queue.
    const [fromBank, setFromBank] = useState(false);
    const missedRef = useRef<Set<string>>(new Set());

    // Settings
    const [audioEnabled, setAudioEnabled] = useState(true);
    const [timeLeft, setTimeLeft] = useState(60);

    // Audio Context Ref
    const audioCtxRef = useRef<AudioContext | null>(null);

    const initAudio = () => {
        if (!audioCtxRef.current) {
            const AudioContextCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            audioCtxRef.current = new AudioContextCtor();
        }
        if (audioCtxRef.current.state === 'suspended') {
            audioCtxRef.current.resume();
        }
    };

    const playTick = useCallback(() => {
        if (!audioEnabled) return;
        initAudio();
        const ctx = audioCtxRef.current!;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.05);

        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.05);
    }, [audioEnabled]);

    const playAlarm = useCallback(() => {
        if (!audioEnabled) return;
        initAudio();
        const ctx = audioCtxRef.current!;
        const t = ctx.currentTime;

        // Create a ringing effect (Kringgg)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const lfo = ctx.createOscillator(); // Modulation
        const lfoGain = ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(600, t);

        lfo.type = "square";
        lfo.frequency.setValueAtTime(15, t); // Hz ringing

        lfoGain.gain.setValueAtTime(500, t); // Depth

        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        osc.connect(gain);
        gain.connect(ctx.destination);

        gain.gain.setValueAtTime(0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 1.5);

        osc.start(t);
        lfo.start(t);
        osc.stop(t + 1.5);
        lfo.stop(t + 1.5);
    }, [audioEnabled]);

    // Fetch Logic
    const fetchLevelData = useCallback(async (lvl: number, forceRefresh = false) => {
        setLoading(true);
        setGameActive(false);
        setIsReady(false);
        setMatchedIds([]);

        try {
            let newWords: WordPair[] = [];

            // Level 1: User Bank (Only if not forcing refresh logic explicitly to skip bank? 
            // Actually Reset should refresh words. If Bank has many, we shuffle locally or pick random? 
            // Current implementation fetches limit(12). Firestore doesn't support random.
            // If user wants NEW words on reset, and we use Bank, we might be stuck with same 12.
            // But for now, let's assume Bank is stable. If fallback to API, we use refresh=true).

            let usedBank = false;
            // Level 1 uses the learner's own Word Bank (a random 12 each round) when they have at least 5 words.
            if (lvl === 1 && user?.uid) {
                try {
                    const mine = (await getVocabularies(user.uid)).filter((v) => v.word && v.meaning);
                    if (mine.length >= 5) {
                        newWords = [...mine].sort(() => Math.random() - 0.5).slice(0, 12).map((v) => ({
                            id: v.id,
                            en: v.word,
                            targetVal: v.meaning,
                            type: "text" as const,
                        }));
                        usedBank = true;
                    }
                } catch (err) { console.warn(err); }
            }
            setFromBank(usedBank);
            missedRef.current = new Set();
            setSelectedId(null);

            // If needed, use API
            if (!usedBank) { // If forceRefresh on Lvl 1, use API to get fresh words? Or keep bank? Matches "Reset changes words".
                const config = LEVEL_CONFIG[lvl as keyof typeof LEVEL_CONFIG];
                let url = `/api/generate-daily?mode=${config.mode}`;
                if (forceRefresh) url += '&refresh=true';

                const token = await auth.currentUser?.getIdToken();
                if (!token) throw new Error('Please sign in again.');
                const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
                const data = await res.json();
                if (!res.ok) throw new Error(data?.error || 'Failed to load daily words');

                if (data.words && Array.isArray(data.words)) {
                    newWords = data.words.map((w: { id: string; en: string; targetVal: string; id_text: string; meaning: string; visual: string; emoji: string }) => ({
                        id: w.id || w.en,
                        en: w.en,
                        targetVal: w.targetVal || w.id_text || w.meaning,
                        type: (config.mode === 'beginner' || (lvl === 1)) ? 'text' : 'emoji', // Ensure text type for Lvl 1
                        visual: w.visual || w.emoji
                    }));
                    // Force types
                    if (lvl > 1) {
                        newWords.forEach(w => w.type = 'emoji');
                    } else {
                        newWords.forEach(w => w.type = 'text');
                    }
                }
            }

            setWords(newWords.slice(0, 12));
            setItemsLeft([...newWords.slice(0, 12)].sort(() => Math.random() - 0.5));
            setItemsRight([...newWords.slice(0, 12)].sort(() => Math.random() - 0.5));

        } catch (e) {
            console.error("Failed to load level", e);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchLevelData(level);
    }, [level, fetchLevelData]);

    // Timer
    useEffect(() => {
        if (!gameActive || timeLeft <= 0) return;

        // Play tick
        if (timeLeft <= 10 && timeLeft > 0) {
            playTick();
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    playAlarm();
                    setGameActive(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [gameActive, timeLeft, playAlarm, playTick]);

    const startGame = () => {
        // Init audio context on user interaction
        initAudio();
        setIsReady(true);
        setGameActive(true);
        setTimeLeft(60);
        setMatchedIds([]);
        setItemsLeft([...words].sort(() => Math.random() - 0.5));
        setItemsRight([...words].sort(() => Math.random() - 0.5));
    };

    const speak = (text: string) => {
        if (!audioEnabled) return;
        sayWord(text);
    };

    const handleDragStart = (e: DragStartEvent) => {
        setDragActiveId(e.active.id as string);
        setShakeId(null);
        setWrongTargetId(null);
        speak(e.active.data.current?.text);
    };

    const tryMatch = (wordId: string, targetId: string) => {
        setSelectedId(null);
        if (wordId === targetId) {
            if (matchedIds.includes(wordId)) return;
            const newMatched = [...matchedIds, wordId];
            setMatchedIds(newMatched);

            if (newMatched.length === words.length) {
                setGameActive(false);
                if (user) logActivity(user.uid, { practice: 1 });
                confetti({ particleCount: 150, spread: 80, colors: ['#4ade80', '#60a5fa'] });
                if (audioEnabled) sayWord(t("goodJob", lang), { lang: lang === "id" ? "id-ID" : undefined });
            }
        } else {
            setShakeId(wordId);
            setWrongTargetId(targetId);
            // A miss on one of your own words brings it back to the front of your review queue.
            if (fromBank && !missedRef.current.has(wordId)) {
                missedRef.current.add(wordId);
                markMissed(wordId).catch(() => undefined);
            }
            setTimeout(() => {
                setShakeId(null);
                setWrongTargetId(null);
            }, 500);
        }
    };

    const handleDragEnd = (e: DragEndEvent) => {
        const { active, over } = e;
        setDragActiveId(null);
        if (!over) return;
        tryMatch(active.id as string, over.id as string);
    };

    const handleSelectWord = (id: string) => {
        if (matchedIds.includes(id)) return;
        setSelectedId((cur) => (cur === id ? null : id));
        const w = words.find((x) => x.id === id);
        if (w) speak(w.en);
    };

    const handleSelectTarget = (id: string) => {
        if (!selectedId || matchedIds.includes(id)) return;
        tryMatch(selectedId, id);
    };

    const config = LEVEL_CONFIG[level as keyof typeof LEVEL_CONFIG];
    const isComplete = matchedIds.length > 0 && matchedIds.length === words.length;

    return (
        <div className="mx-auto w-full max-w-5xl py-2 font-sans sm:py-4">
            <div className="relative space-y-6">

                <GameHeader
                    level={level}
                    setLevel={setLevel}
                    difficulty={config.diff}
                    topic={config.topic}
                    score={matchedIds.length}
                    total={words.length}
                    timeLeft={timeLeft}
                    audioEnabled={audioEnabled}
                    setAudioEnabled={setAudioEnabled}
                    onReset={() => fetchLevelData(level, true)} // Force Refresh
                />

                {/* ... (Rest is same, just need to update usage of fetchLevelData in Retry buttons if needed) */}

                <div className="relative min-h-[500px] border-2 border-transparent rounded-3xl">
                    {(loading) ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-white/80 dark:bg-background/80 rounded-3xl">
                            <Loader2 className="h-10 w-10 animate-spin text-indigo-500 mb-2" />
                            <p className="text-slate-500 dark:text-muted-foreground font-bold">{t("gettingNewWords", lang)}</p>
                        </div>
                    ) : (
                        <>
                            <div className={cn("transition-all duration-500", (!isReady || isComplete || timeLeft === 0) ? "blur-sm opacity-50 pointer-events-none" : "opacity-100")}>
                                <MatchingBoard
                                    itemsLeft={itemsLeft}
                                    itemsRight={itemsRight}
                                    matchedIds={matchedIds}
                                    shakeId={shakeId}
                                    wrongTargetId={wrongTargetId}
                                    dragActiveId={dragActiveId}
                                    onDragStart={handleDragStart}
                                    onDragEnd={handleDragEnd}
                                    audioEnabled={audioEnabled}
                                    onPlayAudio={speak}
                                    selectedId={selectedId}
                                    onSelectWord={handleSelectWord}
                                    onSelectTarget={handleSelectTarget}
                                />
                            </div>

                            {!isReady && !loading && (
                                <div className="absolute inset-0 z-30 flex items-center justify-center">
                                    <Card className="max-w-md w-full p-8 text-center space-y-6 shadow-2xl animate-in zoom-in-95 bg-white dark:bg-card border-2 border-indigo-50 dark:border-border">
                                        <div className="mx-auto w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mb-4 ring-8 ring-indigo-50 dark:bg-indigo-900/40 dark:ring-indigo-900">
                                            <Play className="h-8 w-8 text-indigo-600 ml-1 fill-indigo-600 dark:text-indigo-400" />
                                        </div>
                                        <div className="space-y-2">
                                            <h2 className="text-3xl font-black text-slate-800 dark:text-foreground tracking-tight">{t("level", lang)} {level}</h2>
                                            <p className="text-slate-500 dark:text-muted-foreground font-medium">{t("topic", lang)}: {config.topic}</p>
                                            <p className="text-indigo-600 font-bold text-sm bg-indigo-50 inline-block px-3 py-1 rounded-full dark:text-indigo-400 dark:bg-indigo-950/40">
                                                {words.length} {t("words", lang)} • 60 {t("seconds", lang)}
                                            </p>
                                        </div>
                                        <Button
                                            size="lg"
                                            className="w-full text-lg font-bold bg-indigo-600 hover:bg-indigo-700 h-14 rounded-xl shadow-lg shadow-indigo-200 transition-transform active:scale-95 dark:shadow-none"
                                            onClick={startGame}
                                        >
                                            {t("startGame", lang)}
                                        </Button>
                                    </Card>
                                </div>
                            )}

                            {timeLeft === 0 && !isComplete && (
                                <div className="absolute inset-0 z-30 flex items-center justify-center">
                                    <Card className="max-w-sm w-full p-8 text-center space-y-6 shadow-xl border-red-100 dark:border-red-900/40 bg-white dark:bg-card">
                                        <div className="text-5xl animate-bounce">⏰</div>
                                        <div className="space-y-2">
                                            <h2 className="text-2xl font-black text-slate-800 dark:text-foreground">{t("timesUp", lang)}</h2>
                                            <p className="text-slate-500 dark:text-muted-foreground">{t("dontGiveUp", lang)}</p>
                                        </div>
                                        <Button onClick={() => fetchLevelData(level, true)} className="w-full bg-indigo-600 hover:bg-indigo-700 h-12 rounded-xl">{t("tryAgainNewWords", lang)}</Button>
                                    </Card>
                                </div>
                            )}

                            {isComplete && (
                                <div className="absolute inset-0 z-30 flex items-center justify-center">
                                    <Card className="max-w-md w-full p-8 text-center space-y-6 shadow-2xl border-none bg-white dark:bg-card">
                                        <div className="mx-auto w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center mb-6 animate-bounce ring-8 ring-yellow-50 dark:bg-yellow-900/40 dark:ring-yellow-900">
                                            <Trophy className="h-10 w-10 text-yellow-600 fill-yellow-600 dark:text-yellow-400" />
                                        </div>
                                        <div>
                                            <h2 className="text-3xl font-black text-slate-800 dark:text-foreground">{t("awesome", lang)}</h2>
                                            <p className="text-slate-500 dark:text-muted-foreground">{t("matchedAllItems", lang)}</p>
                                        </div>
                                        <div className="space-y-3 pt-4">
                                            {level < 3 && (
                                                <Button
                                                    className="w-full h-12 text-lg font-bold bg-indigo-600 hover:bg-indigo-700 rounded-xl"
                                                    onClick={() => setLevel(level + 1)}
                                                >
                                                    {t("nextLevel", lang)} <ArrowRight className="ml-2 h-5 w-5" />
                                                </Button>
                                            )}
                                            <Button variant="ghost" className="w-full rounded-xl" onClick={() => fetchLevelData(level, true)}>
                                                {t("replayNewWords", lang)}
                                            </Button>
                                        </div>
                                    </Card>
                                </div>
                            )}
                        </>
                    )}
                </div>

            </div>
            <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both; }
      `}</style>
        </div>
    );
}
