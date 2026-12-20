"use client";

import { useCallback, useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { getActivity } from "@/lib/study-store";
import { weekStart, weekXp, XP_RULES } from "@/lib/xp-store";
import { isOptedIn, loadLeaderboard, setOptIn, type LeaderEntry } from "@/lib/leaderboard";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function LeaderboardPage() {
  const { user } = useAuth();
  const lang = useLang();
  const id = lang === "id";
  const [entries, setEntries] = useState<LeaderEntry[] | null>(null);
  const [error, setError] = useState(false);
  const [optedIn, setOpted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [myXp, setMyXp] = useState(0);

  const load = useCallback(() => {
    setError(false);
    loadLeaderboard().then(setEntries).catch(() => {
      setEntries([]);
      setError(true);
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    setOpted(isOptedIn(user.uid));
    setMyXp(weekXp(getActivity(user.uid)));
    load();
  }, [user, load]);

  if (!user) return null;

  const toggle = async (on: boolean) => {
    setBusy(true);
    setOpted(on);
    try {
      await setOptIn(user.uid, on, user.displayName ?? user.email?.split("@")[0]);
    } catch {
      setError(true);
    }
    setBusy(false);
    load();
  };

  const resetAt = weekStart();
  resetAt.setDate(resetAt.getDate() + 7);
  const daysToReset = Math.max(1, Math.ceil((resetAt.getTime() - Date.now()) / 86400000));

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{id ? "Papan peringkat mingguan" : "Weekly leaderboard"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {id
            ? `Diatur ulang setiap Senin, ${daysToReset} hari lagi. Anda punya ${myXp} XP minggu ini.`
            : `Resets every Monday, in ${daysToReset} ${daysToReset === 1 ? "day" : "days"}. You have ${myXp} XP this week.`}
        </p>
      </header>

      <Card className="rounded-3xl p-6 shadow-none">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Label htmlFor="lb-optin" className="text-base font-semibold">{id ? "Tampilkan saya di papan" : "Show me on the board"}</Label>
            <p className="mt-1 text-sm text-muted-foreground">
              {id
                ? "Hanya nama depan dan inisial nama belakang yang terlihat, beserta XP minggu ini."
                : "Only your first name, last initial and this week's XP are shown."}
            </p>
          </div>
          <Switch id="lb-optin" checked={optedIn} disabled={busy} onCheckedChange={toggle} />
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          {id
            ? `XP: ${XP_RULES.word} per kata yang diulas atau ditambah, ${XP_RULES.practice} per latihan, ${XP_RULES.lesson} per pelajaran.`
            : `XP: ${XP_RULES.word} per word reviewed or added, ${XP_RULES.practice} per practice set, ${XP_RULES.lesson} per lesson.`}
        </p>
      </Card>

      <Card className="rounded-3xl p-2 shadow-none sm:p-4" aria-label={id ? "Peringkat" : "Rankings"}>
        {entries === null ? (
          <p className="p-4 text-sm text-muted-foreground">{id ? "Memuat…" : "Loading…"}</p>
        ) : error ? (
          <Alert className="m-2 w-auto"><AlertDescription>
            {id
              ? "Papan belum bisa dimuat. Aturan database untuk papan peringkat mungkin belum dipasang."
              : "The board couldn't load. The database rules for the leaderboard may not be deployed yet."}
          </AlertDescription></Alert>
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-8 text-center">
            <Trophy className="size-8 text-muted-foreground" aria-hidden />
            <p className="text-sm text-muted-foreground">
              {id ? "Belum ada yang ikut minggu ini. Nyalakan tombol di atas untuk jadi yang pertama." : "Nobody has joined this week yet. Turn on the switch above to be first."}
            </p>
          </div>
        ) : (
          <ol>
            {entries.map((e, i) => (
              <li
                key={e.uid}
                className={cn(
                  "flex items-center gap-4 rounded-2xl px-3 py-3 text-sm",
                  e.uid === user.uid && "bg-muted",
                )}
              >
                <span className={cn("w-6 text-right font-semibold tabular-nums", i < 3 ? "text-foreground" : "text-muted-foreground")}>{i + 1}</span>
                <span className="flex-1 font-medium">{e.name}{e.uid === user.uid && (id ? " (Anda)" : " (you)")}</span>
                <span className="font-semibold tabular-nums">{e.xp} XP</span>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}
