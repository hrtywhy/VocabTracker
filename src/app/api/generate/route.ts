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

    // Verify Firebase ID token via Identity Toolkit (edge-compatible, no firebase-admin).
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token }),
    });

    if (!res.ok) {
        return { error: "Invalid or expired auth token", status: 401 };
    }
    const data = await res.json();
    const uid = data?.users?.[0]?.localId;
    if (!uid) return { error: "Invalid auth token", status: 401 };
    return { uid };
}

const ALLOWED_POS = new Set(["noun", "verb", "adj", "adv", "phrase"]);
const ALLOWED_TOPICS = new Set(["General", "Education", "Technology", "Environment", "Health", "Society"]);
const ALLOWED_LEVELS = new Set(["A1", "A2", "B1", "B2", "C1", "C2"]);

function normalize(data: unknown, word: string) {
    const d = (typeof data === "object" && data !== null ? data : {}) as Record<string, unknown>;
    const partOfSpeech = typeof d.partOfSpeech === "string" && ALLOWED_POS.has(d.partOfSpeech) ? d.partOfSpeech : "noun";
    const topic = typeof d.topic === "string" && ALLOWED_TOPICS.has(d.topic) ? d.topic : "General";
    const level = typeof d.level === "string" && ALLOWED_LEVELS.has(d.level) ? d.level : "B2";
    const meaning = typeof d.meaning === "string" && d.meaning.trim() ? d.meaning.trim().slice(0, 500) : "";
    const contextUseRaw = typeof d.contextUse === "string" ? d.contextUse : (typeof d.context_use === "string" ? d.context_use : "");
    const contextUse = (contextUseRaw.trim() || `Example sentence with "${word}".`).slice(0, 500);
    const synonyms = Array.isArray(d.synonyms) ? d.synonyms.filter((s): s is string => typeof s === "string").slice(0, 5).map(s => s.slice(0, 60)) : [];
    const antonyms = Array.isArray(d.antonyms) ? d.antonyms.filter((s): s is string => typeof s === "string").slice(0, 5).map(s => s.slice(0, 60)) : [];
    if (!meaning) throw new Error("AI response missing meaning");
    return { partOfSpeech, meaning, contextUse, synonyms, antonyms, topic, level };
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
        const word = typeof body?.word === "string" ? body.word.trim() : "";
        if (!word || word.length > 80) {
            return NextResponse.json({ error: "Word is required (max 80 chars)" }, { status: 400 });
        }

        const prompt = `Analyze the English word "${word}".
Return ONLY a valid JSON object (no markdown formatting) with the following fields:
- partOfSpeech: string (one of: "noun", "verb", "adj", "adv", "phrase")
- meaning: string (Indonesian translation of the meaning)
- contextUse: string (A simple English example sentence using the word naturally)
- synonyms: array of strings (max 3)
- antonyms: array of strings (max 3)
- topic: string (Best fit: "General", "Education", "Technology", "Environment", "Health", "Society")
- level: string (Best fit CEFR level: "A1", "A2", "B1", "B2", "C1", "C2")`;

        const models = ["gemini-2.0-flash-exp", "gemini-2.5-flash", "gemini-2.0-flash"];
        let lastError = "No model succeeded";
        for (const modelName of models) {
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent(prompt);
                const text = result.response.text();
                let cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
                const firstBrace = cleanText.indexOf("{");
                const lastBrace = cleanText.lastIndexOf("}");
                if (firstBrace === -1 || lastBrace === -1) throw new Error("Model did not return JSON object");
                cleanText = cleanText.substring(firstBrace, lastBrace + 1);
                const parsed = JSON.parse(cleanText);
                const data = normalize(parsed, word);
                return NextResponse.json({ ...data, usedFallback: false });
            } catch (error) {
                lastError = error instanceof Error ? error.message : String(error);
                console.warn(`Gemini model ${modelName} failed:`, lastError);
            }
        }

        return NextResponse.json(
            { error: "Failed to generate word data", details: lastError },
            { status: 502 }
        );
    } catch (error) {
        console.error("Generation failed:", error);
        return NextResponse.json(
            { error: "Failed to generate data" },
            { status: 500 }
        );
    }
}
