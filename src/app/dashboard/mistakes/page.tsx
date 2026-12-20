"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, RotateCcw, Trash2 } from "lucide-react";
import type { PracticeSet } from "@/content/ielts";
import { PracticeRunner } from "@/components/practice/practice-runner";
import { clearMistakes, getMistakes, removeMistake, type StudyMistake } from "@/lib/study-store";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

export default function MistakesPage() {
  const lang = useLang();
  const { user } = useAuth();
  const [items, setItems] = useState<StudyMistake[] | null>(null);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (user) setItems(getMistakes(user.uid));
  }, [user]);

  const retrySet = useMemo<PracticeSet | null>(() => {
    if (!items || items.length === 0) return null;
    // Question ids repeat across sets (q1, q2, ...), so give each retry
    // question a unique id and remember where it came from.
    const questions = items.slice(0, 20).map((item) => ({
      ...item.question,
      id: item.key,
    }));
    return {
      id: "mistakes",
      skill: "reading",
      title: t("mistakesRetryTitle", lang),
      level: `${questions.length} ${t("questions", lang)}`,
      minutes: Math.max(5, Math.ceil(questions.length * 0.75)),
      intro: t("mistakesRetryIntro", lang),
      questions,
    };
  }, [items, lang]);

  if (!user) return null;

  if (retrying && retrySet) {
    return (
      <PracticeRunner
        set={retrySet}
        backHref="/dashboard/mistakes"
        onBack={() => setRetrying(false)}
        recordMistakes={false}
        onGraded={(results) => {
          for (const result of results) {
            if (result.correct) removeMistake(user.uid, result.id);
          }
          setItems(getMistakes(user.uid));
        }}
      />
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 pt-0">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("mistakesBook", lang)}</h1>
          <p className="text-sm text-muted-foreground">{t("mistakesDesc", lang)}</p>
        </div>
        {items && items.length > 0 && (
          <Badge variant="secondary">{items.length}</Badge>
        )}
      </div>

      {items === null ? (
        <Skeleton className="h-64 w-full" />
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
            <p className="font-medium">{t("noMistakes", lang)}</p>
            <p className="max-w-md text-sm text-muted-foreground">{t("noMistakesHint", lang)}</p>
            <Button asChild variant="outline">
              <Link href="/dashboard/practice">{t("practice", lang)}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => setRetrying(true)}>
              <RotateCcw className="mr-2 h-4 w-4" /> {t("retryMistakes", lang)}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                if (window.confirm(t("clearMistakesConfirm", lang))) {
                  clearMistakes(user.uid);
                  setItems([]);
                }
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" /> {t("clearAll", lang)}
            </Button>
          </div>

          <div className="space-y-3">
            {items.map((item) => (
              <Card key={item.key}>
                <CardContent className="space-y-2 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{item.skill}</Badge>
                      <span className="text-xs text-muted-foreground">{item.setTitle}</span>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={t("remove", lang)}
                      onClick={() => {
                        removeMistake(user.uid, item.key);
                        setItems(getMistakes(user.uid));
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-sm font-medium">{item.question.prompt}</p>
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {t("yourAnswer", lang)}: {item.given || "—"}
                  </p>
                  <p className="text-xs text-green-700 dark:text-green-400">
                    {t("correctAnswerShort", lang)}: {item.question.answer}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.question.explanation}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
