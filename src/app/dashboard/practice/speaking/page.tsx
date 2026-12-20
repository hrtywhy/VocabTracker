"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Loader2, Mic, Square, Sparkles, Timer, RotateCcw } from "lucide-react";
import { speakingPrompts } from "@/content/ielts";
import { useAuth } from "@/context/AuthContext";
import { logActivity, saveScore } from "@/lib/study-store";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

type Feedback = {
  transcript: string;
  band: number;
  criteria: { fluency: number; lexical: number; grammar: number; pronunciation: number };
  summary: string;
  strengths: string[];
  improvements: string[];
  fillerWords: string;
};

function writeString(view: DataView, offset: number, value: string) {
  for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
}

async function blobToWavBase64(blob: Blob): Promise<string> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
  await ctx.close();

  const sampleRate = 16000;
  const frames = Math.max(1, Math.ceil(decoded.duration * sampleRate));
  const offline = new OfflineAudioContext(1, frames, sampleRate);
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start();
  const rendered = await offline.startRendering();
  const samples = rendered.getChannelData(0);

  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, "data");
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export default function SpeakingPage() {
  const lang = useLang();
  const { user } = useAuth();
  const [promptId, setPromptId] = useState(speakingPrompts[0].id);
  const prompt = speakingPrompts.find((p) => p.id === promptId) ?? speakingPrompts[0];
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [prepLeft, setPrepLeft] = useState<number | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const blobRef = useRef<Blob | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prepRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopCleanup = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    return () => {
      stopCleanup();
      if (prepRef.current) clearInterval(prepRef.current);
      if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error(t("micUnsupported", lang));
      return;
    }
    setFeedback(null);
    setAudioUrl(null);
    blobRef.current = null;
    setSeconds(0);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        blobRef.current = blob;
        setAudioUrl(URL.createObjectURL(blob));
        stopCleanup();
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
      timerRef.current = setInterval(() => {
        setSeconds((value) => {
          if (value + 1 >= prompt.speakSeconds) {
            recorderRef.current?.stop();
            setRecording(false);
            return prompt.speakSeconds;
          }
          return value + 1;
        });
      }, 1000);
    } catch {
      toast.error(t("micPermission", lang));
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    setRecording(false);
  };

  const startPrep = () => {
    if (prepRef.current) clearInterval(prepRef.current);
    setPrepLeft(prompt.prepSeconds);
    prepRef.current = setInterval(() => {
      setPrepLeft((value) => {
        if (value === null) return null;
        if (value <= 1) {
          if (prepRef.current) clearInterval(prepRef.current);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
  };

  const checkSpeaking = async () => {
    if (!user) return;
    if (!blobRef.current && typed.trim().length < 30) {
      toast.error(t("speakingEmpty", lang));
      return;
    }
    setChecking(true);
    setFeedback(null);
    try {
      const token = await user.getIdToken();
      let audio: string | undefined;
      let mimeType: string | undefined;
      if (blobRef.current) {
        const base64 = await blobToWavBase64(blobRef.current);
        audio = base64;
        mimeType = "audio/wav";
      }
      const res = await fetch("/api/speaking-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          audio,
          mimeType,
          transcript: typed.trim() || undefined,
          prompt: `${prompt.cue} ${prompt.questions.join(" ")}`,
          part: prompt.part,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed");
      setFeedback(data as Feedback);
      saveScore(user.uid, {
        at: new Date().toISOString(),
        kind: "speaking",
        label: prompt.title,
        score: Math.round(Number(data.band) * 2),
        total: 18,
        band: Number(data.band).toFixed(1),
        criteria: data.criteria,
        note: (data.improvements?.[0] || data.summary || "").slice(0, 220),
      });
      logActivity(user.uid, { practice: 1 });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      toast.error(`${t("speakingCheckFailed", lang)} ${message}`);
    } finally {
      setChecking(false);
    }
  };

  const reset = () => {
    setFeedback(null);
    setAudioUrl(null);
    blobRef.current = null;
    setTyped("");
    setSeconds(0);
  };

  const timeLabel = `${Math.floor(seconds / 60)}:${`${seconds % 60}`.padStart(2, "0")}`;
  const hasAnyRecording = !!audioUrl;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("practiceSpeaking", lang)}</h1>
        <p className="text-sm text-muted-foreground">{t("speakingPracticeDesc", lang)}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[1, 2, 3].map((part) => (
          <Button
            key={part}
            size="sm"
            variant={prompt.part === part ? "default" : "outline"}
            onClick={() => {
              const first = speakingPrompts.find((p) => p.part === part);
              if (first) {
                setPromptId(first.id);
                reset();
              }
            }}
          >
            {t("part", lang)} {part}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {speakingPrompts
          .filter((p) => p.part === prompt.part)
          .map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setPromptId(p.id);
                reset();
              }}
              className={`rounded-md border px-3 py-1.5 text-sm ${
                p.id === promptId ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30" : "hover:border-indigo-300"
              }`}
            >
              {p.title}
            </button>
          ))}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            {prompt.title}
            <Badge variant="secondary">
              <Timer className="mr-1 h-3 w-3" />
              {prompt.speakSeconds}s
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm">{prompt.cue}</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {prompt.questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
          {prompt.prepSeconds > 0 && (
            <div className="flex items-center gap-2 pt-1">
              <Button size="sm" variant="outline" onClick={startPrep}>
                <Timer className="mr-2 h-4 w-4" /> {t("prepare", lang)} {prompt.prepSeconds / 60} {t("minutes", lang)}
              </Button>
              {prepLeft !== null && (
                <Badge variant={prepLeft === 0 ? "default" : "secondary"}>
                  {prepLeft === 0 ? t("prepDone", lang) : `${prepLeft}s`}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-6">
          <div className="flex items-center gap-2">
            {!recording ? (
              <Button className="bg-red-600 hover:bg-red-700" size="lg" onClick={startRecording}>
                <Mic className="mr-2 h-5 w-5" /> {t("recordAnswer", lang)}
              </Button>
            ) : (
              <Button variant="outline" size="lg" onClick={stopRecording}>
                <Square className="mr-2 h-5 w-5" /> {t("stopRecording", lang)} {timeLabel}
              </Button>
            )}
            <Progress value={(seconds / prompt.speakSeconds) * 100} className="h-1 w-24" />
          </div>
          {hasAnyRecording && (
            <div className="flex w-full flex-col items-center gap-2">
              <audio controls src={audioUrl ?? undefined} className="w-full max-w-md" />
              <Button size="sm" variant="ghost" onClick={reset}>
                <RotateCcw className="mr-2 h-4 w-4" /> {t("reRecord", lang)}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-2">
        <p className="text-sm font-medium">{t("orTypeAnswer", lang)}</p>
        <Textarea value={typed} onChange={(e) => setTyped(e.target.value)} rows={4} placeholder={t("speakingTypePlaceholder", lang)} />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={checkSpeaking} disabled={checking}>
          {checking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
          {checking ? t("checkingSpeaking", lang) : t("checkWithAi", lang)}
        </Button>
      </div>

      {feedback && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3 text-base">
              {t("aiFeedback", lang)}
              <Badge className="bg-indigo-600">
                {t("band", lang)} {feedback.band.toFixed(1)}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid gap-2 sm:grid-cols-4">
              {[
                [t("criterionFluency", lang), feedback.criteria.fluency],
                [t("criterionVocabulary", lang), feedback.criteria.lexical],
                [t("criterionGrammar", lang), feedback.criteria.grammar],
                [t("criterionPronunciation", lang), feedback.criteria.pronunciation],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-lg border p-2">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="text-lg font-semibold">{Number(value).toFixed(1)}</p>
                  <Progress value={(Number(value) / 9) * 100} className="mt-1 h-1" />
                </div>
              ))}
            </div>
            <p>{feedback.summary}</p>
            {feedback.fillerWords && <p className="text-xs text-muted-foreground">{feedback.fillerWords}</p>}
            {feedback.transcript && (
              <div>
                <p className="font-medium">{t("transcript", lang)}</p>
                <p className="rounded-lg bg-muted/60 p-3 text-muted-foreground">{feedback.transcript}</p>
              </div>
            )}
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
          </CardContent>
        </Card>
      )}
    </div>
  );
}
