"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { loadAnnouncement, saveAnnouncement } from "@/lib/site-content";
import { toast } from "sonner";

export default function AdminPage() {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [en, setEn] = useState("");
  const [idText, setIdText] = useState("");
  const [href, setHref] = useState("");
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    // Refresh the token so a newly granted claim shows up without signing out.
    user.getIdTokenResult(true).then((r) => setIsAdmin(r.claims.admin === true)).catch(() => setIsAdmin(false));
    loadAnnouncement().then((a) => {
      if (!a) return;
      setEn(a.text_en); setIdText(a.text_id); setHref(a.href ?? ""); setActive(a.active);
    });
  }, [user]);

  if (!user || isAdmin === null) return null;

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl space-y-3 py-10">
        <h1 className="text-3xl font-semibold tracking-tight">Admin</h1>
        <p className="text-sm text-muted-foreground">
          This account doesn&rsquo;t have admin access. Admin access is granted with a Firebase custom claim; see
          {" "}<code>scripts/set-admin.mjs</code> in the repository.
        </p>
      </div>
    );
  }

  const save = async () => {
    if (href && !/^\/(?!\/)/.test(href) && !/^https:\/\//.test(href)) {
      toast.error("Link must start with / or https://");
      return;
    }
    setBusy(true);
    try {
      await saveAnnouncement({ text_en: en.trim().slice(0, 200), text_id: idText.trim().slice(0, 200), href: href.trim() || undefined, active });
      toast.success("Announcement saved. Everyone sees it on the dashboard.");
    } catch {
      toast.error("Save failed. Check that the Firestore rules are deployed.");
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 pb-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Admin</h1>
        <p className="mt-2 text-sm text-muted-foreground">Visible only to accounts with the admin claim. Changes go live for every learner.</p>
      </header>
      <section className="space-y-4 rounded-3xl border bg-card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Dashboard announcement</h2>
          <div className="flex items-center gap-2">
            <Label htmlFor="ann-active" className="text-sm">Show</Label>
            <Switch id="ann-active" checked={active} onCheckedChange={setActive} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ann-id">Bahasa Indonesia</Label>
          <Textarea id="ann-id" rows={2} maxLength={200} value={idText} onChange={(e) => setIdText(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ann-en">English</Label>
          <Textarea id="ann-en" rows={2} maxLength={200} value={en} onChange={(e) => setEn(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ann-href">Link (optional)</Label>
          <Input id="ann-href" value={href} onChange={(e) => setHref(e.target.value)} placeholder="/dashboard/learn/grammar" />
        </div>
        <Button onClick={save} disabled={busy}>Save announcement</Button>
      </section>
    </div>
  );
}
