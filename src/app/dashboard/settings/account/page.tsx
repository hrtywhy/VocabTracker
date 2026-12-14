"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteUser, signOut, updateProfile } from "firebase/auth";
import { deleteDoc, doc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { getVocabularies, deleteVocab } from "@/services/vocabService";
import { getProfile, saveProfile, type UserProfile, DEFAULT_PROFILE } from "@/lib/profile-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Download, Save, Trash2 } from "lucide-react";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

const ACCENTS: UserProfile["accent"][] = ["indigo", "emerald", "rose", "amber", "sky"];

export default function AccountSettingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const lang = useLang();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const stored = getProfile(user.uid);
    setProfile({
      ...stored,
      displayName: stored.displayName || user.displayName || user.email?.split("@")[0] || "",
    });
  }, [user]);

  const save = async () => {
    if (!user) return;
    setBusy("save");
    try {
      const clean: UserProfile = {
        ...profile,
        displayName: profile.displayName.trim().slice(0, 60),
        username: profile.username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 24),
        avatarDataUrl: profile.avatarDataUrl.length > 180000 ? "" : profile.avatarDataUrl,
      };
      saveProfile(user.uid, clean);
      setProfile(clean);
      if (auth.currentUser && clean.displayName && clean.displayName !== auth.currentUser.displayName) {
        await updateProfile(auth.currentUser, { displayName: clean.displayName });
      }
      toast.success(t("profileSaved", lang));
    } catch {
      toast.error(t("profileSaveFailed", lang));
    } finally {
      setBusy(null);
    }
  };

  const onAvatar = async (file: File | null) => {
    if (!file) return;
    if (file.size > 500000) {
      toast.error(t("imageTooLarge", lang));
      return;
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("read failed"));
      reader.readAsDataURL(file);
    });
    const img = document.createElement("img");
    img.src = dataUrl;
    await img.decode().catch(() => undefined);
    const canvas = document.createElement("canvas");
    const size = 128;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const scale = Math.max(size / img.width, size / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
      setProfile((p) => ({ ...p, avatarDataUrl: canvas.toDataURL("image/jpeg", 0.82) }));
    } else {
      setProfile((p) => ({ ...p, avatarDataUrl: dataUrl }));
    }
  };

  const exportWords = async () => {
    if (!user) return;
    setBusy("export");
    try {
      const words = await getVocabularies(user.uid);
      const plain = words.map((w) => ({
        word: w.word, meaning: w.meaning, contextUse: w.contextUse,
        synonyms: w.synonyms, antonyms: w.antonyms, partOfSpeech: w.partOfSpeech,
        topic: w.topic, level: w.level, mastery: w.mastery,
      }));
      const blob = new Blob([JSON.stringify(plain, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "vocabtracker-words.json"; a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error(t("exportFailed", lang));
    } finally {
      setBusy(null);
    }
  };

  const deleteAccount = async () => {
    if (!user) return;
    const ok = window.confirm(t("deleteAccountConfirm", lang));
    if (!ok) return;
    const typed = window.prompt(t("deleteAccountType", lang));
    if (typed !== "DELETE") return;
    setBusy("delete");
    try {
      const words = await getVocabularies(user.uid);
      for (const word of words) await deleteVocab(word.id);
      await deleteDoc(doc(db, "users", user.uid, "vocab", "study_data")).catch(() => undefined);
      await deleteDoc(doc(db, "users", user.uid, "vocab", "profile")).catch(() => undefined);
      try { localStorage.clear(); } catch { /* ignore */ }
      await deleteUser(user);
      await signOut(auth).catch(() => undefined);
      router.push("/login");
    } catch (e) {
      const code = (e as { code?: string })?.code;
      if (code === "auth/requires-recent-login") toast.error(t("deleteNeedsRecentLogin", lang));
      else toast.error(t("deleteAccountFailed", lang));
    } finally {
      setBusy(null);
    }
  };

  if (!user) return null;
  const email = user.email || "";
  const fallback = (profile.displayName || email || "U").slice(0, 2).toUpperCase();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h3 className="text-lg font-medium">{t("accountProfile", lang)}</h3>
        <p className="text-sm text-muted-foreground">{t("accountProfileDesc", lang)}</p>
      </div>
      <Separator />
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("profile", lang)}</CardTitle>
          <CardDescription>{t("profileDesc", lang)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 rounded-xl">
              <AvatarImage src={profile.avatarDataUrl || user.photoURL || ""} alt={profile.displayName} />
              <AvatarFallback className="rounded-xl">{fallback}</AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => void onAvatar(e.target.files?.[0] ?? null)} />
              <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>{t("changePhoto", lang)}</Button>
              {profile.avatarDataUrl && <Button type="button" variant="ghost" size="sm" onClick={() => setProfile((p) => ({ ...p, avatarDataUrl: "" }))}>{t("remove", lang)}</Button>}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="displayName">{t("displayName", lang)}</Label>
              <Input id="displayName" value={profile.displayName} onChange={(e) => setProfile((p) => ({ ...p, displayName: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="username">{t("username", lang)}</Label>
              <Input id="username" value={profile.username} onChange={(e) => setProfile((p) => ({ ...p, username: e.target.value }))} placeholder="your_name" />
              <p className="text-[11px] text-muted-foreground">{t("usernameHint", lang)}</p>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">{t("email", lang)}</Label>
            <Input id="email" value={email} disabled />
          </div>
          <div className="space-y-2">
            <Label>{t("accentColor", lang)}</Label>
            <div className="flex flex-wrap gap-2">
              {ACCENTS.map((accent) => (
                <button key={accent} type="button" aria-label={accent} onClick={() => setProfile((p) => ({ ...p, accent }))}
                  className={`h-8 w-8 rounded-full border-2 ${profile.accent === accent ? "border-foreground" : "border-transparent"}`}
                  style={{ backgroundColor: accent === "indigo" ? "#4f46e5" : accent === "emerald" ? "#10b981" : accent === "rose" ? "#f43f5e" : accent === "amber" ? "#f59e0b" : "#0ea5e9" }} />
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="focus">{t("studyFocus", lang)}</Label>
            <select id="focus" value={profile.studyFocus} onChange={(e) => setProfile((p) => ({ ...p, studyFocus: e.target.value as UserProfile["studyFocus"] }))} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
              <option value="ielts">IELTS</option>
              <option value="general">{t("generalEnglish", lang)}</option>
            </select>
          </div>
          <Button onClick={() => void save()} disabled={busy === "save"} className="bg-indigo-600 hover:bg-indigo-700">
            <Save className="mr-2 h-4 w-4" />{busy === "save" ? t("saving", lang) : t("saveProfile", lang)}
          </Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("yourData", lang)}</CardTitle>
          <CardDescription>{t("yourDataDesc", lang)}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void exportWords()} disabled={busy === "export"}>
            <Download className="mr-2 h-4 w-4" />{t("exportWords", lang)}
          </Button>
        </CardContent>
      </Card>
      <Card className="border-red-200 dark:border-red-900">
        <CardHeader>
          <CardTitle className="text-base text-red-600">{t("dangerZone", lang)}</CardTitle>
          <CardDescription>{t("deleteAccountDesc", lang)}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={() => void deleteAccount()} disabled={busy === "delete"}>
            <Trash2 className="mr-2 h-4 w-4" />{t("deleteAccount", lang)}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
