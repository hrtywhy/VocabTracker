"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, Save, Sparkles, BookMarked } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { addVocab, getVocabularies } from "@/services/vocabService";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import { VOCAB_BANK_NOTES } from "@/content/vocab-bank-notes";

type Generated = {
  word: string;
  meaning: string;
  contextUse: string;
  synonyms: string[];
  antonyms: string[];
  partOfSpeech: "noun" | "verb" | "adj" | "adv" | "phrase";
  topic: string;
  level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  error?: string;
};

const MAX_WORDS = 30;

export default function BulkImportPage() {
  const lang = useLang();
  const router = useRouter();
  const { user } = useAuth();
  const [raw, setRaw] = useState("");
  const [items, setItems] = useState<Generated[]>([]);
  const [progress, setProgress] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingNotes, setLoadingNotes] = useState(false);

  const loadMyNotes = () => {
    setLoadingNotes(true);
    const prepared = VOCAB_BANK_NOTES.map((n) => ({
      word: n.word,
      meaning: n.meaning,
      contextUse: n.contextUse,
      synonyms: n.synonyms,
      antonyms: n.antonyms,
      partOfSpeech: n.partOfSpeech,
      topic: n.topic,
      level: n.level,
    }));
    setItems(prepared);
    setRaw(VOCAB_BANK_NOTES.map((n) => n.word).join("\n"));
    setLoadingNotes(false);
    toast.success(`${prepared.length} ${t("wordsReady", lang)}`);
  };

  const words = Array.from(
    new Set(
      raw
        .split(/[\n,;]+/)
        .map((word) => word.trim())
        .filter((word) => word.length > 0 && word.length <= 60)
    )
  ).slice(0, MAX_WORDS);

  const generate = async () => {
    if (!user || words.length === 0) return;
    setGenerating(true);
    setItems([]);
    setProgress(0);
    const token = await user.getIdToken();

    const generateOne = async (word: string): Promise<Generated> => {
      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ word }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed");
        return {
          word,
          meaning: data.meaning,
          contextUse: data.contextUse,
          synonyms: data.synonyms ?? [],
          antonyms: data.antonyms ?? [],
          partOfSpeech: data.partOfSpeech,
          topic: data.topic,
          level: data.level,
        };
      } catch {
        return {
          word,
          meaning: "",
          contextUse: "",
          synonyms: [],
          antonyms: [],
          partOfSpeech: "noun",
          topic: "General",
          level: "B2",
          error: "AI failed",
        };
      }
    };

    // Three requests at a time keeps the AI endpoint happy while staying fast.
    const results: Generated[] = new Array(words.length);
    let next = 0;
    let done = 0;
    const worker = async () => {
      while (next < words.length) {
        const index = next;
        next += 1;
        results[index] = await generateOne(words[index]);
        done += 1;
        setItems(results.filter(Boolean));
        setProgress(Math.round((done / words.length) * 100));
      }
    };
    await Promise.all(Array.from({ length: Math.min(3, words.length) }, worker));
    setGenerating(false);
  };

  const saveAll = async () => {
    if (!user) return;
    const valid = items.filter((item) => item.meaning.trim().length > 0);
    if (valid.length === 0) {
      toast.error(t("nothingToSave", lang));
      return;
    }
    setSaving(true);
    // The server checks the batch size and the daily import limit first.
    try {
      const token = await user.getIdToken();
      const permit = await fetch("/api/import-permit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ count: valid.length }),
      });
      if (!permit.ok) {
        const data = await permit.json().catch(() => ({}));
        toast.error(data.error || (lang === "id" ? "Import ditolak server." : "The server refused this import."));
        setSaving(false);
        return;
      }
    } catch {
      toast.error(lang === "id" ? "Tidak bisa menghubungi server. Coba lagi." : "Couldn't reach the server. Try again.");
      setSaving(false);
      return;
    }
    let existing = new Set<string>();
    try {
      const current = await getVocabularies(user.uid);
      existing = new Set(current.map((v) => v.word.trim().toLowerCase()));
    } catch {
      // continue; duplicates are better than losing the import
    }
    let saved = 0;
    let skipped = 0;
    for (const item of valid) {
      const key = item.word.trim().toLowerCase();
      if (existing.has(key)) { skipped += 1; continue; }
      try {
        await addVocab({
          word: item.word,
          meaning: item.meaning,
          contextUse: item.contextUse,
          synonyms: item.synonyms,
          antonyms: item.antonyms,
          partOfSpeech: item.partOfSpeech,
          topic: item.topic,
          level: item.level,
          mastery: "new",
          createdBy: user.uid,
        });
        existing.add(key);
        saved += 1;
      } catch {
        // keep going; report the count at the end
      }
    }
    setSaving(false);
    const msg = skipped > 0 ? `${saved} ${t("wordsImported", lang)} · ${skipped} ${t("skipped", lang)}` : `${saved} ${t("wordsImported", lang)}`;
    toast.success(msg);
    if (saved > 0) router.push("/dashboard/bank");
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("bulkImport", lang)}</h1>
        <p className="text-sm text-muted-foreground">{t("bulkImportDesc", lang)}</p>
      </div>

      <Card className="border-indigo-200 bg-indigo-50/60 dark:border-indigo-900/60 dark:bg-indigo-950/20">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <BookMarked className="h-4 w-4 text-indigo-600" />
            {t("myBankNotes", lang)}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-muted-foreground">{t("myBankNotesDesc", lang)}</p>
          <Button variant="outline" onClick={loadMyNotes} disabled={loadingNotes}>
            {loadingNotes ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BookMarked className="mr-2 h-4 w-4" />}
            {t("loadMyNotes", lang)} ({VOCAB_BANK_NOTES.length})
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{t("pasteWords", lang)}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            rows={6}
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            placeholder={"ubiquitous\nalleviate\ncompelling"}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              {Math.max(words.length, items.length)} {t("words", lang)}
            </Badge>
            <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={generate} disabled={generating || words.length === 0}>
              {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              {generating ? t("generatingWords", lang) : t("fillWithAi", lang)}
            </Button>
          </div>
          {generating && <Progress value={progress} />}
        </CardContent>
      </Card>

      {items.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t("preview", lang)}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="divide-y rounded-md border text-sm">
              {items.map((item) => (
                <div key={item.word} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                  <div>
                    <p className="font-medium">{item.word}</p>
                    <p className="text-xs text-muted-foreground">{item.meaning || item.error}</p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="outline">{item.partOfSpeech}</Badge>
                    <Badge variant="secondary">{item.level}</Badge>
                  </div>
                </div>
              ))}
            </div>
            <Button onClick={saveAll} disabled={saving}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {t("saveAll", lang)}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
