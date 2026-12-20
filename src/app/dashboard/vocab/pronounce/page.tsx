"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { getVocabularies } from "@/services/vocabService";
import { getDailyWords } from "@/content/daily-words";
import { todayKey } from "@/lib/study-store";
import type { Vocabulary } from "@/types";
import { Button } from "@/components/ui/button";
import { PronouncePractice } from "@/components/vocab/pronounce-practice";

type Item = { word: string; meaning: string; example?: string; phonetic?: string };

export default function PronouncePage() {
  const { user } = useAuth();
  const lang = useLang();
  const id = lang === "id";
  const [words, setWords] = useState<Vocabulary[] | null>(null);
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!user) return;
    getVocabularies(user.uid).then(setWords).catch(() => setWords([]));
  }, [user]);

  const items: Item[] = useMemo(() => {
    if (words && words.length > 0) {
      // Words you are still learning first.
      return [...words]
        .sort((a, b) => (a.mastery === "mastered" ? 1 : 0) - (b.mastery === "mastered" ? 1 : 0))
        .slice(0, 20)
        .map((w) => ({ word: w.word, meaning: w.meaning, example: w.contextUse, phonetic: w.phonetic }));
    }
    return getDailyWords(todayKey(), 10).map((w) => ({ word: w.word, meaning: w.meaning, example: w.example }));
  }, [words]);

  const item = items[i % Math.max(1, items.length)];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 pb-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{id ? "Latihan pengucapan" : "Pronunciation practice"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {id
            ? "Dengarkan kata, rekam suara Anda selama 5 detik, lalu bandingkan. Rekaman tidak dikirim ke mana pun."
            : "Listen, record yourself for 5 seconds, then compare. Recordings stay on this device."}
        </p>
      </header>

      {words === null ? (
        <div className="h-64 rounded-3xl bg-muted/50" />
      ) : item ? (
        <section className="rounded-3xl border bg-card p-6 sm:p-8">
          <p className="text-sm text-muted-foreground">{(i % items.length) + 1} / {items.length}{words.length === 0 && (id ? " · kata harian" : " · daily words")}</p>
          <p className="mt-3 text-4xl font-semibold tracking-tight">{item.word}</p>
          {item.phonetic && <p className="mt-1 text-sm text-muted-foreground">{item.phonetic}</p>}
          <p className="mt-3 text-sm">{item.meaning}</p>
          {item.example && <p className="mt-2 text-sm italic text-muted-foreground">“{item.example}”</p>}
          <PronouncePractice word={item.word} lang={lang} className="mt-6" />
          <div className="mt-6 flex justify-between">
            <Button variant="outline" onClick={() => setI((n) => Math.max(0, n - 1))} disabled={i === 0}>
              <ArrowLeft className="mr-2 h-4 w-4" /> {id ? "Sebelumnya" : "Previous"}
            </Button>
            <Button onClick={() => setI((n) => n + 1)}>
              {id ? "Berikutnya" : "Next"} <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </section>
      ) : null}

      <Link href="/dashboard/review" className="text-sm font-medium underline underline-offset-4">
        {id ? "Kembali ke Review" : "Back to Review"}
      </Link>
    </div>
  );
}
