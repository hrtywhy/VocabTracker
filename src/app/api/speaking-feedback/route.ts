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

const clampBand = (value: unknown): number => {
    const n = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(n)) return 5;
    return Math.max(0, Math.min(9, Math.round(n * 2) / 2));
};

const text = (value: unknown, max = 500): string => (typeof value === "string" ? value.trim().slice(0, max) : "");
const list = (value: unknown, max = 4): string[] =>
    Array.isArray(value)
        ? value.filter((v): v is string => typeof v === "string" && v.trim().length > 0).slice(0, max).map((v) => v.trim().slice(0, 240))
        : [];

function normalize(raw: unknown) {
    const d = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
    const c = (typeof d.criteria === "object" && d.criteria !== null ? d.criteria : {}) as Record<string, unknown>;
    return {
        transcript: text(d.transcript, 4000),
        band: clampBand(d.band),
        criteria: {
            fluency: clampBand(c.fluency),
            lexical: clampBand(c.lexical),
            grammar: clampBand(c.grammar),
            pronunciation: clampBand(c.pronunciation),
        },
        summary: text(d.summary, 700) || "Feedback generated.",
        strengths: list(d.strengths),
        improvements: list(d.improvements),
        fillerWords: text(d.fillerWords, 200),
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
        const audio = typeof body?.audio === "string" ? body.audio : "";
        const mimeType = typeof body?.mimeType === "string" ? body.mimeType.slice(0, 60) : "audio/wav";
        const transcript = typeof body?.transcript === "string" ? body.transcript.trim().slice(0, 6000) : "";
        const promptText = typeof body?.prompt === "string" ? body.prompt.trim().slice(0, 1000) : "";
        const part = body?.part === 1 || body?.part === 3 ? String(body.part) : "2";

        if (!audio && transcript.length < 30) {
            return NextResponse.json({ error: "Record an answer or type at least a few sentences" }, { status: 400 });
        }
        if (audio.length > 9_000_000) {
            return NextResponse.json({ error: "Recording is too long. Keep it under 2 minutes." }, { status: 400 });
        }

        const instruction = `You are an experienced IELTS Speaking examiner. Assess this answer for Speaking Part ${part}.
Question or cue card: ${promptText || "(not provided)"}

${audio ? "Listen to the recording, transcribe what the candidate actually said, then assess it." : "Assess the written transcript of what the candidate said."}

Return ONLY a valid JSON object (no markdown) with:
- transcript: string (verbatim transcript of the answer, corrected only for obvious speech recognition noise)
- band: number (0-9, half bands) overall speaking band
- criteria: object with numbers 0-9 in half bands: fluency, lexical, grammar, pronunciation
- summary: string (2-3 sentences, plain language)
- strengths: array of 2-4 short strings
- improvements: array of 2-4 short, actionable strings
- fillerWords: string (brief note on fillers or pace, empty if none)

If the answer is very short or off-topic, cap the band at 5 and say why in improvements.

${transcript ? `Transcript supplied by the candidate:\n"""\n${transcript}\n"""` : ""}`;

        const models = ["gemini-2.0-flash-exp", "gemini-2.5-flash", "gemini-2.0-flash"];
        let lastError = "No model succeeded";
        for (const modelName of models) {
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const parts = audio
                    ? [{ inlineData: { mimeType, data: audio } }, { text: instruction }]
                    : [{ text: instruction }];
                const result = await model.generateContent(parts);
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

        return NextResponse.json({ error: "Failed to check speaking", details: lastError }, { status: 502 });
    } catch (error) {
        console.error("Speaking feedback failed:", error);
        return NextResponse.json({ error: "Failed to check speaking" }, { status: 500 });
    }
}
