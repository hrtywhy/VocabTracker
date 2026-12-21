"use client";

import { useEffect } from "react";
import Link from "next/link";
import { isStaleDeployError, reloadForNewDeploy, reportError } from "@/components/error-reporter";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // After a new deploy, an open page can ask for code that no longer exists.
  // Reload once to get the new version instead of showing an error.
  const stale = isStaleDeployError(error);
  useEffect(() => {
    if (stale && reloadForNewDeploy()) return;
    reportError(error, "error-boundary");
  }, [error, stale]);

  if (stale) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col justify-center gap-4 p-6">
        <h1 className="text-2xl font-semibold tracking-tight">A new version is ready</h1>
        <p className="text-sm text-muted-foreground">
          VocabTracker was just updated. Reload to continue; your words and progress are safe.
          <br />
          VocabTracker baru saja diperbarui. Muat ulang untuk lanjut; data Anda aman.
        </p>
        <div>
          <button onClick={() => window.location.reload()} className="inline-flex h-10 items-center rounded-xl bg-foreground px-4 text-sm font-semibold text-background">
            Reload
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold tracking-tight">This page hit an error</h1>
      <p className="text-sm text-muted-foreground">
        Your words and progress are safe. Try loading the page again; if it keeps happening, go back to the dashboard.
        <br />
        Halaman ini mengalami error. Data Anda aman. Coba muat ulang, atau kembali ke dashboard.
      </p>
      <div className="flex gap-3">
        <button onClick={reset} className="inline-flex h-10 items-center rounded-xl bg-foreground px-4 text-sm font-semibold text-background">
          Try again
        </button>
        <Link href="/dashboard" className="inline-flex h-10 items-center rounded-xl border px-4 text-sm font-medium">
          Dashboard
        </Link>
      </div>
    </main>
  );
}
