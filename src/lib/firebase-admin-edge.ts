// Server-only: Firebase Auth admin calls from the edge runtime, without firebase-admin.
// Uses the service account in the FIREBASE_SERVICE_ACCOUNT secret (the full JSON key)
// to get a Google OAuth token, then calls the Identity Toolkit admin REST API.
//
// Never import this file from client components.

type ServiceAccount = { project_id: string; client_email: string; private_key: string };

export type AdminUser = {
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

let cachedToken: { token: string; exp: number } | null = null;

function readServiceAccount(): ServiceAccount | null {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!raw) return null;
    try {
        const sa = JSON.parse(raw) as ServiceAccount;
        if (!sa.project_id || !sa.client_email || !sa.private_key) return null;
        return sa;
    } catch {
        return null;
    }
}

export function adminConfigured(): boolean {
    return readServiceAccount() !== null;
}

function b64url(data: ArrayBuffer | string): string {
    const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
    let s = "";
    for (const b of bytes) s += String.fromCharCode(b);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function importKey(pem: string): Promise<CryptoKey> {
    const body = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
    const der = Uint8Array.from(atob(body), (c) => c.charCodeAt(0));
    return crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
}

async function accessToken(sa: ServiceAccount): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    if (cachedToken && cachedToken.exp - 60 > now) return cachedToken.token;
    const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
    const claims = b64url(JSON.stringify({
        iss: sa.client_email,
        scope: "https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/cloud-platform",
        aud: "https://oauth2.googleapis.com/token",
        iat: now,
        exp: now + 3600,
    }));
    const key = await importKey(sa.private_key);
    const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${header}.${claims}`));
    const res = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
            assertion: `${header}.${claims}.${b64url(sig)}`,
        }),
    });
    if (!res.ok) throw new Error("Could not get a Google access token.");
    const data = (await res.json()) as { access_token: string; expires_in: number };
    cachedToken = { token: data.access_token, exp: now + data.expires_in };
    return data.access_token;
}

async function call(path: string, init: RequestInit = {}): Promise<unknown> {
    const sa = readServiceAccount();
    if (!sa) throw new Error("FIREBASE_SERVICE_ACCOUNT is not set.");
    const token = await accessToken(sa);
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${sa.project_id}${path}`, {
        ...init,
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
    });
    if (!res.ok) throw new Error(`Identity Toolkit error ${res.status}`);
    return res.json();
}

type RawUser = {
    localId: string;
    email?: string;
    displayName?: string;
    emailVerified?: boolean;
    disabled?: boolean;
    customAttributes?: string;
    createdAt?: string;
    lastLoginAt?: string;
    providerUserInfo?: { providerId: string }[];
    passwordHash?: string;
};

function toUser(u: RawUser): AdminUser {
    let isAdmin = false;
    try { isAdmin = !!u.customAttributes && JSON.parse(u.customAttributes).admin === true; } catch { /* not admin */ }
    const providers = (u.providerUserInfo ?? []).map((p) => p.providerId);
    return {
        uid: u.localId,
        email: u.email ?? null,
        name: u.displayName ?? null,
        providers: providers.length ? providers : u.passwordHash ? ["password"] : [],
        emailVerified: Boolean(u.emailVerified),
        disabled: Boolean(u.disabled),
        isAdmin,
        createdAt: u.createdAt ? Number(u.createdAt) : null,
        lastLoginAt: u.lastLoginAt ? Number(u.lastLoginAt) : null,
    };
}

/** All accounts, newest first. Pages through Firebase 1000 at a time (capped at 10 000). */
export async function listAllUsers(): Promise<AdminUser[]> {
    const out: AdminUser[] = [];
    let pageToken = "";
    for (let i = 0; i < 10; i++) {
        const q = new URLSearchParams({ maxResults: "1000" });
        if (pageToken) q.set("nextPageToken", pageToken);
        const data = (await call(`/accounts:batchGet?${q}`)) as { users?: RawUser[]; nextPageToken?: string };
        out.push(...(data.users ?? []).map(toUser));
        if (!data.nextPageToken) break;
        pageToken = data.nextPageToken;
    }
    return out.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

/** Ban (disable) or unban an account. A banned account cannot sign in or call the API. */
export async function setBanned(uid: string, banned: boolean): Promise<void> {
    await call(`/accounts:update`, { method: "POST", body: JSON.stringify({ localId: uid, disableUser: banned }) });
}
