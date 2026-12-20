"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { addVocab, getVocabularies } from "@/services/vocabService";
import { WORD_PACKS, type WordPack } from "@/content/word-packs";
import { logActivity } from "@/lib/study-store";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function WordPacksPage() {
  const { user } = useAuth();
  const lang = useLang();
  const id = lang === "id";
  const [have, setHave] = useState<Set<string> | null>(null);
  const [open, setOpen] = useState<string>(WORD_PACKS[0].id);
  const [adding, setAdding] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    getVocabularies(user.uid)
      .then((list) => setHave(new Set(list.map((v) => v.word.toLowerCase()))))
      .catch(() => setHave(new Set()));
  }, [user]);

  if (!user) return null;

  const addPack = async (pack: WordPack) => {
    if (!have) return;
    const missing = pack.words.filter((x) => !have.has(x.word.toLowerCase()));
    if (missing.length === 0) return;
    setAdding(pack.id);
    let added = 0;
    for (const x of missing) {
      try {
        await addVocab({
          word: x.word,
          meaning: x.meaning,
          contextUse: x.example,
          synonyms: [],
          antonyms: [],
          collocations: x.collocations,
          partOfSpeech: x.pos,
          topic: pack.topic,
          level: x.level,
          createdBy: user.uid,
          mastery: "new",
        });
        added += 1;
      } catch { /* keep going */ }
    }
    if (added) logActivity(user.uid, { words: added });
    setHave((h) => new Set([...(h ?? []), ...missing.slice(0, added).map((x) => x.word.toLowerCase())]));
    setAdding(null);
    toast.success(id ? `${added} kata ditambahkan ke Bank Kata.` : `Added ${added} words to your word bank.`);
  };

  const pack = WORD_PACKS.find((p) => p.id === open)!;
  const missingCount = have ? pack.words.filter((x) => !have.has(x.word.toLowerCase())).length : 0;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 pb-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{id ? "Paket kata per topik" : "Topic word packs"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {id
            ? "Sepuluh kata per topik yang sering muncul di Writing Task 2 dan Speaking Part 3, lengkap dengan kolokasi. Tambahkan ke Bank Kata untuk diulas."
            : "Ten words per topic that come up often in Writing Task 2 and Speaking Part 3, with collocations. Add them to your word bank to review."}
        </p>
      </header>

      <div role="tablist" className="flex flex-wrap gap-2">
        {WORD_PACKS.map((p) => (
          <button
            key={p.id}
            role="tab"
            type="button"
            aria-selected={open === p.id}
            onClick={() => setOpen(p.id)}
            className={cn("rounded-full border px-4 py-2 text-sm font-medium", open === p.id ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}
          >
            {id ? p.title_id : p.title}
          </button>
        ))}
      </div>

      <section role="tabpanel" className="rounded-3xl border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight">{id ? pack.title_id : pack.title}</h2>
          <Button onClick={() => addPack(pack)} disabled={!have || missingCount === 0 || adding !== null}>
            {adding === pack.id && <Loader2 className="mr-2 size-4 animate-spin" />}
            {missingCount === 0 && have
              ? (id ? "Semua sudah di Bank Kata" : "All in your word bank")
              : id ? `Tambah ${missingCount} kata` : `Add ${missingCount} ${missingCount === 1 ? "word" : "words"}`}
          </Button>
        </div>
        <ul className="mt-5 divide-y">
          {pack.words.map((x) => {
            const owned = have?.has(x.word.toLowerCase());
            return (
              <li key={x.word} className="flex gap-4 py-3 text-sm">
                <div className="flex-1">
                  <p><span className="font-semibold">{x.word}</span> <span className="text-muted-foreground">{x.pos} · {x.level}</span></p>
                  <p className="mt-0.5">{x.meaning}</p>
                  <p className="mt-0.5 italic text-muted-foreground">{x.example}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{x.collocations.join(" · ")}</p>
                </div>
                {owned && <Check className="mt-1 size-4 shrink-0 text-emerald-600" aria-label={id ? "Sudah ada" : "Already added"} />}
              </li>
            );
          })}
        </ul>
      </section>

      <Link href="/dashboard/review" className="text-sm font-medium underline underline-offset-4">{id ? "Ke Review hari ini" : "Go to today's review"}</Link>
    </div>
  );
}
