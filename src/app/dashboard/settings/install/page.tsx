"use client";

import { useEffect, useState } from "react";
import { BellRing, CheckCircle2, Download, Laptop, Smartphone, WifiOff, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLang } from "@/hooks/use-lang";
import { canPromptInstall, detectPlatform, isRunningAsApp, onInstallChange, promptInstall, type Platform } from "@/lib/install-prompt";

type Steps = { en: string; id: string }[];

const GUIDES: Record<Platform, { label: [string, string]; browser: [string, string]; steps: Steps }> = {
  ios: {
    label: ["iPhone", "iPhone"],
    browser: ["Use Safari (on iOS 16.4+ Chrome works too).", "Pakai Safari (di iOS 16.4+ Chrome juga bisa)."],
    steps: [
      { en: "Open vocabtracker.pages.dev in Safari.", id: "Buka vocabtracker.pages.dev di Safari." },
      { en: "Tap the Share button (square with an arrow up) at the bottom or top of the screen.", id: "Ketuk tombol Bagikan (kotak dengan panah ke atas) di bawah atau atas layar." },
      { en: "Scroll down and tap “Add to Home Screen”.", id: "Gulir ke bawah, ketuk “Tambah ke Layar Utama”." },
      { en: "Keep the name VocabTracker and tap “Add”.", id: "Biarkan nama VocabTracker, lalu ketuk “Tambah”." },
      { en: "Open VocabTracker from your home screen. Allow notifications there for study reminders.", id: "Buka VocabTracker dari layar utama. Izinkan notifikasi di sana untuk pengingat belajar." },
    ],
  },
  android: {
    label: ["Android", "Android"],
    browser: ["Use Chrome, Edge or Samsung Internet.", "Pakai Chrome, Edge atau Samsung Internet."],
    steps: [
      { en: "Open vocabtracker.pages.dev in Chrome.", id: "Buka vocabtracker.pages.dev di Chrome." },
      { en: "Tap the “Install app” button on this page, or the ⋮ menu at the top right.", id: "Ketuk tombol “Pasang aplikasi” di halaman ini, atau menu ⋮ di kanan atas." },
      { en: "Choose “Install app” (or “Add to Home screen”).", id: "Pilih “Instal aplikasi” (atau “Tambahkan ke Layar utama”)." },
      { en: "Tap “Install” to confirm.", id: "Ketuk “Instal” untuk konfirmasi." },
      { en: "Find VocabTracker on your home screen or app drawer.", id: "Temukan VocabTracker di layar utama atau daftar aplikasi." },
    ],
  },
  desktop: {
    label: ["Computer", "Komputer"],
    browser: ["Windows, Mac or Linux with Chrome or Edge. Firefox can't install web apps.", "Windows, Mac atau Linux dengan Chrome atau Edge. Firefox tidak bisa memasang aplikasi web."],
    steps: [
      { en: "Open vocabtracker.pages.dev in Chrome or Edge.", id: "Buka vocabtracker.pages.dev di Chrome atau Edge." },
      { en: "Click the “Install app” button on this page, or the install icon (a screen with an arrow) at the right of the address bar.", id: "Klik tombol “Pasang aplikasi” di halaman ini, atau ikon instal (layar dengan panah) di kanan bilah alamat." },
      { en: "Click “Install”.", id: "Klik “Instal”." },
      { en: "VocabTracker opens in its own window. Pin it to the taskbar or dock if you like.", id: "VocabTracker terbuka di jendelanya sendiri. Sematkan ke taskbar atau dock bila perlu." },
    ],
  },
  "mac-safari": {
    label: ["Mac Safari", "Mac Safari"],
    browser: ["Needs Safari 17 (macOS Sonoma) or newer.", "Butuh Safari 17 (macOS Sonoma) atau lebih baru."],
    steps: [
      { en: "Open vocabtracker.pages.dev in Safari.", id: "Buka vocabtracker.pages.dev di Safari." },
      { en: "In the menu bar, choose File → “Add to Dock”.", id: "Di bilah menu, pilih File → “Tambahkan ke Dock”." },
      { en: "Click “Add”.", id: "Klik “Tambah”." },
      { en: "Open VocabTracker from the Dock or Launchpad.", id: "Buka VocabTracker dari Dock atau Launchpad." },
    ],
  },
};

