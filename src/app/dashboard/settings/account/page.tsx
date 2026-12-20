"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteUser, EmailAuthProvider, reauthenticateWithCredential, signOut, updatePassword, updateProfile } from "firebase/auth";
import { deleteDoc, doc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { getVocabularies, deleteVocab } from "@/services/vocabService";
import { getProfile, saveProfile, type UserProfile, DEFAULT_PROFILE } from "@/lib/profile-store";
import { deviceReminderOn, deviceReminderSupported, disableDeviceReminder, enableDeviceReminder, writeReminderState } from "@/lib/device-reminder";
import { getReminder, saveReminder, type StudyReminder, DEFAULT_REMINDER, downloadReminderIcs, googleCalendarUrl } from "@/lib/study-reminder";
import { CalendarDays, Mail } from "lucide-react";
import { getPlan, savePlan, getDaysToExam, type StudyPlan } from "@/lib/study-store";
import { getSyncState, subscribeSyncState, type SyncState } from "@/lib/study-sync";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Download, LogOut, Save, Trash2 } from "lucide-react";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

const ACCENTS: UserProfile["accent"][] = ["indigo", "emerald", "rose", "amber", "sky"];
const BANDS = ["5.0", "5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"];

export default function AccountSettingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const lang = useLang();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [plan, setPlan] = useState<StudyPlan>({ examDate: "", targetBand: "6.5", dailyGoal: 10 });
  const [reminder, setReminder] = useState<StudyReminder>(DEFAULT_REMINDER);
  const [deviceOn, setDeviceOn] = useState(false);
  const [syncState, setSyncState] = useState<SyncState>("idle");
  const [busy, setBusy] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (!user) return;
    const stored = getProfile(user.uid);
    setProfile({
      ...stored,
      displayName: stored.displayName || user.displayName || user.email?.split("@")[0] || "",
    });
    setPlan(getPlan(user.uid));
    setDeviceOn(deviceReminderOn(user.uid));
    const saved = getReminder(user.uid);
    // Default the reminder address to the account email (the only one the server will send to).
    setReminder(saved.email ? saved : { ...saved, email: (user.email || "").toLowerCase() });
  }, [user]);

  useEffect(() => {
    setSyncState(getSyncState());
    return subscribeSyncState(setSyncState);
  }, []);

  const saveProfileAll = async () => {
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

  const saveStudyPlan = () => {
    if (!user) return;
    const safe: StudyPlan = {
      examDate: plan.examDate,
      targetBand: plan.targetBand,
      dailyGoal: Math.max(1, Math.min(100, Number(plan.dailyGoal) || 10)),
    };
    savePlan(user.uid, safe);
    setPlan(safe);
    toast.success(t("studyPlanSaved", lang));
  };

  const saveReminderSettings = () => {
    if (!user) return;
    const safe: StudyReminder = {
      ...reminder,
      email: reminder.email.trim().toLowerCase(),
      time: /^\d{2}:\d{2}$/.test(reminder.time) ? reminder.time : "14:00",
      days: reminder.days.length ? reminder.days : [0,1,2,3,4,5,6],
    };
    saveReminder(user.uid, safe);
    setReminder(safe);
    void writeReminderState(user.uid);
    toast.success(lang === "id" ? "Pengingat disimpan." : "Reminder saved.");
  };

  const sendReminderEmail = async () => {
    if (!user) return;
    const email = reminder.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error(lang === "id" ? "Masukkan email yang valid." : "Enter a valid email address."); return; }
    setBusy("reminder");
    try {
      saveReminder(user.uid, { ...reminder, email });
      const token = await user.getIdToken();
      const res = await fetch("/api/reminder-email", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ email, time: reminder.time, days: reminder.days }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const code = (data as { error?: string }).error;
        if (code === "email_mismatch") {
          toast.error(lang === "id" ? "Pengingat email hanya bisa dikirim ke email akunmu. Untuk email lain, gunakan tombol kalender/unduh .ics." : "Email reminders can only go to your account email. For another address, use the calendar or .ics button.");
          return;
        }
        if (code === "email_unverified") {
          toast.error(lang === "id" ? "Verifikasi emailmu dulu (cek kotak masuk), lalu coba lagi." : "Verify your email first (check your inbox), then try again.");
          return;
        }
        if (res.status === 429) {
          toast.error((data as { error?: string }).error || (lang === "id" ? "Batas harian tercapai." : "Daily limit reached."));
          return;
        }
        if ((data as { error?: string }).error === "missing_key") {
          toast.error(lang === "id" ? "Pengiriman email belum aktif di server. Gunakan tombol kalender/unduh .ics." : "Email sending is not active on the server yet. Use the calendar or .ics button.");
          return;
        }
        throw new Error("send failed");
      }
      toast.success(lang === "id" ? "Undangan kalender dikirim ke email kamu." : "Calendar invite sent to your email.");
    } catch {
      toast.error(lang === "id" ? "Gagal mengirim undangan. Coba tombol kalender/unduh .ics." : "Could not send the invite. Try the calendar or .ics button.");
    } finally {
      setBusy(null);
    }
  };

  const onAvatar = async (file: File | null) => {
    if (!file) return;
    if (file.size > 500000) { toast.error(t("imageTooLarge", lang)); return; }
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
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const scale = Math.max(size / img.width, size / img.height);
      const w = img.width * scale; const h = img.height * scale;
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
      setProfile((p) => ({ ...p, avatarDataUrl: canvas.toDataURL("image/jpeg", 0.82) }));
    } else {
      setProfile((p) => ({ ...p, avatarDataUrl: dataUrl }));
    }
  };

  const handleUpdatePassword = async () => {
    if (!user || !user.email) return;
    if (newPassword !== confirmPassword) { toast.error(t("passwordsDoNotMatch", lang)); return; }
    if (newPassword.length < 6) { toast.error(t("passwordTooShort", lang)); return; }
    setBusy("password");
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      toast.success(t("passwordUpdated", lang));
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
    } catch (error: unknown) {
      const code = (error as { code?: string }).code;
      toast.error(code === "auth/invalid-credential" ? t("incorrectCurrentPassword", lang) : t("updateFailed", lang));
    } finally {
      setBusy(null);
    }
  };

  const handleLogout = async () => { await signOut(auth); router.push("/login"); };

  const exportWords = async () => {
    if (!user) return;
    setBusy("export");
    try {
      const words = await getVocabularies(user.uid);
      const plain = words.map((w) => ({ word: w.word, meaning: w.meaning, contextUse: w.contextUse, synonyms: w.synonyms, antonyms: w.antonyms, partOfSpeech: w.partOfSpeech, topic: w.topic, level: w.level, mastery: w.mastery }));
      const blob = new Blob([JSON.stringify(plain, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "vocabtracker-words.json"; a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error(t("exportFailed", lang)); } finally { setBusy(null); }
  };

  const deleteAccount = async () => {
    if (!user) return;
    const ok = window.confirm(t("deleteAccountConfirm", lang)); if (!ok) return;
    const typed = window.prompt(t("deleteAccountType", lang)); if (typed !== "DELETE") return;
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
    } finally { setBusy(null); }
  };

  if (!user) return null;
  const email = user.email || "";
  const fallback = (profile.displayName || email || "U").slice(0, 2).toUpperCase();
  const days = getDaysToExam(plan);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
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
            <Select value={profile.studyFocus} onValueChange={(v) => setProfile((p) => ({ ...p, studyFocus: v as UserProfile["studyFocus"] }))}>
              <SelectTrigger id="focus" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ielts">IELTS</SelectItem>
                <SelectItem value="general">{t("generalEnglish", lang)}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => void saveProfileAll()} disabled={busy === "save"} className="bg-indigo-600 hover:bg-indigo-700">
            <Save className="mr-2 h-4 w-4" />{busy === "save" ? t("saving", lang) : t("saveProfile", lang)}
          </Button>
        </CardContent>
      </Card>

      <Card id="study-plan">
        <CardHeader>
          <CardTitle className="text-base">{t("studyPlan", lang)}</CardTitle>
          <CardDescription>{t("studyPlanDesc", lang)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="examDate">{t("examDate", lang)}</Label>
              <Input id="examDate" type="date" value={plan.examDate} onChange={(e) => setPlan((p) => ({ ...p, examDate: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="targetBand">{t("targetBand", lang)}</Label>
              <Select value={plan.targetBand} onValueChange={(v) => setPlan((p) => ({ ...p, targetBand: v }))}>
                <SelectTrigger id="targetBand" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{BANDS.map((band) => <SelectItem key={band} value={band}>{band}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2 max-w-xs">
            <Label htmlFor="dailyGoal">{t("dailyGoal", lang)}</Label>
            <Input id="dailyGoal" type="number" min={1} max={100} value={plan.dailyGoal} onChange={(e) => setPlan((p) => ({ ...p, dailyGoal: Number(e.target.value) }))} />
            <p className="text-xs text-muted-foreground">{t("dailyGoalHint", lang)}: {plan.dailyGoal * 7} {t("wordsPerWeek", lang)}</p>
          </div>
          {days !== null && (
            <p className="text-sm text-muted-foreground">
              {days >= 0 ? <><span className="font-semibold text-foreground">{days} {t("daysLeft", lang)}</span> {t("untilExam", lang)} · {t("targetBand", lang)} {plan.targetBand}</> : t("examDatePassed", lang)}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={saveStudyPlan} className="bg-indigo-600 hover:bg-indigo-700">{t("applySave", lang)}</Button>
            <p className="text-xs text-muted-foreground">
              {syncState === "synced" ? t("syncSaved", lang) : syncState === "error" ? t("syncFailed", lang) : syncState === "syncing" ? t("syncSaving", lang) : t("savedOnDevice", lang)}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card id="study-reminder">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><CalendarDays className="h-4 w-4" />{lang === "id" ? "Pengingat belajar" : "Study reminder"}</CardTitle>
          <CardDescription>{lang === "id" ? "Atur pengingat rutin 35 menit. Tambahkan ke kalender atau kirim undangan ke emailmu." : "Set a 35-minute study reminder. Add it to your calendar or send an invite to your email."}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="reminderEmail">{lang === "id" ? "Email untuk pengingat" : "Reminder email"}</Label>
              <Input id="reminderEmail" type="email" placeholder="you@example.com" value={reminder.email} onChange={(e) => setReminder((r) => ({ ...r, email: e.target.value }))} />
              <p className="text-[11px] text-muted-foreground">{lang === "id" ? "Kami kirim undangan kalender (.ics). Setelah diterima, kalendermu yang mengingatkan." : "We send a calendar invite (.ics). After you accept it, your calendar does the reminding."}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reminderTime">{lang === "id" ? "Waktu" : "Time"}</Label>
              <Input id="reminderTime" type="time" value={reminder.time} onChange={(e) => setReminder((r) => ({ ...r, time: e.target.value }))} />
              <p className="text-[11px] text-muted-foreground">{lang === "id" ? "Default 14:00 (waktu lokal perangkatmu)." : "Default 14:00 (your device local time)."}</p>
            </div>
          </div>
          <div className="rounded-lg border p-3 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">{lang === "id" ? "Rutinitas 35 menit" : "35-minute routine"}</p>
            <p>Listening 10m · Shadowing 10m · Vocabulary 5m · Grammar 10m</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={saveReminderSettings} variant="outline">{lang === "id" ? "Simpan pengingat" : "Save reminder"}</Button>
            <Button onClick={() => { saveReminderSettings(); window.open(googleCalendarUrl({ ...reminder, time: reminder.time || "14:00" }), "_blank", "noopener,noreferrer"); }} className="bg-indigo-600 hover:bg-indigo-700">
              <CalendarDays className="mr-2 h-4 w-4" />{lang === "id" ? "Tambah ke Google Calendar" : "Add to Google Calendar"}
            </Button>
            <Button variant="outline" onClick={() => { saveReminderSettings(); downloadReminderIcs({ ...reminder, time: reminder.time || "14:00" }); }}>{lang === "id" ? "Unduh .ics" : "Download .ics"}</Button>
            {deviceReminderSupported() && (
              <Button
                variant="outline"
                aria-pressed={deviceOn}
                onClick={async () => {
                  if (!user) return;
                  saveReminderSettings();
                  if (deviceOn) {
                    await disableDeviceReminder(user.uid);
                    setDeviceOn(false);
                    toast(lang === "id" ? "Notifikasi di perangkat ini dimatikan." : "Notifications on this device are off.");
                    return;
                  }
                  const r = await enableDeviceReminder(user.uid);
                  setDeviceOn(r !== "denied");
                  toast(r === "periodic"
                    ? (lang === "id" ? "Notifikasi aktif. Anda diingatkan pada jam itu jika belum belajar hari ini." : "Notifications are on. You'll get one at that time if you haven't studied yet.")
                    : r === "open-only"
                      ? (lang === "id" ? "Notifikasi aktif saat aplikasi terbuka. Pasang aplikasi agar pengingat muncul di latar belakang." : "Notifications are on while the app is open. Install the app to get them in the background.")
                      : (lang === "id" ? "Izin notifikasi ditolak. Ubah di pengaturan browser." : "Notification permission was blocked. Change it in your browser settings."));
                }}
              >
                {deviceOn ? (lang === "id" ? "Matikan notifikasi perangkat" : "Turn off device notifications") : (lang === "id" ? "Notifikasi di perangkat ini" : "Notify me on this device")}
              </Button>
            )}
            <Button variant="outline" onClick={() => void sendReminderEmail()} disabled={busy === "reminder"}>
              <Mail className="mr-2 h-4 w-4" />{busy === "reminder" ? (lang === "id" ? "Mengirim..." : "Sending...") : (lang === "id" ? "Kirim undangan ke email" : "Send invite to email")}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">{lang === "id" ? "Catatan: kirim email butuh RESEND_API_KEY di server. Kalau belum aktif, pakai Google Calendar atau unduh .ics." : "Note: email sending needs RESEND_API_KEY on the server. If it's not active, use Google Calendar or download the .ics."}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("security", lang)}</CardTitle>
          <CardDescription>{t("settingsSecurityDesc", lang)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-lg border p-3">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">{email}</p>
              <p className="text-xs text-muted-foreground">{t("signedInAs", lang)}</p>
            </div>
            <Button variant="outline" onClick={() => void handleLogout()} className="w-full sm:w-auto">
              <LogOut className="mr-2 h-4 w-4" />{t("logout", lang)}
            </Button>
          </div>
          <Separator />
          <div className="space-y-3">
            <p className="text-sm font-medium">{t("password", lang)}</p>
            <div className="grid gap-3">
              <div className="space-y-2"><Label htmlFor="current">{t("currentPassword", lang)}</Label><Input id="current" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="new">{t("newPassword", lang)}</Label><Input id="new" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /></div>
                <div className="space-y-2"><Label htmlFor="confirm">{t("confirmPassword", lang)}</Label><Input id="confirm" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></div>
              </div>
            </div>
            <Button onClick={() => void handleUpdatePassword()} disabled={busy === "password"} className="bg-indigo-600 hover:bg-indigo-700">
              {busy === "password" ? t("updating", lang) : t("updatePassword", lang)}
            </Button>
          </div>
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
