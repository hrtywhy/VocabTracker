import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/server-auth";
import { adminConfigured, listAllUsers, setBanned } from "@/lib/firebase-admin-edge";

export const runtime = "edge";

async function requireAdmin(req: NextRequest) {
    const auth = await requireUser(req);
    if ("error" in auth) return { res: NextResponse.json({ error: auth.error }, { status: auth.status }) };
    if (!auth.isAdmin) return { res: NextResponse.json({ error: "Admins only." }, { status: 403 }) };
    if (!adminConfigured()) {
        return { res: NextResponse.json({ error: "User list is not set up yet: FIREBASE_SERVICE_ACCOUNT is missing on the server." }, { status: 503 }) };
    }
    return { admin: auth };
}

export async function GET(req: NextRequest) {
    const r = await requireAdmin(req);
    if (r.res) return r.res;
    try {
        const users = await listAllUsers();
        return NextResponse.json({ users }, { headers: { "Cache-Control": "no-store" } });
    } catch {
        return NextResponse.json({ error: "Could not load users from Firebase." }, { status: 502 });
    }
}

export async function POST(req: NextRequest) {
    const r = await requireAdmin(req);
    if (r.res) return r.res;
    const body = (await req.json().catch(() => null)) as { uid?: string; banned?: boolean } | null;
    const uid = typeof body?.uid === "string" ? body.uid.trim() : "";
    if (!uid || uid.length > 128 || typeof body?.banned !== "boolean") {
        return NextResponse.json({ error: "Bad request." }, { status: 400 });
    }
    if (uid === r.admin!.uid) return NextResponse.json({ error: "You can't ban your own account." }, { status: 400 });
    try {
        await setBanned(uid, body.banned);
        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json({ error: "Firebase refused the change." }, { status: 502 });
    }
}
