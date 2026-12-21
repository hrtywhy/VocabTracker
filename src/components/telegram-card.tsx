"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Send, Unlink, RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { setTelegramLinkedHere, syncTelegram, telegramFetch } from "@/lib/telegram-client";

type Status = { configured: boolean; linked: boolean; daily: boolean; weekly: boolean };

/** Account → Telegram: link the study bot, choose daily streak reminders and the Sunday report. */
export function TelegramCard({ lang }: { lang: "en" | "id" }) {
  const { user } = useAuth();
  const id = lang === "id";
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      const res = await telegramFetch("/api/telegram/link");
      const s = (await res.json()) as Status;
      setStatus(s);
      setTelegramLinkedHere(user.uid, s.linked);
      return s;
    } catch {
      setStatus({ configured: false, linked: false, daily: true, weekly: true });
    }
  }, [user]);

  useEffect(() => { void refresh(); }, [refresh]);

  // After opening Telegram, check every few seconds until the link shows up (max 2 minutes).
  useEffect(() => {
    if (!waiting || !user) return;
    let n = 0;
    const timer = setInterval(async () => {
      n++;
      const s = await refresh();
      if (s?.linked) {
        setWaiting(false);
        await syncTelegram(user.uid, lang, {}, true).catch(() => undefined);
        toast.success(id ? "Telegram terhubung." : "Telegram connected.");
      } else if (n > 40) setWaiting(false);
    }, 3000);
    return () => clearInterval(timer);
  }, [waiting, user, refresh, lang, id]);

  const connect = async () => {
    setBusy("connect");
    // Open the window first (inside the click) so pop-up blockers allow it, then point it at the bot.
    const win = window.open("about:blank", "_blank");
    try {
      const res = await telegramFetch("/api/telegram/link", { method: "POST" });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "failed");
      if (win) win.location.href = data.url; else window.location.href = data.url;
      setWaiting(true);
    } catch (e) {
      win?.close();
      toast.error(id ? "Tidak bisa membuka Telegram. Coba lagi." : "Couldn't open Telegram. Try again.", { description: e instanceof Error ? e.message : undefined });
    } finally {
      setBusy(null);
    }
  };

  const toggle = async (key: "daily" | "weekly", value: boolean) => {
    if (!user || !status) return;
    setStatus({ ...status, [key]: value });
    try {
      await syncTelegram(user.uid, lang, { [key]: value }, true);
    } catch {
      setStatus(status);
      toast.error(id ? "Gagal menyimpan." : "Couldn't save.");
    }
  };

  const test = async () => {
    if (!user) return;
    setBusy("test");
    try {
      await syncTelegram(user.uid, lang, {}, true);
      const res = await telegramFetch("/api/telegram/test", { method: "POST" });
      if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error || "failed");
      toast.success(id ? "Contoh pesan terkirim ke Telegram." : "Sample messages sent to Telegram.");
    } catch (e) {
      toast.error(id ? "Gagal mengirim." : "Couldn't send.", { description: e instanceof Error ? e.message : undefined });
    } finally {
      setBusy(null);
    }
  };

  const unlink = async () => {
    if (!user) return;
    setBusy("unlink");
    try {
      await telegramFetch("/api/telegram/link", { method: "DELETE" });
      setTelegramLinkedHere(user.uid, false);
      await refresh();
      toast(id ? "Telegram diputus." : "Telegram disconnected.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card id="telegram">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2"><Send className="h-4 w-4 text-sky-500" />Telegram</CardTitle>
        <CardDescription>
          {id
            ? "Pengingat streak di jam pengingatmu (hanya jika belum belajar) dan laporan mingguan setiap Minggu jam 19.00."
            : "A streak reminder at your reminder time (only if you haven't studied yet) and a weekly report every Sunday at 7 pm."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!status ? (
          <p className="text-sm text-muted-foreground">{id ? "Memeriksa..." : "Checking..."}</p>
        ) : !status.configured ? (
          <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
            {id ? "Telegram belum disiapkan di server. Admin perlu menambahkan token bot." : "Telegram isn't set up on the server yet. The admin needs to add the bot token."}
          </p>
        ) : !status.linked ? (
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => void connect()} disabled={busy === "connect"} className="bg-sky-500 text-white hover:bg-sky-600">
              <Send className="mr-2 h-4 w-4" />{id ? "Hubungkan Telegram" : "Connect Telegram"}
            </Button>
            {waiting && (
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <RefreshCw className="h-4 w-4 animate-spin" />
                {id ? "Ketuk Start di Telegram..." : "Tap Start in Telegram..."}
              </span>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="tg-daily" className="flex flex-col items-start gap-0.5">
                <span>{id ? "Pengingat streak harian" : "Daily streak reminder"}</span>
                <span className="text-xs font-normal text-muted-foreground">{id ? "Memakai waktu & hari di Pengingat belajar di atas." : "Uses the time and days from Study reminder above."}</span>
              </Label>
              <Switch id="tg-daily" checked={status.daily} onCheckedChange={(v) => void toggle("daily", v)} />
            </div>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="tg-weekly" className="flex flex-col items-start gap-0.5">
                <span>{id ? "Laporan mingguan" : "Weekly progress report"}</span>
                <span className="text-xs font-normal text-muted-foreground">{id ? "Setiap Minggu, 19.00 waktumu." : "Sundays at 7 pm your time."}</span>
              </Label>
              <Switch id="tg-weekly" checked={status.weekly} onCheckedChange={(v) => void toggle("weekly", v)} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => void test()} disabled={busy === "test"}>
                <Send className="mr-2 h-4 w-4" />{id ? "Kirim contoh" : "Send a sample"}
              </Button>
              <Button variant="ghost" onClick={() => void unlink()} disabled={busy === "unlink"} className="text-muted-foreground">
                <Unlink className="mr-2 h-4 w-4" />{id ? "Putuskan" : "Disconnect"}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
