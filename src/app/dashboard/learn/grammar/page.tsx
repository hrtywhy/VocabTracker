"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Lightbulb, XCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { dailyGrammarSet, GRAMMAR_CATEGORIES, type GrammarCategory, type GrammarQ } from "@/content/grammar-bank";
import { getExtras, logActivity, saveExtras, todayKey } from "@/lib/study-store";
import { LearnNav } from "@/components/learn/learn-nav";
import { Alert, AlertDescription } from "@/components/ui/alert";

const missedKey = (uid: string) => `vt_grammar_missed_${uid}`;
function readMissed(uid: string): string[] {
  try { return JSON.parse(localStorage.getItem(missedKey(uid)) || "[]"); } catch { return []; }
}
function writeMissed(uid: string, ids: string[]) {
  try { localStorage.setItem(missedKey(uid), JSON.stringify(ids.slice(-60))); } catch { /* ignore */ }
}

type Answer = { pick: number; hinted: boolean };

export default function DailyGrammarPage() {
  const { user } = useAuth();
  const lang = useLang();
  const id = lang === "id";
  const [set, setSet] = useState<GrammarQ[]>([]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [hinted, setHinted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [extras, setExtras] = useState(() => (user ? getExtras(user.uid) : null));
  const today = todayKey();

  useEffect(() => {
    if (!user) return;
    const e = getExtras(user.uid);
    setExtras(e);
    const weak = Object.entries(e.grammar)
      .filter(([, v]) => v.total >= 3)
      .sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total)
      .map(([k]) => k as GrammarCategory);
    setSet(dailyGrammarSet(`${user.uid}-${today}`, weak, readMissed(user.uid)));
  }, [user, today]);

  const q = set[i];
  const answered = q ? answers[q.id] : undefined;

  // The hint removes one wrong option.
  const removed = useMemo(() => {
    if (!q || !hinted) return -1;
    return q.options.findIndex((_, k) => k !== q.answer);
  }, [q, hinted]);

  if (!user) return null;
  const doneToday = extras?.grammarDays.includes(today);

  const pick = (k: number) => {
    if (!q || answered) return;
    setAnswers((a) => ({ ...a, [q.id]: { pick: k, hinted } }));
  };

  const next = () => {
    setHinted(false);
    if (i + 1 < set.length) {
      setI(i + 1);
      return;
    }
    // Finish: update strength per category and the missed list.
    const e = getExtras(user.uid);
    const missed = new Set(readMissed(user.uid));
    for (const item of set) {
      const a = answers[item.id];
      const ok = a?.pick === item.answer;
      const cur = e.grammar[item.cat] ?? { right: 0, total: 0 };
      e.grammar[item.cat] = { right: cur.right + (ok ? 1 : 0), total: cur.total + 1 };
      if (ok) missed.delete(item.id);
      else missed.add(item.id);
    }
    if (!e.grammarDays.includes(today)) e.grammarDays = [...e.grammarDays, today];
    saveExtras(user.uid, e);
    writeMissed(user.uid, Array.from(missed));
    logActivity(user.uid, { practice: 1 });
    setExtras(e);
    setFinished(true);
  };

  const score = set.filter((item) => answers[item.id]?.pick === item.answer).length;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-10">
      <LearnNav />
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{id ? "Grammar harian" : "Daily grammar"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {id
            ? "10 soal setiap hari. Petunjuk menghapus satu pilihan yang salah dan menunjukkan aturannya. Soal yang salah muncul lagi besok."
            : "Ten questions a day. A hint removes one wrong option and shows the rule. Questions you miss come back tomorrow."}
        </p>
      </header>

      {!finished && q && (
        <section className="rounded-3xl border bg-card p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
            <span>{i + 1} / {set.length} · {GRAMMAR_CATEGORIES.find((c) => c.id === q.cat)?.[id ? "id_" : "en"]}</span>
            {doneToday && <span>{id ? "Sudah selesai hari ini, latihan ulang" : "Done today, practising again"}</span>}
          </div>
          <Progress className="mt-3" value={((i + (answered ? 1 : 0)) / set.length) * 100} />
          <p className="mt-6 text-xl font-medium leading-relaxed">{q.q}</p>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {q.options.map((o, k) => {
              const isRight = k === q.answer;
              const chosen = answered?.pick === k;
              return (
                <Button
                  key={o}
                  type="button"
                  variant="outline"
                  disabled={!!answered || k === removed}
                  onClick={() => pick(k)}
                  className={cn(
                    "h-auto justify-start whitespace-normal rounded-xl p-3 text-left font-normal disabled:opacity-100",
                    k === removed && "!opacity-40 line-through",
                    answered && isRight && "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
                    answered && chosen && !isRight && "border-red-400 bg-red-50 dark:bg-red-950/30",
                  )}
                >
                  {o}
                </Button>
              );
            })}
          </div>

          {hinted && !answered && (
            <Alert className="mt-4"><Lightbulb /><AlertDescription><span className="font-semibold text-foreground">{id ? "Aturan: " : "Rule: "}</span>{q.rule}</AlertDescription></Alert>
          )}

          {answered && (
            <div aria-live="polite" className={cn("mt-4 flex gap-2 rounded-xl p-3 text-sm", answered.pick === q.answer ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200" : "bg-red-50 text-red-900 dark:bg-red-950/30 dark:text-red-200")}>
              {answered.pick === q.answer ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : <XCircle className="mt-0.5 size-4 shrink-0" />}
              <span>{q.why} <span className="opacity-80">({q.rule})</span></span>
            </div>
          )}

          <div className="mt-6 flex justify-between gap-3">
            <Button variant="outline" onClick={() => setHinted(true)} disabled={hinted || !!answered}>
              <Lightbulb className="mr-2 size-4" /> {id ? "Petunjuk" : "Hint"}
            </Button>
            <Button onClick={next} disabled={!answered}>
              {i + 1 < set.length ? (id ? "Berikutnya" : "Next") : (id ? "Selesai" : "Finish")}
            </Button>
          </div>
        </section>
      )}

      {finished && (
        <section className="rounded-3xl border bg-card p-6 sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight">{id ? `Skor: ${score} dari ${set.length}` : `You got ${score} of ${set.length}`}</h2>
          <ol className="mt-5 space-y-4">
            {set.map((item, k) => {
              const a = answers[item.id];
              const ok = a?.pick === item.answer;
              return (
                <li key={item.id} className="text-sm">
                  <p className="font-medium">{k + 1}. {item.q.replace("___", `[${item.options[item.answer]}]`)}</p>
                  <p className={cn("mt-1", ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400")}>
                    {ok ? (id ? "Benar" : "Right") : `${id ? "Jawaban Anda" : "You chose"}: ${a ? item.options[a.pick] : "-"}`}
                    {a?.hinted && (id ? " (pakai petunjuk)" : " (with hint)")}
                  </p>
                  <p className="mt-1 text-muted-foreground">{item.why}</p>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {extras && Object.keys(extras.grammar).length > 0 && (
        <section className="rounded-3xl border bg-card p-6" aria-labelledby="gs-title">
          <h2 id="gs-title" className="text-xl font-semibold tracking-tight">{id ? "Kekuatan grammar" : "Grammar strength"}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {GRAMMAR_CATEGORIES.map((c) => {
              const v = extras.grammar[c.id];
              const pct = v && v.total ? Math.round((v.right / v.total) * 100) : null;
              return (
                <li key={c.id} className="text-sm">
                  <div className="flex justify-between">
                    <span>{id ? c.id_ : c.en}</span>
                    <span className="tabular-nums text-muted-foreground">{pct === null ? "–" : `${pct}%`}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-muted">
                    <div className={cn("h-1.5 rounded-full", pct === null ? "" : pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500")} style={{ width: `${pct ?? 0}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <Link href="/dashboard/learn" className="text-sm font-medium underline underline-offset-4">{id ? "Kembali ke Learn" : "Back to Learn"}</Link>
    </div>
  );
}
