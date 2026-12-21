"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Status = "registered" | "verified" | "banned";
type AdminUser = {
  uid: string;
  email: string | null;
  name: string | null;
  providers: string[];
  emailVerified: boolean;
  disabled: boolean;
  isAdmin: boolean;
  createdAt: number | null;
  lastLoginAt: number | null;
};

function statusOf(u: AdminUser): Status {
  if (u.disabled) return "banned";
  return u.emailVerified ? "verified" : "registered";
}

const STATUS_STYLE: Record<Status, string> = {
  registered: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200",
  verified: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200",
  banned: "border-red-200 bg-red-50 text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200",
};

function fmt(ts: number | null, lang: string) {
  if (!ts) return "—";
  return new Date(ts).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function providerLabel(p: string[]) {
  if (p.includes("google.com")) return "Google";
  if (p.includes("password")) return "Email";
  return p[0] ?? "—";
}

export default function AdminUsersPage() {
  const { user } = useAuth();
  const lang = useLang();
  const id = lang === "id";
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Status | "all">("all");
  const [busyUid, setBusyUid] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    user.getIdTokenResult(true).then((r) => setIsAdmin(r.claims.admin === true)).catch(() => setIsAdmin(false));
  }, [user]);

  const load = useCallback(async () => {
    if (!user) return;
    setError("");
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/users", { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setUsers(data.users);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
      setUsers([]);
    }
  }, [user]);

  useEffect(() => { if (isAdmin) load(); }, [isAdmin, load]);

  const toggleBan = async (u: AdminUser) => {
    if (!user) return;
    const banning = !u.disabled;
    if (banning && !confirm(id ? `Blokir ${u.email ?? u.uid}? Akun ini tidak bisa masuk lagi.` : `Ban ${u.email ?? u.uid}? They won't be able to sign in.`)) return;
    setBusyUid(u.uid);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ uid: u.uid, banned: banning }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setUsers((list) => list?.map((x) => (x.uid === u.uid ? { ...x, disabled: banning } : x)) ?? null);
      toast.success(banning ? (id ? "Akun diblokir." : "Account banned.") : (id ? "Blokir dibuka." : "Account unbanned."));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
    setBusyUid(null);
  };

  const counts = useMemo(() => {
    const c = { all: 0, registered: 0, verified: 0, banned: 0 };
    for (const u of users ?? []) { c.all++; c[statusOf(u)]++; }
    return c;
  }, [users]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (users ?? []).filter((u) =>
      (filter === "all" || statusOf(u) === filter) &&
      (!q || (u.email ?? "").toLowerCase().includes(q) || (u.name ?? "").toLowerCase().includes(q)),
    );
  }, [users, query, filter]);

  if (!user || isAdmin === null) return null;
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl space-y-3 py-10">
        <h1 className="text-3xl font-semibold tracking-tight">{id ? "Pengguna" : "Users"}</h1>
        <p className="text-sm text-muted-foreground">{id ? "Akun ini tidak punya akses admin." : "This account doesn't have admin access."}</p>
      </div>
    );
  }

  const L = {
    all: id ? "Semua" : "All",
    registered: id ? "Terdaftar" : "Registered",
    verified: id ? "Terverifikasi" : "Verified",
    banned: id ? "Diblokir" : "Banned",
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 pb-10">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{id ? "Pengguna" : "Users"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {id ? "Semua akun yang sudah mendaftar, dengan statusnya." : "Every account that has signed up, with its status."}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load}>{id ? "Muat ulang" : "Refresh"}</Button>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(["all", "registered", "verified", "banned"] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`rounded-2xl border bg-card p-4 text-left transition-colors hover:bg-muted/50 ${filter === k ? "border-primary ring-1 ring-primary/30" : ""}`}
          >
            <div className="text-xs text-muted-foreground">{L[k]}</div>
            <div className="mt-1 text-2xl font-semibold tabular-nums">{users ? counts[k] : "…"}</div>
          </button>
        ))}
      </div>

      <Input placeholder={id ? "Cari email atau nama" : "Search email or name"} value={query} onChange={(e) => setQuery(e.target.value)} className="max-w-sm" />

      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">{error}</p>}

      <div className="overflow-hidden rounded-2xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{id ? "Pengguna" : "User"}</TableHead>
              <TableHead>{id ? "Masuk dengan" : "Sign-in"}</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>{id ? "Daftar" : "Joined"}</TableHead>
              <TableHead>{id ? "Terakhir masuk" : "Last sign-in"}</TableHead>
              <TableHead className="text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {users === null && (
              <TableRow><TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">{id ? "Memuat…" : "Loading…"}</TableCell></TableRow>
            )}
            {users !== null && shown.length === 0 && !error && (
              <TableRow><TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">{id ? "Tidak ada pengguna." : "No users."}</TableCell></TableRow>
            )}
            {shown.map((u) => {
              const s = statusOf(u);
              const self = u.uid === user.uid;
              return (
                <TableRow key={u.uid}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{u.email ?? u.uid}</span>
                      {u.isAdmin && <Badge variant="secondary">Admin</Badge>}
                    </div>
                    {u.name && <div className="text-xs text-muted-foreground">{u.name}</div>}
                  </TableCell>
                  <TableCell className="text-sm">{providerLabel(u.providers)}</TableCell>
                  <TableCell><Badge variant="outline" className={STATUS_STYLE[s]}>{L[s]}</Badge></TableCell>
                  <TableCell className="text-sm tabular-nums">{fmt(u.createdAt, lang)}</TableCell>
                  <TableCell className="text-sm tabular-nums">{fmt(u.lastLoginAt, lang)}</TableCell>
                  <TableCell className="text-right">
                    {!self && (
                      <Button size="sm" variant={u.disabled ? "outline" : "ghost"} disabled={busyUid === u.uid} onClick={() => toggleBan(u)}
                        className={u.disabled ? "" : "text-red-700 hover:bg-red-50 hover:text-red-800 dark:text-red-300 dark:hover:bg-red-950/30"}>
                        {u.disabled ? (id ? "Buka blokir" : "Unban") : (id ? "Blokir" : "Ban")}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
