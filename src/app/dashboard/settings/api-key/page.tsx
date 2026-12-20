"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function ApiKeySettingsPage() {
  const [key, setKey] = useState("");
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Add AI API KEY</h1>
        <p className="text-sm text-muted-foreground">Connect your own AI key for AI features (saved on this device for now).</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Gemini API Key</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="apikey">API key</Label>
            <Input id="apikey" type="password" value={key} onChange={(e)=>setKey(e.target.value)} placeholder="Paste your key" />
          </div>
          <Button type="button" onClick={()=>{ if(key) localStorage.setItem("vt_gemini_api_key", key); }}>Save</Button>
          <p className="text-xs text-muted-foreground">Sync across devices needs account/cloud storage (planned). For now this key stays in this browser only.</p>
        </CardContent>
      </Card>
    </div>
  );
}
