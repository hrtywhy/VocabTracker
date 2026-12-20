"use client";

import { useEffect } from "react";
import Link from "next/link";
import { reportError } from "@/components/error-reporter";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    reportError(error, "error-boundary");
  }, [error]);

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
