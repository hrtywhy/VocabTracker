"use client";

import { useEffect, useMemo, useState } from "react";
import { BookPlus, CheckCircle2, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getDailyWords } from "@/content/daily-words";
import { addVocab, getVocabularies } from "@/services/vocabService";
import { getActivity, logActivity, todayKey } from "@/lib/study-store";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

function doneKey(uid: string, day: string) {
  return `vt_daily_done_${uid}_${day}`;
}

export function DailyWordsCard({ onDone }: { onDone?: () => void }) {
  const { user } = useAuth();
  const lang = useLang();
  const day = todayKey();
  // A wide pool for the day; words already in the bank are skipped so the card
  // only ever shows words you haven't learned yet.
  const pool = useMemo(() => getDailyWords(day, 60), [day]);
  const [have, setHave] = useState<Set<string> | null>(null);
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!user || typeof window === "undefined") return;
    setDone(localStorage.getItem(doneKey(user.uid, day)) === "1");
    getVocabularies(user.uid)
      .then((existing) => setHave(new Set(existing.map((v) => v.word.trim().toLowerCase()))))
      .catch(() => setHave(new Set()));
  }, [user, day]);

  // Today's five are fixed once the bank has loaded, so adding one removes it instead of pulling in a new one.
  const words = useMemo(
    () => (have ? pool.filter((w) => !have.has(w.word.toLowerCase())).slice(0, 5) : []),
    [pool, have],
  );

  const addOne = async (word: (typeof words)[number]) => {
    if (!user || added[word.word] || busy) return;
    setBusy(word.word);
    try {
      await addVocab({
        word: word.word,
        meaning: word.meaning,
        contextUse: word.example,
        synonyms: [],
        antonyms: [],
        partOfSpeech: word.partOfSpeech,
        topic: word.topic,
        level: word.level,
        mastery: "new",
        createdBy: user.uid,
      });
      setAdded((prev) => ({ ...prev, [word.word]: true }));
      toast.success(t("addedToBank", lang));
    } catch {
      toast.error(t("couldNotSaveWord", lang));
    } finally {
      setBusy(null);
    }
  };

  const addAll = async () => {
    if (!user || busy) return;
    setBusy("__all__");
    let count = 0;
    for (const word of words) {
      if (added[word.word]) continue;
      try {
        await addVocab({
          word: word.word,
          meaning: word.meaning,
          contextUse: word.example,
          synonyms: [],
          antonyms: [],
          partOfSpeech: word.partOfSpeech,
          topic: word.topic,
          level: word.level,
          mastery: "new",
          createdBy: user.uid,
        });
        setAdded((prev) => ({ ...prev, [word.word]: true }));
        count += 1;
      } catch {
        // continue with the rest
      }
    }
    setBusy(null);
    if (count > 0) toast.success(`${count} ${t("wordsAdded", lang)}`);
  };

  const markDone = () => {
    if (!user || done) return;
    localStorage.setItem(doneKey(user.uid, day), "1");
    const log = getActivity(user.uid);
    const today = log[day];
    const hadActivity = !!today && today.words + today.practice + today.lessons > 0;
    if (!hadActivity) logActivity(user.uid, { lessons: 1 });
    setDone(true);
    onDone?.();
    toast.success(t("dailyWordsDoneToast", lang));
  };

  const visible = words.filter((w) => !added[w.word]);

  // Nothing left to learn today (all added, or marked done): the card goes away.
  useEffect(() => {
    if (!user || !have || done || words.length === 0 || visible.length > 0) return;
    localStorage.setItem(doneKey(user.uid, day), "1");
    setDone(true);
    onDone?.();
  }, [user, have, done, words.length, visible.length, day, onDone]);

  if (!have || done || visible.length === 0) return null;

  return (
    <Card className="relative overflow-hidden rounded-3xl border-0 bg-sky-50 shadow-none transition-shadow hover:shadow-md dark:bg-sky-950/30 [&>*:not([data-shape])]:relative">
      <span data-shape className="pointer-events-none absolute bg-sky-200 dark:bg-sky-800/60 rounded-full -right-6 -top-6 size-24" aria-hidden />
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 pb-3">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <Sparkles className="h-4 w-4 text-amber-500" />
            {t("dailyWords", lang)}
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">{t("dailyWordsDesc", lang)}</p>
        </div>
        <Badge variant="secondary">{day}</Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          {visible.map((word) => (
            <div key={word.word} className="flex items-start justify-between gap-3 rounded-lg border bg-background/70 p-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{word.word}</p>
                  <Badge variant="outline" className="text-xs">{word.level}</Badge>
                  <span className="text-xs text-muted-foreground">{word.partOfSpeech}</span>
                </div>
                <p className="text-sm text-muted-foreground">{word.meaning}</p>
                <p className="mt-1 text-xs text-muted-foreground italic">“{word.example}”</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                disabled={busy !== null}
                onClick={() => void addOne(word)}
              >
                <BookPlus className="mr-1 h-3.5 w-3.5" />
                {t("add", lang)}
              </Button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" disabled={busy !== null} onClick={() => void addAll()}>
            {t("addAllToBank", lang)}
          </Button>
          <Button
            size="sm"
            className="bg-green-700 hover:bg-green-800"
            onClick={markDone}
          >
            <CheckCircle2 className="mr-1 h-4 w-4" />
            {t("doneLearningToday", lang)}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
