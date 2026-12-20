"use client";
import { useEffect, useState } from "react";
import { Sparkles, ShieldCheck, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Older versions asked users to paste a Gemini key, which was kept in
// localStorage but never used. AI now runs on the server with the app's own
// key, so users need nothing. This page explains that and clears any old key.
const LEGACY_KEY = "vt_gemini_api_key";

export default function AiSettingsPage() {
  const [hasLegacyKey, setHasLegacyKey] = useState(false);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    try {
      setHasLegacyKey(Boolean(localStorage.getItem(LEGACY_KEY)));
    } catch {
      setHasLegacyKey(false);
    }
  }, []);

  const clearLegacyKey = () => {
    try {
      localStorage.removeItem(LEGACY_KEY);
    } catch {
      /* storage unavailable */
    }
    setHasLegacyKey(false);
    setCleared(true);
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI settings</h1>
        <p className="text-sm text-muted-foreground">AI features work out of the box. You don&apos;t need your own API key.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="size-4 text-indigo-600" aria-hidden /> Included AI features
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            <li>Word details when you add a new word</li>
            <li>Writing band estimate and corrections</li>
            <li>Speaking transcript and band estimate</li>
          </ul>
          <p className="text-muted-foreground">
            There is a fair-use limit per account so the service stays free. If you reach it, try again later.
          </p>
          <p className="text-xs text-muted-foreground">
            Band estimates are AI guesses to guide your practice. They are not official IELTS scores.
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="size-4 text-emerald-600" aria-hidden /> Old API key on this device
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {hasLegacyKey ? (
            <>
              <p className="text-muted-foreground">
                A Gemini key you saved earlier is still stored in this browser. It is no longer used. Remove it, and consider deleting it in Google AI Studio.
              </p>
              <Button type="button" variant="destructive" onClick={clearLegacyKey}>
                <Trash2 className="mr-2 size-4" aria-hidden /> Remove saved key
              </Button>
            </>
          ) : (
            <p className="text-muted-foreground">
              {cleared ? "Removed. No API key is stored in this browser." : "No API key is stored in this browser."}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
