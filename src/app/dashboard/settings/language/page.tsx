"use client";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useLang, setLang as persistLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

export default function LanguageSettingsPage() {
  const current = useLang();
  const [lang, setLang] = useState<"en" | "id">(current);
  const [dirty, setDirty] = useState(false);

  // keep select in sync when current loads
  if (!dirty && lang !== current) setLang(current);

  const handleSave = () => {
    persistLang(lang);
    setDirty(false);
    toast.success(t("languageSaved", lang));
  };

  return (
    <div className="flex flex-1 flex-col gap-4 pt-0 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("changeLanguage", current)}</h1>
        <p className="text-sm text-muted-foreground">{t("languageDesc", current)}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("language", current)}</CardTitle>
          <CardDescription>{t("languageDesc", current)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="lang">{t("appLanguage", current)}</Label>
            <select id="lang" value={lang} onChange={(e)=>{ setLang(e.target.value as "en"|"id"); setDirty(true); }} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
              <option value="en">English</option>
              <option value="id">Bahasa Indonesia</option>
            </select>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700">{t("applySave", current)}</Button>
            {dirty && <p className="text-xs text-muted-foreground">{t("unsavedChange", current)}</p>}
          </div>
          <p className="text-xs text-muted-foreground">{t("savedChoice", current)}: <span className="font-medium">{current === "id" ? "Bahasa Indonesia" : "English"}</span>.</p>
        </CardContent>
      </Card>
    </div>
  );
}
