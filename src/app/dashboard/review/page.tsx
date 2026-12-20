"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { getVocabularies, updateMastery } from "@/services/vocabService";
import type { Vocabulary } from "@/types";
import { determineNextReview } from "@/lib/srs";
import { logActivity } from "@/lib/study-store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, CheckCircle2, Eye, RotateCcw, Volume2 } from "lucide-react";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

function dueTime(v: Vocabulary): number {
  const value = v.nextReviewAt as unknown as { toDate?: () => Date } | null;
  if (value && typeof value.toDate === "function") return value.toDate().getTime();
  return 0;
}

export default function ReviewPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const lang = useLang();

  const [all, setAll] = useState<Vocabulary[]>([]);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (!user) return;
    getVocabularies(user.uid)
      .then((words) => {
        setAll(words);
        const now = Date.now();
        const due = words
          .filter((w) => dueTime(w) <= now)
          .sort((a, b) => dueTime(a) - dueTime(b))
          .map((w) => w.id);
        setQueue(due);
      })
      .catch(() => setQueue([]))
      .finally(() => setLoading(false));
  }, [user, authLoading, router]);

  const current = useMemo(() => {
    if (!queue) return null;
    const id = queue[index];
    return all.find((w) => w.id === id) ?? null;
  }, [queue, index, all]);

  const total = queue?.length ?? 0;

  const speak = (word: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const utter = new SpeechSynthesisUtterance(word);
    utter.lang = "en-GB";
    window.speechSynthesis.speak(utter);
  };

  const rate = async (rating: "fail" | "hard" | "easy") => {
    if (!user || !current) return;
    const { nextDate, mastery } = determineNextReview(rating, current);
    try {
      await updateMastery(current.id, mastery, nextDate);
      logActivity(user.uid, { words: 1 });
      setDone((d) => d + 1);
      setRevealed(false);
      setIndex((i) => i + 1);
    } catch {
      toast.error(t("reviewSaveFailed", lang));
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 pt-0">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const finished = queue !== null && index >= total;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 pt-0">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("reviewToday", lang)}</h1>
          <p className="text-sm text-muted-foreground">{t("reviewDesc", lang)}</p>
        </div>
        {total > 0 && (
          <Badge variant="secondary">
            {Math.min(index, total)} / {total}
          </Badge>
        )}
      </div>

      {total > 0 && <Progress value={(Math.min(index, total) / total) * 100} />}

      {total === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
            <p className="font-medium">{all.length === 0 ? t("noWordsYet", lang) : t("reviewedAll", lang)}</p>
            <p className="max-w-md text-sm text-muted-foreground">{t("reviewEmptyHint", lang)}</p>
            <div className="flex gap-2">
              {all.length === 0 ? (
                <Button asChild>
                  <Link href="/dashboard/vocab/add">{t("addFirstWord", lang)}</Link>
                </Button>
              ) : (
                <Button asChild variant="outline">
                  <Link href="/dashboard/gamification/flashcards">{t("flashcards", lang)}</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {finished && total > 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
            <p className="text-lg font-semibold">{t("reviewSessionDone", lang)}</p>
            <p className="text-sm text-muted-foreground">
              {done} {t("wordsReviewed", lang).toLowerCase()}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIndex(0);
                  setDone(0);
                  setRevealed(false);
                }}
              >
                <RotateCcw className="mr-2 h-4 w-4" /> {t("reviewAgain", lang)}
              </Button>
              <Button asChild>
                <Link href="/dashboard">{t("dashboard", lang)}</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {current && !finished && (
        <Card>
          <CardContent className="space-y-5 py-8">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="secondary">{current.level}</Badge>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{current.mastery}</span>
                <Button size="icon" variant="ghost" onClick={() => speak(current.word)} aria-label={t("pronounce", lang)}>
                  <Volume2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-1 text-center">
              <p className="text-3xl font-bold tracking-tight">{current.word}</p>
              {current.phonetic && <p className="text-sm text-muted-foreground">{current.phonetic}</p>}
              <p className="text-xs uppercase tracking-wide text-muted-foreground">{current.partOfSpeech}</p>
            </div>

            {!revealed ? (
              <div className="flex justify-center">
                <Button size="lg" onClick={() => setRevealed(true)}>
                  <Eye className="mr-2 h-4 w-4" /> {t("showMeaning", lang)}
                </Button>
              </div>
            ) : (
              <>
                <div className="space-y-2 rounded-lg bg-muted/50 p-4 text-sm">
                  <p className="font-medium">{current.meaning}</p>
                  {current.contextUse && <p className="text-muted-foreground italic">“{current.contextUse}”</p>}
                  {current.synonyms?.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      {t("synonyms", lang)}: {current.synonyms.join(", ")}
                    </p>
                  )}
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <Button variant="outline" className="border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30" onClick={() => rate("fail")}>
                    {t("rateAgain", lang)}
                  </Button>
                  <Button variant="outline" className="border-amber-300 text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/30" onClick={() => rate("hard")}>
                    {t("rateHard", lang)}
                  </Button>
                  <Button className="bg-green-600 hover:bg-green-700" onClick={() => rate("easy")}>
                    <ArrowRight className="mr-2 h-4 w-4" /> {t("rateEasy", lang)}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
