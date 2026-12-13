"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, Pause, Play, RotateCcw, Timer, Volume2 } from "lucide-react";
import type { PracticeSet } from "@/content/ielts";
import { isCorrect, scoreQuestions } from "@/lib/quiz";
import { useAuth } from "@/context/AuthContext";
import { addMistakes, estimateBand, logActivity, saveScore } from "@/lib/study-store";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function PracticeRunner({
  set,
  backHref,
  onBack,
  onResult,
  onGraded,
  recordMistakes = true,
  continueAction,
}: {
  set: PracticeSet;
  backHref: string;
  onBack?: () => void;
  onResult?: (score: number, total: number) => void;
  onGraded?: (results: { id: string; correct: boolean }[]) => void;
  /** Set false when the set itself is a retry of the mistakes book. */
  recordMistakes?: boolean;
  continueAction?: { label: string; onClick: () => void };
}) {
  const lang = useLang();
  const { user } = useAuth();
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!started || checked) return;
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [started, checked]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const { score, total } = scoreQuestions(set.questions, answers);
  const answeredCount = set.questions.filter((q) => (answers[q.id] ?? "").trim().length > 0).length;

  const playScript = () => {
    if (typeof window === "undefined" || !window.speechSynthesis || !set.script) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(set.script);
    utter.lang = "en-GB";
    utter.rate = 0.95;
    utter.onend = () => setSpeaking(false);
    utteranceRef.current = utter;
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const check = () => {
    setChecked(true);
    if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeaking(false);
    onResult?.(score, total);
    onGraded?.(scoreQuestions(set.questions, answers).results);
    if (user) {
      const at = new Date().toISOString();
      saveScore(user.uid, {
        at,
        kind: set.skill,
        label: set.title,
        score,
        total,
        band: estimateBand(score, total),
      });
      if (recordMistakes) {
        const wrong = set.questions.filter((q) => !isCorrect(q, answers[q.id] ?? ""));
        addMistakes(
          user.uid,
          wrong.map((q) => ({
            key: `${set.id}:${q.id}`,
            setId: set.id,
            setTitle: set.title,
            skill: set.skill,
            question: q,
            given: answers[q.id] ?? "",
            at,
          }))
        );
      }
      logActivity(user.uid, { practice: 1 });
    }
  };

  const reset = () => {
    setAnswers({});
    setChecked(false);
    setElapsed(0);
    setStarted(false);
  };

  const timeLabel = `${Math.floor(elapsed / 60)}:${`${elapsed % 60}`.padStart(2, "0")}`;
  const overTime = elapsed > set.minutes * 60;

  if (!started) {
    return (
      <div className="flex flex-1 flex-col gap-4 pt-0 max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{set.level}</Badge>
          <Badge variant="outline">
            <Timer className="mr-1 h-3 w-3" /> {set.minutes} {t("minutes", lang)}
          </Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">{set.title}</h1>
        <p className="text-sm text-muted-foreground">{set.intro}</p>
        {set.rules && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{t("rulesToKnow", lang)}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {set.rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
        <div className="flex flex-wrap gap-2">
          <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => setStarted(true)}>
            {t("startPractice", lang)}
          </Button>
          {onBack ? (
            <Button variant="outline" onClick={onBack}>{t("backToSets", lang)}</Button>
          ) : (
            <Button variant="outline" asChild>
              <Link href={backHref}>{t("backToSets", lang)}</Link>
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-4 pt-0 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{set.level}</Badge>
          <span className={cn("flex items-center gap-1 text-sm", overTime ? "text-red-500" : "text-muted-foreground")}>
            <Timer className="h-4 w-4" /> {timeLabel} / {set.minutes}:00
          </span>
        </div>
        {set.script && (
          <Button size="sm" variant={speaking ? "secondary" : "outline"} onClick={playScript}>
            {speaking ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
            {speaking ? t("stopAudio", lang) : t("playAudio", lang)}
          </Button>
        )}
      </div>

      <div>
        <div className="mb-1 flex justify-between text-xs text-muted-foreground">
          <span>{t("progress", lang)}</span>
          <span>
            {answeredCount} / {total}
          </span>
        </div>
        <Progress value={(answeredCount / total) * 100} />
      </div>

      {set.passage && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t("passage", lang)}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed">
            {set.passage.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </CardContent>
        </Card>
      )}

      {set.script && (
        <Card className="border-dashed">
          <CardContent className="flex items-center gap-3 py-4 text-sm text-muted-foreground">
            <Volume2 className="h-4 w-4 shrink-0" />
            {t("listeningHint", lang)}
          </CardContent>
        </Card>
      )}

      {set.questions.map((q, index) => {
        const given = answers[q.id] ?? "";
        const correct = isCorrect(q, given);
        return (
          <Card key={q.id} className={cn(checked && (correct ? "border-green-500/60" : "border-red-500/60"))}>
            <CardContent className="space-y-3 py-4">
              <div className="flex gap-2">
                <span className="text-sm font-semibold text-muted-foreground">{index + 1}.</span>
                <p className="text-sm font-medium">{q.prompt}</p>
              </div>
              {q.type === "gap" ? (
                <Input
                  value={given}
                  disabled={checked}
                  placeholder={t("typeAnswer", lang)}
                  onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                  className="max-w-sm"
                />
              ) : (
                <div className="grid gap-2">
                  {(q.options ?? []).map((opt) => (
                    <label
                      key={opt}
                      className={cn(
                        "flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm",
                        given === opt && "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30",
                        checked && opt === q.answer && "border-green-500 bg-green-50 dark:bg-green-950/30",
                        checked && given === opt && !correct && "border-red-500 bg-red-50 dark:bg-red-950/30"
                      )}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        value={opt}
                        checked={given === opt}
                        disabled={checked}
                        onChange={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              )}
              {checked && (
                <div className="space-y-1 text-xs">
                  <p className={correct ? "font-medium text-green-600 dark:text-green-400" : "font-medium text-red-600 dark:text-red-400"}>
                    {correct ? t("correctAnswer", lang) : `${t("incorrectAnswer", lang)} ${q.answer}`}
                  </p>
                  <p className="text-muted-foreground">{q.explanation}</p>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}

      {checked ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              {t("yourScore", lang)}: {score} / {total}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button onClick={reset}>
              <RotateCcw className="mr-2 h-4 w-4" /> {t("tryAgain", lang)}
            </Button>
            {continueAction ? (
              <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={continueAction.onClick}>
                {continueAction.label} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : onBack ? (
              <Button variant="outline" onClick={onBack}>{t("backToSets", lang)}</Button>
            ) : (
              <Button variant="outline" asChild>
                <Link href={backHref}>{t("backToSets", lang)}</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={check} disabled={answeredCount === 0}>
          {t("checkAnswers", lang)}
        </Button>
      )}
    </div>
  );
}
