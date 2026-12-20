"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ClipboardCheck, Headphones, BookOpen, PenLine, Loader2, Sparkles, Timer } from "lucide-react";
import { mockListening, mockReading, writingPrompts, type PracticeSet } from "@/content/ielts";
import { PracticeRunner } from "@/components/practice/practice-runner";
import { useAuth } from "@/context/AuthContext";
import { estimateBand, logActivity, saveScore } from "@/lib/study-store";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

const listeningSet: PracticeSet = {
  id: "mock-listening",
  skill: "listening",
  title: mockListening.title,
  level: "Mock · 10 questions",
  minutes: mockListening.minutes,
  intro: t("mockListeningIntro", "en"),
  script: mockListening.script,
  questions: mockListening.questions,
};

const readingSet: PracticeSet = {
  id: "mock-reading",
  skill: "reading",
  title: mockReading.title,
  level: "Mock · 13 questions",
  minutes: mockReading.minutes,
  intro: "Read the passage and answer all 13 questions. In the real test you would have 60 minutes for three passages.",
  passage: mockReading.passage,
  questions: mockReading.questions,
};

type Stage = "intro" | "listening" | "reading" | "writing" | "result";

export default function MockTestPage() {
  const lang = useLang();
  const { user } = useAuth();
  const [stage, setStage] = useState<Stage>("intro");
  const [listeningScore, setListeningScore] = useState<{ score: number; total: number } | null>(null);
  const [readingScore, setReadingScore] = useState<{ score: number; total: number } | null>(null);
  const [writingBand, setWritingBand] = useState<number | null>(null);
  const [essay, setEssay] = useState("");
  const [checking, setChecking] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const writingPrompt = writingPrompts[1];

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  const startWritingTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSecondsLeft(writingPrompt.minutes * 60);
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

  const words = essay.split(/\s+/).filter(Boolean).length;

  const checkWriting = async () => {
    if (!user) return;
    if (words < 40) {
      toast.error(t("writingTooShort", lang));
      return;
    }
    setChecking(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/writing-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ essay, prompt: writingPrompt.prompt, task: "task2" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed");
      setWritingBand(Number(data.band));
      toast.success(`${t("band", lang)} ${Number(data.band).toFixed(1)}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      toast.error(`${t("writingCheckFailed", lang)} ${message}`);
    } finally {
      setChecking(false);
    }
  };

  const finish = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setStage("result");
    if (user) {
      const l = listeningScore ? estimateBand(listeningScore.score, listeningScore.total) : null;
      const r = readingScore ? estimateBand(readingScore.score, readingScore.total) : null;
      const bands = [l, r, writingBand ? writingBand.toFixed(1) : null].filter((b): b is string => !!b).map(Number);
      const overall = bands.length ? (bands.reduce((a, b) => a + b, 0) / bands.length) : 0;
      saveScore(user.uid, {
        at: new Date().toISOString(),
        kind: "mock",
        label: t("miniMock", lang),
        score: Math.round(overall * 2),
        total: 18,
        band: overall ? (Math.round(overall * 2) / 2).toFixed(1) : undefined,
      });
      logActivity(user.uid, { practice: 1 });
    }
  };

  const restart = () => {
    setStage("intro");
    setListeningScore(null);
    setReadingScore(null);
    setWritingBand(null);
    setEssay("");
    setSecondsLeft(null);
  };

  if (stage === "listening") {
    return (
      <PracticeRunner
        set={{ ...listeningSet, intro: t("mockListeningIntro", lang) }}
        backHref="/dashboard/mock-test"
        onBack={restart}
        onResult={(score, total) => setListeningScore({ score, total })}
        continueAction={{ label: t("continueToReading", lang), onClick: () => setStage("reading") }}
      />
    );
  }

  if (stage === "reading") {
    return (
      <PracticeRunner
        set={readingSet}
        backHref="/dashboard/mock-test"
        onBack={restart}
        onResult={(score, total) => setReadingScore({ score, total })}
        continueAction={{ label: t("continueToWriting", lang), onClick: () => setStage("writing") }}
      />
    );
  }

  if (stage === "writing") {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 pt-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight">{t("mockWritingSection", lang)}</h1>
          <div className="flex items-center gap-2">
            {secondsLeft !== null && (
              <Badge variant="secondary">
                <Timer className="mr-1 h-3 w-3" />
                {Math.floor(secondsLeft / 60)}:{`${secondsLeft % 60}`.padStart(2, "0")}
              </Badge>
            )}
            <Button size="sm" variant="outline" onClick={startWritingTimer}>
              <Timer className="mr-2 h-4 w-4" /> {writingPrompt.minutes} {t("minutes", lang)}
            </Button>
          </div>
        </div>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{writingPrompt.task}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{writingPrompt.prompt}</p>
          </CardContent>
        </Card>
        <div className="flex items-center gap-2 text-sm">
          <Badge variant={words >= writingPrompt.minWords ? "default" : "secondary"}>
            {words} / {writingPrompt.minWords} {t("words", lang)}
          </Badge>
        </div>
        <Textarea value={essay} onChange={(e) => setEssay(e.target.value)} rows={14} placeholder={t("writingPlaceholder", lang)} />
        <div className="flex flex-wrap gap-2">
          <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={checkWriting} disabled={checking}>
            {checking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            {checking ? t("checkingWriting", lang) : t("checkWithAi", lang)}
          </Button>
          <Button variant={writingBand ? "default" : "outline"} onClick={finish} className={writingBand ? "bg-green-600 hover:bg-green-700" : ""}>
            {t("finishTest", lang)}
          </Button>
          {writingBand !== null && <Badge className="bg-indigo-600">{t("band", lang)} {writingBand.toFixed(1)}</Badge>}
        </div>
        <p className="text-xs text-muted-foreground">{t("mockWritingSkip", lang)}</p>
      </div>
    );
  }

  if (stage === "result") {
    const listeningBand = listeningScore ? estimateBand(listeningScore.score, listeningScore.total) : null;
    const readingBand = readingScore ? estimateBand(readingScore.score, readingScore.total) : null;
    const bands = [listeningBand, readingBand, writingBand ? writingBand.toFixed(1) : null]
      .filter((b): b is string => !!b)
      .map(Number);
    const overall = bands.length ? (Math.round((bands.reduce((a, b) => a + b, 0) / bands.length) * 2) / 2).toFixed(1) : "-";

    return (
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 pt-0">
        <h1 className="text-2xl font-bold tracking-tight">{t("mockResult", lang)}</h1>
        <Card>
          <CardContent className="grid gap-3 py-6 sm:grid-cols-4">
            <div className="rounded-lg border p-3 text-center">
              <p className="text-xs text-muted-foreground">{t("overallBand", lang)}</p>
              <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-300">{overall}</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <p className="text-xs text-muted-foreground">{t("practiceListening", lang)}</p>
              <p className="text-2xl font-semibold">{listeningBand ?? "-"}</p>
              <p className="text-xs text-muted-foreground">
                {listeningScore ? `${listeningScore.score}/${listeningScore.total}` : "-"}
              </p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <p className="text-xs text-muted-foreground">{t("practiceReading", lang)}</p>
              <p className="text-2xl font-semibold">{readingBand ?? "-"}</p>
              <p className="text-xs text-muted-foreground">{readingScore ? `${readingScore.score}/${readingScore.total}` : "-"}</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <p className="text-xs text-muted-foreground">{t("practiceWriting", lang)}</p>
              <p className="text-2xl font-semibold">{writingBand ? writingBand.toFixed(1) : "-"}</p>
              <p className="text-xs text-muted-foreground">{writingBand ? t("aiEstimate", lang) : t("notChecked", lang)}</p>
            </div>
          </CardContent>
        </Card>
        <p className="text-xs text-muted-foreground">{t("bandDisclaimer", lang)}</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={restart}>{t("takeMockAgain", lang)}</Button>
          <Button variant="outline" asChild>
            <a href="/dashboard/practice/writing">{t("practiceWriting", lang)}</a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("miniMock", lang)}</h1>
        <p className="text-sm text-muted-foreground">{t("mockDesc", lang)}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: Headphones, title: t("practiceListening", lang), detail: `10 ${t("questions", lang)} · ${mockListening.minutes} ${t("minutes", lang)}` },
          { icon: BookOpen, title: t("practiceReading", lang), detail: `13 ${t("questions", lang)} · ${mockReading.minutes} ${t("minutes", lang)}` },
          { icon: PenLine, title: t("practiceWriting", lang), detail: `Task 2 · ${writingPrompt.minutes} ${t("minutes", lang)}` },
        ].map((item) => (
          <Card key={item.title}>
            <CardContent className="space-y-1 py-4">
              <item.icon className="h-5 w-5 text-indigo-500" />
              <p className="font-medium">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="space-y-3 py-5 text-sm">
          <p className="font-medium">{t("howMockWorks", lang)}</p>
          <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
            <li>{t("mockStep1", lang)}</li>
            <li>{t("mockStep2", lang)}</li>
            <li>{t("mockStep3", lang)}</li>
            <li>{t("mockStep4", lang)}</li>
          </ol>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => setStage("listening")}>
          <ClipboardCheck className="mr-2 h-4 w-4" /> {t("startMock", lang)}
        </Button>
        <Badge variant="secondary" className="self-center">
          ~70 {t("minutes", lang)}
        </Badge>
      </div>
      <Progress value={0} className="h-1" />
      <p className="text-xs text-muted-foreground">{t("mockHint", lang)}</p>
    </div>
  );
}