export default function InstallAppPage() {
  const lang = useLang();
  const id = lang === "id";
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [installed, setInstalled] = useState(false);
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    setPlatform(detectPlatform());
    setInstalled(isRunningAsApp());
    const sync = () => setCanInstall(canPromptInstall());
    sync();
    return onInstallChange(sync);
  }, []);

  const install = async () => {
    const ok = await promptInstall();
    if (ok) toast.success(id ? "VocabTracker sedang dipasang." : "VocabTracker is being installed.");
  };

  const perks = [
    { icon: Zap, en: "Opens in one tap from your home screen, full screen without browser bars.", id: "Terbuka sekali ketuk dari layar utama, layar penuh tanpa bilah browser." },
    { icon: WifiOff, en: "Pages you visited keep working without internet.", id: "Halaman yang pernah dibuka tetap jalan tanpa internet." },
    { icon: BellRing, en: "Daily study reminders as phone notifications.", id: "Pengingat belajar harian sebagai notifikasi." },
  ];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{id ? "Pasang Aplikasi" : "Install App"}</h1>
        <p className="text-sm text-muted-foreground">
          {id
            ? "Pasang VocabTracker di HP atau komputer seperti aplikasi biasa. Gratis, tanpa app store, dan hanya butuh beberapa detik."
            : "Put VocabTracker on your phone or computer like a normal app. Free, no app store, and it takes a few seconds."}
        </p>
      </div>

      {installed ? (
        <Card className="border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <CardContent className="flex items-center gap-3 p-5 text-sm">
            <CheckCircle2 className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
            {id ? "Anda sedang memakai VocabTracker sebagai aplikasi. Sudah terpasang!" : "You're using VocabTracker as an app. It's installed!"}
          </CardContent>
        </Card>
      ) : canInstall ? (
        <Card className="border-indigo-200 bg-indigo-50 dark:border-indigo-900/60 dark:bg-indigo-950/30">
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm">{id ? "Browser Anda bisa memasang VocabTracker langsung." : "Your browser can install VocabTracker right now."}</p>
            <Button onClick={install} className="gap-2">
              <Download className="size-4" aria-hidden /> {id ? "Pasang aplikasi" : "Install app"}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{id ? "Kenapa dipasang?" : "Why install?"}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3 text-sm">
            {perks.map((p) => (
              <li key={p.en} className="flex items-start gap-3">
                <p.icon className="mt-0.5 size-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden />
                <span className="text-muted-foreground">{id ? p.id : p.en}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{id ? "Cara memasang" : "How to install"}</CardTitle>
          <CardDescription>{id ? "Kami memilih perangkat Anda. Pilih yang lain bila perlu." : "We picked your device. Choose another one if needed."}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={platform} onValueChange={(v) => setPlatform(v as Platform)}>
            <TabsList className="grid h-auto w-full grid-cols-2 sm:grid-cols-4">
              {(Object.keys(GUIDES) as Platform[]).map((p) => (
                <TabsTrigger key={p} value={p} className="min-w-0 gap-1.5 truncate text-xs sm:text-sm">
                  {p === "ios" || p === "android" ? <Smartphone className="size-3.5" aria-hidden /> : <Laptop className="size-3.5" aria-hidden />}
                  {GUIDES[p].label[id ? 1 : 0]}
                </TabsTrigger>
              ))}
            </TabsList>
            {(Object.keys(GUIDES) as Platform[]).map((p) => (
              <TabsContent key={p} value={p} className="mt-4 space-y-3">
                <p className="text-sm text-muted-foreground">{GUIDES[p].browser[id ? 1 : 0]}</p>
                <ol className="space-y-3">
                  {GUIDES[p].steps.map((s, i) => (
                    <li key={s.en} className="flex items-start gap-3 text-sm">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background">{i + 1}</span>
                      <span className="pt-0.5">{id ? s.id : s.en}</span>
                    </li>
                  ))}
                </ol>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        {id
          ? "Tidak melihat opsi pasang? Pastikan Anda tidak di mode penyamaran, lalu muat ulang halaman. Data Anda tetap sama di aplikasi dan di browser."
          : "Don't see an install option? Make sure you're not in a private/incognito window, then reload the page. Your words and progress are the same in the app and in the browser."}
      </p>
    </div>
  );
}
