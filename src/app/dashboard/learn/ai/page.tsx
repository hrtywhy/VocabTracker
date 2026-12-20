"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { LearnNav } from "@/components/learn/learn-nav";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

type Tool = "check" | "examples" | "breakdown";

type CheckResult = { correct: boolean; corrected: string; issues: { wrong: string; fix: string; why_id: string; why_en: string }[]; tip_id?: string; tip_en?: string };
type ExamplesResult = { examples: { en: string; id: string }[] };
type BreakdownResult = { main: string; parts: { text: string; role_en: string; role_id: string }[]; simple_en: string; meaning_id: string };

const SITUATIONS = ["IELTS Writing", "IELTS Speaking", "study", "work", "travel", "daily life"];
const LEVELS = ["A2", "B1", "B2", "C1"];

export default function AiToolsPage() {
  const { user } = useAuth();
  const lang = useLang();
  const id = lang === "id";
  const [tool, setTool] = useState<Tool>("check");
  const [text, setText] = useState("");
  const [word, setWord] = useState("");
  const [level, setLevel] = useState("B2");
  const [situation, setSituation] = useState("IELTS Writing");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CheckResult | ExamplesResult | BreakdownResult | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);

  const tools: { id: Tool; label: string; desc: string }[] = [
    { id: "check", label: id ? "Cek kalimatku" : "Check my sentence", desc: id ? "Tulis kalimat dengan kata baru. AI membetulkan yang salah saja dan menjelaskan dalam Bahasa Indonesia." : "Write a sentence with a new word. AI fixes only what is wrong and explains it in Bahasa Indonesia." },
    { id: "examples", label: id ? "Contoh kalimat" : "Example sentences", desc: id ? "Empat contoh kalimat sesuai level dan situasi Anda, dengan terjemahan." : "Four example sentences for your level and situation, with translations." },
    { id: "breakdown", label: id ? "Urai kalimat Reading" : "Reading sentence breakdown", desc: id ? "Tempel kalimat sulit dari teks Reading. AI memecahnya per klausa dan menjelaskan strukturnya." : "Paste a hard sentence from a Reading passage. AI splits it into clauses and explains the structure." },
  ];

  const run = async () => {
    if (!user) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/ai-tools", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ mode: tool, text, word, level, situation }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setRemaining(typeof data.remaining === "number" ? data.remaining : null);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const canRun = tool === "examples" ? word.trim().length > 0 : text.trim().length > 0;
  const current = tools.find((x) => x.id === tool)!;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-10">
      <LearnNav />
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{id ? "Alat AI" : "AI tools"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {id ? "Gratis, 30 permintaan per hari untuk ketiga alat." : "Free, 30 requests a day across all three tools."}
          {remaining !== null && (id ? ` Sisa hari ini: ${remaining}.` : ` Left today: ${remaining}.`)}
        </p>
      </header>

      <Tabs value={tool} onValueChange={(v) => { setTool(v as Tool); setResult(null); setError(null); }}>
        <TabsList className="h-auto flex-wrap">
          {tools.map((x) => <TabsTrigger key={x.id} value={x.id}>{x.label}</TabsTrigger>)}
        </TabsList>
      </Tabs>

      <Card className="rounded-3xl shadow-none">
        <CardHeader>
          <CardTitle className="text-xl font-semibold tracking-tight">{current.label}</CardTitle>
          <CardDescription>{current.desc}</CardDescription>
        </CardHeader>
        <CardContent>
        <form
          className="space-y-4"
          onSubmit={(e) => { e.preventDefault(); if (canRun) void run(); }}
        >
          {(tool === "check" || tool === "examples") && (
            <div className="space-y-1.5">
              <Label htmlFor="ai-word">{tool === "check" ? (id ? "Kata yang dilatih (opsional)" : "Word you're practising (optional)") : (id ? "Kata" : "Word")}</Label>
              <Input id="ai-word" value={word} onChange={(e) => setWord(e.target.value)} maxLength={60} placeholder="e.g. alleviate" />
            </div>
          )}
          {tool === "examples" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ai-level">Level</Label>
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger id="ai-level" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>{LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ai-sit">{id ? "Situasi" : "Situation"}</Label>
                <Select value={situation} onValueChange={setSituation}>
                  <SelectTrigger id="ai-sit" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>{SITUATIONS.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
          )}
          {(tool === "check" || tool === "breakdown") && (
            <div className="space-y-1.5">
              <Label htmlFor="ai-text">{tool === "check" ? (id ? "Kalimat Anda" : "Your sentence") : (id ? "Kalimat dari teks" : "Sentence from the passage")}</Label>
              <Textarea id="ai-text" rows={3} value={text} onChange={(e) => setText(e.target.value)} maxLength={tool === "check" ? 600 : 800} />
            </div>
          )}
          <Button type="submit" disabled={!canRun || busy}>
            {busy && <Loader2 className="mr-2 size-4 animate-spin" />}
            {tool === "check" ? (id ? "Cek kalimat" : "Check sentence") : tool === "examples" ? (id ? "Buat contoh" : "Write examples") : (id ? "Urai kalimat" : "Break it down")}
          </Button>
        </form>
        {error && (
          <Alert variant="destructive" className="mt-4"><AlertDescription>{error}</AlertDescription></Alert>
        )}
        </CardContent>
      </Card>

      {result && tool === "check" && "corrected" in result && (
        <Card className="rounded-3xl p-6 shadow-none" aria-live="polite">
          <h2 className="text-xl font-semibold tracking-tight">{result.correct ? (id ? "Kalimat Anda sudah benar" : "Your sentence is correct") : (id ? "Versi yang dibetulkan" : "Corrected version")}</h2>
          {!result.correct && <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm dark:bg-emerald-950/30">{result.corrected}</p>}
          {result.issues?.length > 0 && (
            <ul className="mt-4 space-y-3 text-sm">
              {result.issues.map((x, k) => (
                <li key={k}>
                  <p><span className="text-red-600 line-through">{x.wrong}</span> → <span className="font-medium text-emerald-700 dark:text-emerald-400">{x.fix}</span></p>
                  <p className="mt-0.5 text-muted-foreground">{id ? x.why_id : x.why_en}</p>
                </li>
              ))}
            </ul>
          )}
          {(id ? result.tip_id : result.tip_en) && <p className="mt-4 text-sm text-muted-foreground">{id ? result.tip_id : result.tip_en}</p>}
        </Card>
      )}

      {result && tool === "examples" && "examples" in result && (
        <Card className="rounded-3xl p-6 shadow-none" aria-live="polite">
          <h2 className="text-xl font-semibold tracking-tight">{word}</h2>
          <ol className="mt-4 space-y-3 text-sm">
            {result.examples.map((x, k) => (
              <li key={k}>
                <p className="font-medium">{x.en}</p>
                <p className="text-muted-foreground">{x.id}</p>
              </li>
            ))}
          </ol>
        </Card>
      )}

      {result && tool === "breakdown" && "parts" in result && (
        <Card className="rounded-3xl p-6 shadow-none" aria-live="polite">
          <h2 className="text-xl font-semibold tracking-tight">{id ? "Inti kalimat" : "Core of the sentence"}</h2>
          <p className="mt-2 text-sm font-medium">{result.main}</p>
          <ol className="mt-5 space-y-3 text-sm">
            {result.parts.map((x, k) => (
              <li key={k} className="rounded-xl border p-3">
                <p>{x.text}</p>
                <p className="mt-1 text-xs text-muted-foreground">{id ? x.role_id : x.role_en}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm"><span className="font-semibold">{id ? "Versi sederhana: " : "In plain English: "}</span>{result.simple_en}</p>
          <p className="mt-2 text-sm"><span className="font-semibold">{id ? "Artinya: " : "Meaning in Indonesian: "}</span>{result.meaning_id}</p>
        </Card>
      )}
    </div>
  );
}
