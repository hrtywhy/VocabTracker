"use client";

import { useEffect, useState } from "react";
import { sendEmailVerification } from "firebase/auth";
import { MailWarning, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

/** Shown once, right after an email/password sign-up; it never comes back after that visit. */
export function VerifyEmailBanner() {
  const { user } = useAuth();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [hidden, setHidden] = useState(false);
  const [justSignedUp, setJustSignedUp] = useState(false);

  // Show once, on the first dashboard visit of a brand-new account (made in the last 10 minutes).
  useEffect(() => {
    if (!user) return;
    const created = Date.parse(user.metadata.creationTime ?? "");
    if (!created || Date.now() - created > 10 * 60 * 1000) return;
    const key = `vt_verify_shown_${user.uid}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch { /* storage blocked: still show it this once */ }
    setJustSignedUp(true);
  }, [user]);

  const usesPassword = user?.providerData.some((p) => p.providerId === "password");
  if (!user || !justSignedUp || user.emailVerified || !usesPassword || hidden) return null;

  const resend = async () => {
    setState("sending");
    try {
      await sendEmailVerification(user);
      setState("sent");
    } catch {
      setState("error");
    }
  };

  return (
    <div role="status" className="mx-4 mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
      <MailWarning className="size-4 shrink-0" aria-hidden />
      <p className="min-w-0 flex-1">
        {state === "sent"
          ? `Verification email sent to ${user.email}. Click the link, then refresh this page.`
          : state === "error"
            ? "Couldn't send the email right now. Try again in a few minutes."
            : `Please verify your email (${user.email}) to keep your account secure and turn on email reminders.`}
      </p>
      {state !== "sent" && (
        <Button size="sm" variant="outline" onClick={resend} disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Resend email"}
        </Button>
      )}
      <button type="button" onClick={() => setHidden(true)} className="rounded p-1 hover:bg-amber-100 dark:hover:bg-amber-900/40" aria-label="Dismiss">
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}
