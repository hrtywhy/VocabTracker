"use client";

import { useEffect } from "react";

let sent = 0;

/** True when the page tried to load code from an older deploy that no longer exists. */
export function isStaleDeployError(err: unknown): boolean {
  const e = err as { name?: string; message?: string } | null;
  const text = `${e?.name ?? ""} ${e?.message ?? (typeof err === "string" ? err : "")}`;
  return /ChunkLoadError|Loading (CSS )?chunk [\w-]+ failed|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(text);
}

/** Reload once to pick up the new deploy. Returns false if we already tried in the last minute. */
export function reloadForNewDeploy(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const last = Number(sessionStorage.getItem("vt_stale_reload") || 0);
    if (Date.now() - last < 60_000) return false;
    sessionStorage.setItem("vt_stale_reload", String(Date.now()));
  } catch { /* private mode: still reload */ }
  window.location.reload();
  return true;
}

/** Send a browser error to /api/client-error. At most 10 per page load; ignores extension noise. */
export function reportError(err: unknown, source = "manual") {
  if (typeof window === "undefined" || sent >= 10) return;
  const e = err instanceof Error ? err : new Error(typeof err === "string" ? err : JSON.stringify(err ?? "unknown"));
  const stack = e.stack ?? "";
  if (/chrome-extension:|moz-extension:|safari-extension:/.test(stack)) return;
  if (/ResizeObserver loop|Script error\.?$/.test(e.message)) return;
  sent += 1;
  const body = JSON.stringify({ message: e.message, stack, page: location.pathname, source, release: process.env.NEXT_PUBLIC_RELEASE ?? "" });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon("/api/client-error", new Blob([body], { type: "application/json" }));
    else void fetch("/api/client-error", { method: "POST", body, keepalive: true });
  } catch { /* never throw from the reporter */ }
}

export function ErrorReporter() {
  useEffect(() => {
    const onError = (ev: ErrorEvent) => {
      const err = ev.error ?? ev.message;
      if (isStaleDeployError(err) && reloadForNewDeploy()) return;
      reportError(err, "window.onerror");
    };
    const onRejection = (ev: PromiseRejectionEvent) => {
      if (isStaleDeployError(ev.reason) && reloadForNewDeploy()) return;
      reportError(ev.reason, "unhandledrejection");
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
