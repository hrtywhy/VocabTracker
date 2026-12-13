import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export const runtime = "edge";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

async function requireUser(req: Request): Promise<{ uid: string } | { error: string; status: number }> {
    const header = req.headers.get("authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    if (!token) return { error: "Missing Authorization bearer token", status: 401 };

    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (!apiKey) return { error: "Server misconfigured: NEXT_PUBLIC_FIREBASE_API_KEY is not set", status: 500 };

    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token }),
    });
    if (!res.ok) return { error: "Invalid or expired auth token", status: 401 };
    const data = await res.json();
    const uid = data?.users?.[0]?.localId;
    if (!uid) return { error: "Invalid auth token", status: 401 };
    return { uid };
}

type Criteria = { task: number; coherence: number; vocabulary: number; grammar: number };
type Feedback = {
    band: number;
    criteria: Criteria;
    summary: string;
    strengths: string[];
    improvements: string[];
    corrections: { original: string; corrected: string; note: string }[];
};

const clampBand = (value: unknown): number => {
    const n = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(n)) return 5;
    return Math.max(0, Math.min(9, Math.round(n * 2) / 2));
};

const text = (value: unknown, max = 400): string =>
    typeof value === "string" ? value.trim().slice(0, max) : "";

const list = (value: unknown, max = 4): string[] =>
    Array.isArray(value)
        ? value.filter((v): v is string => typeof v === "string" && v.trim().length > 0).slice(0, max).map((v) => v.trim().slice(0, 240))
        : [];

function normalize(raw: unknown): Feedback {
    const d = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
    const c = (typeof d.criteria === "object" && d.criteria !== null ? d.criteria : {}) as Record<string, unknown>;
    const correctionsRaw = Array.isArray(d.corrections) ? d.corrections : [];
    return {
        band: clampBand(d.band),
        criteria: {
            task: clampBand(c.task),
            coherence: clampBand(c.coherence),
            vocabulary: clampBand(c.vocabulary),
            grammar: clampBand(c.grammar),
        },
        summary: text(d.summary, 600) || "Feedback generated.",
        strengths: list(d.strengths),
        improvements: list(d.improvements),
        corrections: correctionsRaw
            .map((item) => {
                const r = (typeof item === "object" && item !== null ? item : {}) as Record<string, unknown>;
                return { original: text(r.original, 200), corrected: text(r.corrected, 200), note: text(r.note, 240) };
            })
            .filter((item) => item.original && item.corrected)
            .slice(0, 8),
    };
}

export async function POST(req: Request) {
    try {
        const authResult = await requireUser(req);
        if ("error" in authResult) {
            return NextResponse.json({ error: authResult.error }, { status: authResult.status });
        }

        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json({ error: "Server misconfigured: GEMINI_API_KEY is not set" }, { status: 500 });
        }

        const body = await req.json().catch(() => ({}));
        const essay = typeof body?.essay === "string" ? body.essay.trim() : "";
        const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
        const task = body?.task === "task1" ? "task1" : "task2";
        if (essay.length < 80) {
            return NextResponse.json({ error: "Essay is too short (minimum 80 characters)" }, { status: 400 });
        }
        if (essay.length > 12000) {
            return NextResponse.json({ error: "Essay is too long (maximum 12000 characters)" }, { status: 400 });
        }

        const words = essay.split(/\s+/).filter(Boolean).length;
        const instruction = `You are an experienced IELTS examiner. Assess this ${task === "task1" ? "Academic Writing Task 1" : "Writing Task 2"} answer.
Task prompt: ${prompt || "(not provided)"}
Word count: ${words}

Return ONLY a valid JSON object (no markdown) with these fields:
- band: number (0-9, half bands allowed) overall IELTS writing band
- criteria: object with numbers 0-9 in half bands: task, coherence, vocabulary, grammar
- summary: string (2-3 sentences, plain language)
- strengths: array of 2-4 short strings
- improvements: array of 2-4 short strings, specific and actionable
- corrections: array of up to 6 objects {original, corrected, note} quoting the student's words

Be honest but constructive. Judge against real IELTS band descriptors, not perfection. If the answer is under the word limit, mention it in improvements and do not award more than band 6 in task.

Essay:
"""
${essay}
"""`;

        const models = ["gemini-2.0-flash-exp", "gemini-2.5-flash", "gemini-2.0-flash"];
        let lastError = "No model succeeded";
        for (const modelName of models) {
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent(instruction);
                let clean = result.response.text().replace(/```json/g, "").replace(/```/g, "").trim();
                const first = clean.indexOf("{");
                const last = clean.lastIndexOf("}");
                if (first === -1 || last === -1) throw new Error("Model did not return JSON object");
                clean = clean.substring(first, last + 1);
                const parsed = JSON.parse(clean);
                return NextResponse.json(normalize(parsed));
            } catch (error) {
                lastError = error instanceof Error ? error.message : String(error);
                console.warn(`Gemini model ${modelName} failed:`, lastError);
            }
        }

        return NextResponse.json({ error: "Failed to check writing", details: lastError }, { status: 502 });
    } catch (error) {
        console.error("Writing feedback failed:", error);
        return NextResponse.json({ error: "Failed to check writing" }, { status: 500 });
    }
}
