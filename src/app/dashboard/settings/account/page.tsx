"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteUser, EmailAuthProvider, GoogleAuthProvider, reauthenticateWithCredential, reauthenticateWithPopup, signOut, updatePassword, updateProfile } from "firebase/auth";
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
import { TelegramCard } from "@/components/telegram-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AvatarPicker } from "@/components/avatar-picker";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { setOptIn } from "@/lib/leaderboard";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Download, LogOut, Save, Trash2 } from "lucide-react";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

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
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [deletePassword, setDeletePassword] = useState("");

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

  const handleUpdatePassword = async () => {
    if (!user || !user.email) return;
    if (newPassword !== confirmPassword) { toast.error(t("passwordsDoNotMatch", lang)); return; }
    if (newPassword.length < 8) { toast.error(lang === "id" ? "Kata sandi minimal 8 karakter." : "Use at least 8 characters for your password."); return; }
    setBusy("password");
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      toast.success(t("passwordUpdated", lang));
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
    } catch (error: unknown) {
      const code = (error as { code?: string }).code;
      if (code === "auth/invalid-credential" || code === "auth/wrong-password") toast.error(t("incorrectCurrentPassword", lang));
      else if (code === "auth/too-many-requests") toast.error(lang === "id" ? "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." : "Too many attempts. Try again in a few minutes.");
      else if (code === "auth/weak-password") toast.error(lang === "id" ? "Kata sandi terlalu lemah." : "That password is too weak.");
      else toast.error(t("updateFailed", lang));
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

  const usesPassword = !!user?.providerData.some((p) => p.providerId === "password");
  const deleteAccount = async () => {
    if (!user) return;
    if (deleteText !== "DELETE") return;
    setBusy("delete");
    try {
      // Confirm it's really them first, so Firebase never refuses with "log in again".
      if (usesPassword) {
        if (!user.email || !deletePassword) { toast.error(t("incorrectCurrentPassword", lang)); setBusy(null); return; }
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, deletePassword));
      } else {
        await reauthenticateWithPopup(user, new GoogleAuthProvider());
      }
      const words = await getVocabularies(user.uid);
      for (const word of words) await deleteVocab(word.id);
      await deleteDoc(doc(db, "users", user.uid, "vocab", "study_data")).catch(() => undefined);
      await deleteDoc(doc(db, "users", user.uid, "vocab", "profile")).catch(() => undefined);
      await setOptIn(user.uid, false).catch(() => undefined);
      try { localStorage.clear(); } catch { /* ignore */ }
      await deleteUser(user);
      await signOut(auth).catch(() => undefined);
      router.push("/login");
    } catch (e) {
      const code = (e as { code?: string })?.code;
      if (code === "auth/invalid-credential" || code === "auth/wrong-password") toast.error(t("incorrectCurrentPassword", lang));
      else if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") { /* they closed it */ }
      else if (code === "auth/requires-recent-login") toast.error(t("deleteNeedsRecentLogin", lang));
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
          <AvatarPicker
            value={profile.avatarDataUrl}
            googlePhoto={user.photoURL}
            fallback={fallback}
            lang={lang}
            onChange={(avatarDataUrl) => {
              const next = { ...profile, avatarDataUrl };
              setProfile(next);
              saveProfile(user.uid, next);
              toast.success(lang === "id" ? "Foto profil diperbarui." : "Profile photo updated.");
            }}
            onError={(m) => toast.error(m)}
          />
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

      <TelegramCard lang={lang} />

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
          {usesPassword ? (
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
          ) : (
            <p className="text-sm text-muted-foreground">
              {lang === "id" ? "Kamu masuk dengan Google, jadi kata sandi diatur di akun Google-mu." : "You sign in with Google, so your password is managed in your Google account."}
            </p>
          )}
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
          <Button variant="destructive" onClick={() => { setDeleteText(""); setDeletePassword(""); setDeleteOpen(true); }} disabled={busy === "delete"}>
            <Trash2 className="mr-2 h-4 w-4" />{t("deleteAccount", lang)}
          </Button>
          <Dialog open={deleteOpen} onOpenChange={(o) => { if (busy !== "delete") setDeleteOpen(o); }}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-red-600">{t("deleteAccount", lang)}</DialogTitle>
                <DialogDescription>{t("deleteAccountConfirm", lang)}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                {usesPassword ? (
                  <div className="space-y-2">
                    <Label htmlFor="del-pass">{t("currentPassword", lang)}</Label>
                    <Input id="del-pass" type="password" autoComplete="current-password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} />
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{lang === "id" ? "Kamu akan diminta masuk Google sekali lagi untuk konfirmasi." : "You'll be asked to sign in with Google once more to confirm."}</p>
                )}
                <div className="space-y-2">
                  <Label htmlFor="del-type">{lang === "id" ? "Ketik DELETE untuk konfirmasi" : "Type DELETE to confirm"}</Label>
                  <Input id="del-type" value={deleteText} onChange={(e) => setDeleteText(e.target.value)} placeholder="DELETE" autoComplete="off" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)} disabled={busy === "delete"}>{lang === "id" ? "Batal" : "Cancel"}</Button>
                <Button variant="destructive" onClick={() => void deleteAccount()} disabled={busy === "delete" || deleteText !== "DELETE" || (usesPassword && !deletePassword)}>
                  {busy === "delete" ? (lang === "id" ? "Menghapus…" : "Deleting…") : t("deleteAccount", lang)}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}
