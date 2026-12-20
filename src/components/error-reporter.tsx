"use client";

import { useEffect } from "react";

let sent = 0;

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
    const onError = (ev: ErrorEvent) => reportError(ev.error ?? ev.message, "window.onerror");
    const onRejection = (ev: PromiseRejectionEvent) => reportError(ev.reason, "unhandledrejection");
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
