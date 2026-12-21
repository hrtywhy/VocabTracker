// Server-only helpers shared by the /api routes (edge runtime).
//
// requireUser  – verifies the Firebase ID token sent as "Authorization: Bearer <token>".
// rateLimit    – per-user quota. Uses the Cloudflare KV namespace bound as
//                RATE_LIMIT_KV when it exists (shared across all edge isolates),
//                otherwise an in-memory counter per isolate (weaker, but still
//                stops a single client from hammering one instance).
//
// Never import this file from client components.

import { getRequestContext } from "@cloudflare/next-on-pages";

export type AuthedUser = { uid: string; email: string | null; emailVerified: boolean; isAdmin: boolean };
type AuthResult = AuthedUser | { error: string; status: number };

export async function requireUser(req: Request): Promise<AuthResult> {
    const header = req.headers.get("authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    if (!token || token.length > 4096) return { error: "Please log in again.", status: 401 };

    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (!apiKey) return { error: "Server is not configured.", status: 500 };

    // Verify the ID token via Identity Toolkit (edge-compatible, no firebase-admin).
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token }),
    });
    if (!res.ok) return { error: "Your session expired. Please log in again.", status: 401 };

    const data = (await res.json().catch(() => null)) as
        | { users?: { localId?: string; email?: string; emailVerified?: boolean; disabled?: boolean; customAttributes?: string }[] }
        | null;
    const u = data?.users?.[0];
    if (!u?.localId || u.disabled) return { error: "Your session expired. Please log in again.", status: 401 };
    let isAdmin = false;
    try {
        isAdmin = !!u.customAttributes && JSON.parse(u.customAttributes).admin === true;
    } catch { /* malformed claims: not an admin */ }
    return { uid: u.localId, email: u.email ?? null, emailVerified: Boolean(u.emailVerified), isAdmin };
}

export type KV = {
    get(key: string): Promise<string | null>;
    put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
    delete?(key: string): Promise<void>;
    list?(opts: { prefix?: string; cursor?: string; limit?: number }): Promise<{ keys: { name: string }[]; list_complete: boolean; cursor?: string }>;
};

export function getKv(): KV | null {
    try {
        const env = getRequestContext().env as unknown as Record<string, unknown>;
        const kv = env?.RATE_LIMIT_KV as KV | undefined;
        return kv && typeof kv.get === "function" ? kv : null;
    } catch {
        return null; // local `next dev` or build time
    }
}

const memory = new Map<string, { count: number; resetAt: number }>();

export type RateResult = { ok: true; remaining: number } | { ok: false; retryAfter: number };

/**
 * Fixed-window quota per user and feature.
 * Example: rateLimit(uid, "writing", 10, 86400) → 10 writing checks per day.
 */
export async function rateLimit(uid: string, bucket: string, limit: number, windowSec: number): Promise<RateResult> {
    const now = Math.floor(Date.now() / 1000);
    const windowStart = now - (now % windowSec);
    const resetAt = windowStart + windowSec;
    const key = `rl:${bucket}:${uid}:${windowStart}`;

    const kv = getKv();
    if (kv) {
        const current = Number((await kv.get(key).catch(() => null)) ?? 0) || 0;
        if (current >= limit) return { ok: false, retryAfter: resetAt - now };
        await kv.put(key, String(current + 1), { expirationTtl: Math.max(60, resetAt - now + 60) }).catch(() => undefined);
        return { ok: true, remaining: limit - current - 1 };
    }

    // Fallback: in-memory per isolate. Prune old entries occasionally.
    if (memory.size > 5000) {
        for (const [k, v] of memory) if (v.resetAt <= now) memory.delete(k);
    }
    const entry = memory.get(key);
    if (entry && entry.count >= limit) return { ok: false, retryAfter: resetAt - now };
    memory.set(key, { count: (entry?.count ?? 0) + 1, resetAt });
    return { ok: true, remaining: limit - (entry?.count ?? 0) - 1 };
}

/** Daily AI quotas per account. Tune here; see README "AI usage limits". */
export const LIMITS = {
    wordDetails: 60,
    writing: 10,
    speaking: 10,
    dailyWords: 20,
    reminderEmail: 3,
    telegramLink: 10,
    telegramTest: 5,
    telegramSync: 200,
    aiTools: 30,
    bulkImport: 5,
} as const;

export const DAY = 86400;

export function tooMany(retryAfter: number, what: string) {
    const hours = Math.max(1, Math.ceil(retryAfter / 3600));
    return new Response(
        JSON.stringify({ error: `You've reached today's limit for ${what}. Try again in about ${hours} hour${hours === 1 ? "" : "s"}.` }),
        { status: 429, headers: { "Content-Type": "application/json", "Retry-After": String(retryAfter) } },
    );
}

export function unauthorized(result: { error: string; status: number }) {
    return new Response(JSON.stringify({ error: result.error }), {
        status: result.status,
        headers: { "Content-Type": "application/json" },
    });
}
