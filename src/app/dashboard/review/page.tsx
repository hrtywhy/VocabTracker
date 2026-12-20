"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { getVocabularies, updateMastery } from "@/services/vocabService";
import type { Vocabulary } from "@/types";
import { determineNextReview, stageLabel, type Rating } from "@/lib/srs";
import { logActivity } from "@/lib/study-store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, CheckCircle2, Eye, RotateCcw, Volume2, XCircle } from "lucide-react";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { PronouncePractice, speakWord } from "@/components/vocab/pronounce-practice";

type Mode = "recall" | "choose" | "fill" | "type" | "listen";
type Setting = "mixed" | "cards";

function dueTime(v: Vocabulary): number {
  const value = v.nextReviewAt as unknown as { toDate?: () => Date } | null;
  if (value && typeof value.toDate === "function") return value.toDate().getTime();
  return 0;
}

const norm = (s: string) => s.toLowerCase().trim().replace(/[.,!?;:'"]/g, "").replace(/\s+/g, " ");

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** The example sentence with the word (or a simple inflection of it) blanked out, or null. */
function blanked(v: Vocabulary): string | null {
  if (!v.contextUse) return null;
  const re = new RegExp(`\\b${escapeRe(v.word)}(s|es|ed|d|ing|ly)?\\b`, "i");
  if (!re.test(v.contextUse)) return null;
  return v.contextUse.replace(re, "_____");
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function pickMode(v: Vocabulary, poolSize: number, setting: Setting, round: number): Mode {
  if (setting === "cards" || v.reviewCount === 0) return "recall";
  const modes: Mode[] = ["recall"];
  if (poolSize >= 4) modes.push("choose");
  modes.push("type", "listen");
  if (blanked(v)) modes.push("fill");
  return modes[(hash(v.id) + round) % modes.length];
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const SETTING_KEY = "vt_review_mode";

export default function ReviewPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const lang = useLang();
  const id = lang === "id";

  const [all, setAll] = useState<Vocabulary[]>([]);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [loading, setLoading] = useState(true);
  const [setting, setSetting] = useState<Setting>("mixed");
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<null | { ok: boolean; given: string }>(null);
  const [requeued, setRequeued] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SETTING_KEY);
      if (saved === "cards" || saved === "mixed") setSetting(saved);
    } catch { /* storage blocked */ }
  }, []);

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
          .slice(0, 40)
          .map((w) => w.id);
        setQueue(due);
      })
      .catch(() => setQueue([]))
      .finally(() => setLoading(false));
  }, [user, authLoading, router]);

  const current = useMemo(() => {
    if (!queue) return null;
    const wid = queue[index];
    return all.find((w) => w.id === wid) ?? null;
  }, [queue, index, all]);

  const total = queue?.length ?? 0;
  const mode: Mode = current ? pickMode(current, all.length, setting, index) : "recall";

  const options = useMemo(() => {
    if (!current || mode !== "choose") return [];
    const others = shuffle(all.filter((w) => w.id !== current.id && w.meaning && w.meaning !== current.meaning), hash(current.id) + index)
      .slice(0, 3)
      .map((w) => w.meaning);
    return shuffle([current.meaning, ...others], hash(current.word) + index);
  }, [current, mode, all, index]);

  useEffect(() => {
    setAnswer("");
    setResult(null);
    setRevealed(false);
    if (current && mode === "listen") speakWord(current.word);
    if (current && (mode === "type" || mode === "fill" || mode === "listen")) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [current, mode]);

  const changeSetting = (s: Setting) => {
    setSetting(s);
    try { localStorage.setItem(SETTING_KEY, s); } catch { /* ignore */ }
  };

  const save = async (rating: Rating) => {
    if (!user || !current) return;
    const next = determineNextReview(rating, current);
    try {
      await updateMastery(current.id, next.mastery, next.nextDate, { ease: next.ease, interval: next.interval, lapses: next.lapses });
      setAll((list) => list.map((w) => (w.id === current.id
        ? { ...w, mastery: next.mastery, ease: next.ease, interval: next.interval, lapses: next.lapses, reviewCount: w.reviewCount + 1 }
        : w)));
      logActivity(user.uid, { words: 1 });
      setDone((d) => d + 1);
      if (rating !== "fail") setCorrect((c) => c + 1);
      // A missed word comes back once at the end of this session.
      if (rating === "fail" && queue && !requeued.has(current.id)) {
        setRequeued((s) => new Set(s).add(current.id));
        setQueue([...queue, current.id]);
      }
      setIndex((i) => i + 1);
    } catch {
      toast.error(t("reviewSaveFailed", lang));
    }
  };

  const check = (given: string) => {
    if (!current || result) return;
    let ok = false;
    if (mode === "choose") ok = given === current.meaning;
    else ok = norm(given) === norm(current.word);
    setResult({ ok, given });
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

  const prompts: Record<Mode, string> = {
    recall: id ? "Ingat artinya, lalu buka jawabannya." : "Recall the meaning, then check.",
    choose: id ? "Pilih arti yang benar." : "Choose the right meaning.",
    fill: id ? "Lengkapi kalimatnya dengan kata yang tepat." : "Fill the gap with the word.",
    type: id ? "Ketik kata Inggris untuk arti ini." : "Type the English word for this meaning.",
    listen: id ? "Dengarkan, lalu ketik kata yang Anda dengar." : "Listen, then type the word you hear.",
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 pt-0">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("reviewToday", lang)}</h1>
          <p className="text-sm text-muted-foreground">{t("reviewDesc", lang)}</p>
        </div>
        <div className="flex items-center gap-2">
          <div role="group" aria-label={id ? "Jenis latihan" : "Review style"} className="inline-flex rounded-full border p-0.5 text-xs">
            {(["mixed", "cards"] as Setting[]).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={setting === s}
                onClick={() => changeSetting(s)}
                className={cn("rounded-full px-3 py-1 font-medium", setting === s ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
              >
                {s === "mixed" ? (id ? "Campuran" : "Mixed") : (id ? "Kartu saja" : "Cards only")}
              </button>
            ))}
          </div>
          {total > 0 && <Badge variant="secondary">{Math.min(index, total)} / {total}</Badge>}
        </div>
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
                <Button asChild><Link href="/dashboard/vocab/add">{t("addFirstWord", lang)}</Link></Button>
              ) : (
                <Button asChild variant="outline"><Link href="/dashboard/vocab/pronounce">{id ? "Latihan pengucapan" : "Practise pronunciation"}</Link></Button>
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
              {id ? `${correct} dari ${done} benar` : `${correct} of ${done} right`}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="outline" onClick={() => { setIndex(0); setDone(0); setCorrect(0); }}>
                <RotateCcw className="mr-2 h-4 w-4" /> {t("reviewAgain", lang)}
              </Button>
              <Button asChild><Link href="/dashboard">{t("dashboard", lang)}</Link></Button>
            </div>
          </CardContent>
        </Card>
      )}

      {current && !finished && (
        <Card>
          <CardContent className="space-y-5 py-8">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{current.level}</Badge>
                <Badge variant="outline">{stageLabel(current.mastery, lang)}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">{prompts[mode]}</p>
            </div>

            {/* Prompt */}
            {(mode === "recall" || mode === "choose") && (
              <div className="space-y-1 text-center">
                <div className="flex items-center justify-center gap-2">
                  <p className="text-3xl font-bold tracking-tight">{current.word}</p>
                  <Button size="icon" variant="ghost" onClick={() => speakWord(current.word)} aria-label={t("pronounce", lang)}>
                    <Volume2 className="h-4 w-4" />
                  </Button>
                </div>
                {current.phonetic && <p className="text-sm text-muted-foreground">{current.phonetic}</p>}
                <p className="text-xs text-muted-foreground">{current.partOfSpeech}</p>
              </div>
            )}
            {mode === "type" && (
              <div className="space-y-1 text-center">
                <p className="text-xl font-semibold">{current.meaning}</p>
                <p className="text-xs text-muted-foreground">{current.partOfSpeech} · {current.word.length} {id ? "huruf" : "letters"}</p>
              </div>
            )}
            {mode === "fill" && (
              <p className="text-center text-lg leading-relaxed">{blanked(current)}</p>
            )}
            {mode === "listen" && (
              <div className="flex justify-center">
                <Button variant="outline" size="lg" onClick={() => speakWord(current.word)}>
                  <Volume2 className="mr-2 h-5 w-5" /> {id ? "Putar lagi" : "Play again"}
                </Button>
              </div>
            )}

            {/* Answer area */}
            {mode === "recall" && !revealed && (
              <div className="flex justify-center">
                <Button size="lg" onClick={() => setRevealed(true)}>
                  <Eye className="mr-2 h-4 w-4" /> {t("showMeaning", lang)}
                </Button>
              </div>
            )}

            {mode === "choose" && (
              <div className="grid gap-2 sm:grid-cols-2">
                {options.map((o) => {
                  const isRight = o === current.meaning;
                  const picked = result?.given === o;
                  return (
                    <button
                      key={o}
                      type="button"
                      disabled={!!result}
                      onClick={() => check(o)}
                      className={cn(
                        "rounded-xl border p-3 text-left text-sm transition-colors",
                        !result && "hover:bg-muted",
                        result && isRight && "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
                        result && picked && !isRight && "border-red-400 bg-red-50 dark:bg-red-950/30",
                      )}
                    >
                      {o}
                    </button>
                  );
                })}
              </div>
            )}

            {(mode === "type" || mode === "fill" || mode === "listen") && (
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (answer.trim()) check(answer);
                }}
              >
                <Input
                  ref={inputRef}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={!!result}
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-label={id ? "Jawaban Anda" : "Your answer"}
                  placeholder={id ? "Ketik jawaban" : "Type your answer"}
                />
                <Button type="submit" disabled={!!result || !answer.trim()}>{id ? "Cek" : "Check"}</Button>
              </form>
            )}

            {result && (
              <div
                aria-live="polite"
                className={cn(
                  "flex items-start gap-2 rounded-xl p-3 text-sm",
                  result.ok ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300" : "bg-red-50 text-red-800 dark:bg-red-950/30 dark:text-red-300",
                )}
              >
                {result.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
                <span>
                  {result.ok ? (id ? "Benar." : "Correct.") : (id ? "Belum tepat. Jawabannya: " : "Not quite. The answer is ")}
                  {!result.ok && <strong>{mode === "choose" ? current.meaning : current.word}</strong>}
                </span>
              </div>
            )}

            {(revealed || result) && (
              <>
                <div className="space-y-2 rounded-lg bg-muted/50 p-4 text-sm">
                  <p><span className="font-semibold">{current.word}</span> · {current.meaning}</p>
                  {current.contextUse && <p className="italic text-muted-foreground">“{current.contextUse}”</p>}
                  {current.collocations && current.collocations.length > 0 && (
                    <p className="text-xs text-muted-foreground">{id ? "Kolokasi" : "Collocations"}: {current.collocations.join(", ")}</p>
                  )}
                  {current.wordForms && current.wordForms.length > 0 && (
                    <p className="text-xs text-muted-foreground">{id ? "Bentuk kata" : "Word forms"}: {current.wordForms.join(", ")}</p>
                  )}
                  {current.synonyms?.length > 0 && (
                    <p className="text-xs text-muted-foreground">{t("synonyms", lang)}: {current.synonyms.join(", ")}</p>
                  )}
                </div>

                <PronouncePractice word={current.word} lang={lang} />

                {mode === "recall" ? (
                  <div className="grid gap-2 sm:grid-cols-3">
                    <Button variant="outline" className="border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30" onClick={() => save("fail")}>
                      {t("rateAgain", lang)}
                    </Button>
                    <Button variant="outline" className="border-amber-300 text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/30" onClick={() => save("hard")}>
                      {t("rateHard", lang)}
                    </Button>
                    <Button className="bg-green-600 hover:bg-green-700" onClick={() => save("easy")}>
                      <ArrowRight className="mr-2 h-4 w-4" /> {t("rateEasy", lang)}
                    </Button>
                  </div>
                ) : (
                  <div className="flex justify-end">
                    <Button autoFocus onClick={() => save(result?.ok ? "good" : "fail")}>
                      {id ? "Lanjut" : "Next"} <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
