"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

/**
 * Blocks every /dashboard/* page until Firebase has a signed-in user.
 * Nothing from the dashboard (sidebar included) renders while the session is
 * unknown, and signed-out visitors go to /login?next=<current path>.
 *
 * This is the UI lock. The data lock is firestore.rules (owner-only reads and
 * writes) and the Bearer-token check in every /api route.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      const next = pathname && pathname.startsWith("/dashboard") ? pathname : "/dashboard";
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [loading, user, pathname, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background" role="status" aria-live="polite">
        <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden />
        <span className="sr-only">Loading your account…</span>
      </div>
    );
  }

  return <>{children}</>;
}
