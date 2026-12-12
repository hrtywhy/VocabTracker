"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const LANG_KEY = "vocabtracker-language";

export default function LanguageSettingsPage() {
  const [lang, setLang] = useState("en");
  const [savedLang, setSavedLang] = useState("en");

  useEffect(() => {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored) {
      setLang(stored);
      setSavedLang(stored);
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem(LANG_KEY, lang);
    setSavedLang(lang);
    toast.success("Language preference saved.");
  };

  return (
    <div className="flex flex-1 flex-col gap-4 pt-0 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Change Language</h1>
        <p className="text-sm text-muted-foreground">Choose the app language (saved on this device for now).</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Language</CardTitle>
          <CardDescription>Pick a language, then click Apply to save it.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="lang">App language</Label>
            <select id="lang" value={lang} onChange={(e)=>setLang(e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
              <option value="en">English</option>
              <option value="id">Bahasa Indonesia</option>
            </select>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700">Apply / Save</Button>
            {savedLang !== lang && <p className="text-xs text-muted-foreground">Unsaved change</p>}
          </div>
          <p className="text-xs text-muted-foreground">Full translation will be added in a later version. Your saved choice: <span className="font-medium">{savedLang === "id" ? "Bahasa Indonesia" : "English"}</span>.</p>
        </CardContent>
      </Card>
    </div>
  );
}
