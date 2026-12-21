"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Monitor, Volume2 } from "lucide-react";
import { getAccent, setAccent as saveAccent, speak, type Accent } from "@/lib/speech";
import { toast } from "sonner";
import { useLang, setLang as persistLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

export default function AppearanceSettingsPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const current = useLang();
  const [lang, setLang] = useState<"en" | "id">(current);
  const [dirty, setDirty] = useState(false);
  const [accent, setAccent] = useState<Accent>("en-GB");
  useEffect(() => { setMounted(true); setAccent(getAccent()); }, []);
  if (!dirty && lang !== current) setLang(current);

  const options = [
    { value: "light", label: t("light", current), icon: Sun },
    { value: "dark", label: t("dark", current), icon: Moon },
    { value: "system", label: t("system", current), icon: Monitor },
  ] as const;

  const handleSaveLanguage = () => {
    persistLang(lang);
    setDirty(false);
    toast.success(t("languageSaved", lang));
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("themeAndLanguage", current)}</h1>
        <p className="text-sm text-muted-foreground">{t("themeDesc", current)}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("theme", current)}</CardTitle>
          <CardDescription>{t("themeDesc", current)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Label>{t("appearance", current)}</Label>
          <div className="grid gap-2 sm:grid-cols-3">
            {options.map((opt) => {
              const Icon = opt.icon;
              const active = mounted && theme === opt.value;
              return (
                <Button key={opt.value} type="button" variant={active ? "default" : "outline"} className="justify-start gap-2" onClick={() => setTheme(opt.value)}>
                  <Icon className="h-4 w-4" />
                  {opt.label}
                </Button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">{t("themeHint", current)}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("language", current)}</CardTitle>
          <CardDescription>{t("languageDesc", current)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="lang">{t("appLanguage", current)}</Label>
            <Select value={lang} onValueChange={(v) => { setLang(v as "en" | "id"); setDirty(true); }}>
              <SelectTrigger id="lang" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="id">Bahasa Indonesia</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleSaveLanguage} className="bg-indigo-600 hover:bg-indigo-700">{t("applySave", current)}</Button>
            {dirty && <p className="text-xs text-muted-foreground">{t("unsavedChange", current)}</p>}
          </div>
          <p className="text-xs text-muted-foreground">{t("savedChoice", current)}: <span className="font-medium">{current === "id" ? "Bahasa Indonesia" : "English"}</span>.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{current === "id" ? "Pengucapan" : "Pronunciation"}</CardTitle>
          <CardDescription>
            {current === "id"
              ? "Aksen yang dipakai tombol 🔊 di semua halaman. Suara berasal dari perangkat Anda."
              : "The accent the 🔊 buttons use everywhere. Voices come from your device."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            {([["en-GB", current === "id" ? "Inggris (UK)" : "British (UK)"], ["en-US", current === "id" ? "Amerika (US)" : "American (US)"]] as const).map(([value, label]) => (
              <Button
                key={value}
                type="button"
                variant={mounted && accent === value ? "default" : "outline"}
                className="justify-start"
                onClick={() => { setAccent(value); saveAccent(value); speak("pronunciation", { lang: value }); }}
              >
                {label}
              </Button>
            ))}
          </div>
          <Button type="button" variant="ghost" size="sm" className="gap-2" onClick={() => speak("Ubiquitous. Meticulous. Schedule.")}>
            <Volume2 className="h-4 w-4" /> {current === "id" ? "Coba suara" : "Test voice"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
