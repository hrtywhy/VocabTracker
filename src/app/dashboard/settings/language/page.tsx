"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export default function LanguageSettingsPage() {
  const [lang, setLang] = useState("en");
  return (
    <div className="flex flex-1 flex-col gap-4 pt-0 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Change Language</h1>
        <p className="text-sm text-muted-foreground">Choose the app language (saved on this device for now).</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Language</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <Label htmlFor="lang">App language</Label>
          <select id="lang" value={lang} onChange={(e)=>setLang(e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
            <option value="en">English</option>
            <option value="id">Bahasa Indonesia</option>
          </select>
          <p className="text-xs text-muted-foreground">Full translation will be added in a later version.</p>
        </CardContent>
      </Card>
    </div>
  );
}
