"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Loader2, PenLine, Sparkles, Timer } from "lucide-react";
import { writingPrompts } from "@/content/ielts";
import { useAuth } from "@/context/AuthContext";
import { logActivity, saveScore } from "@/lib/study-store";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

type Feedback = {
  band: number;
  criteria: { task: number; coherence: number; vocabulary: number; grammar: number };
  summary: string;
  strengths: string[];
  improvements: string[];
  corrections: { original: string; corrected: string; note: string }[];
};

export default function WritingPracticePage() {
  const lang = useLang();
  const { user } = useAuth();
  const [promptId, setPromptId] = useState(writingPrompts[0].id);
  const prompt = writingPrompts.find((p) => p.id === promptId) ?? writingPrompts[0];
  const [essay, setEssay] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const words = essay.split(/\s+/).filter(Boolean).length;
  const minWords = prompt.minWords ?? 250;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSecondsLeft(prompt.minutes * 60);
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s === null) return null;
        if (s <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          toast.warning(t("writingTimeUp", lang));
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  const checkWriting = async () => {
    if (!user) return;
    if (words < 40) {
      toast.error(t("writingTooShort", lang));
      return;
    }
    setLoading(true);
    setFeedback(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/writing-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          essay,
          prompt: prompt.prompt,
          task: promptId === "task1-chart" ? "task1" : "task2",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed");
      setFeedback(data as Feedback);
      saveScore(user.uid, {
        at: new Date().toISOString(),
        kind: "writing",
        label: prompt.task,
        score: Math.round((data.band ?? 0) * 2),
        total: 18,
        band: Number(data.band ?? 0).toFixed(1),
        criteria: data.criteria,
        note: (data.improvements?.[0] || data.summary || "").slice(0, 220),
      });
      logActivity(user.uid, { practice: 1 });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      toast.error(`${t("writingCheckFailed", lang)} ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const timeLabel =
    secondsLeft === null
      ? null
      : `${Math.floor(secondsLeft / 60)}:${`${secondsLeft % 60}`.padStart(2, "0")}`;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("practiceWriting", lang)}</h1>
        <p className="text-sm text-muted-foreground">{t("writingPracticeDesc", lang)}</p>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {writingPrompts.map((p) => (
          <button
            key={p.id}
            onClick={() => {
              setPromptId(p.id);
              setFeedback(null);
              setSecondsLeft(null);
              if (timerRef.current) clearInterval(timerRef.current);
            }}
            className={`rounded-lg border p-3 text-left text-sm transition-colors ${
              p.id === promptId ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30" : "hover:border-indigo-300"
            }`}
          >
            <span className="font-medium">{p.task}</span>
            <span className="mt-1 block text-xs text-muted-foreground">
              {p.minutes} {t("minutes", lang)} · {p.minWords}+ {t("words", lang)}
            </span>
          </button>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{prompt.task}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm leading-relaxed">{prompt.prompt}</p>
          <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">
            {prompt.hints.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm">
          <Badge variant={words >= minWords ? "default" : "secondary"}>
            {words} / {minWords} {t("words", lang)}
          </Badge>
          {timeLabel && (
            <span className="flex items-center gap-1 text-muted-foreground">
              <Timer className="h-4 w-4" /> {timeLabel}
            </span>
          )}
        </div>
        <Button size="sm" variant="outline" onClick={startTimer}>
          <Timer className="mr-2 h-4 w-4" /> {t("startTimer", lang)} ({prompt.minutes} {t("minutes", lang)})
        </Button>
      </div>

      <Textarea
        value={essay}
        onChange={(e) => setEssay(e.target.value)}
        rows={14}
        placeholder={t("writingPlaceholder", lang)}
        className="font-normal leading-relaxed"
      />

      <div className="flex flex-wrap gap-2">
        <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={checkWriting} disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
          {loading ? t("checkingWriting", lang) : t("checkWithAi", lang)}
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        {lang === "id" ? "Perkiraan band dari AI hanya untuk latihan, bukan skor IELTS resmi." : "AI band estimates are practice guidance, not official IELTS scores."}
      </p>

      {feedback && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3 text-base">
              <PenLine className="h-4 w-4" /> {t("aiFeedback", lang)}
              <Badge className="bg-indigo-600">{t("band", lang)} {feedback.band.toFixed(1)}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid gap-2 sm:grid-cols-4">
              {[
                [t("criterionTask", lang), feedback.criteria.task],
                [t("criterionCoherence", lang), feedback.criteria.coherence],
                [t("criterionVocabulary", lang), feedback.criteria.vocabulary],
                [t("criterionGrammar", lang), feedback.criteria.grammar],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-lg border p-2">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="text-lg font-semibold">{Number(value).toFixed(1)}</p>
                  <Progress value={(Number(value) / 9) * 100} className="mt-1 h-1" />
                </div>
              ))}
            </div>
            <p>{feedback.summary}</p>
            {feedback.strengths.length > 0 && (
              <div>
                <p className="font-medium">{t("strengths", lang)}</p>
                <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                  {feedback.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            {feedback.improvements.length > 0 && (
              <div>
                <p className="font-medium">{t("improvements", lang)}</p>
                <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                  {feedback.improvements.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            {feedback.corrections.length > 0 && (
              <div className="space-y-2">
                <p className="font-medium">{t("corrections", lang)}</p>
                {feedback.corrections.map((c, i) => (
                  <div key={`${c.original}-${i}`} className="rounded-lg border p-2 text-xs">
                    <p className="text-red-600 line-through dark:text-red-400">{c.original}</p>
                    <p className="text-green-700 dark:text-green-400">{c.corrected}</p>
                    {c.note && <p className="text-muted-foreground">{c.note}</p>}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
