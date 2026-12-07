import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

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

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const modeParam = searchParams.get("mode") || "ielts";
    const allowedModes = new Set(["beginner", "visual", "ielts"]);
    const mode = allowedModes.has(modeParam) ? modeParam : "ielts";
    const refresh = searchParams.get("refresh") === "true";
    try {
        const authResult = await requireUser(req);
        if ("error" in authResult) {
            return NextResponse.json({ error: authResult.error }, { status: authResult.status });
        }
        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json({ error: "Server misconfigured: GEMINI_API_KEY is not set" }, { status: 500 });
        }
        // modes: 'beginner' (Level 1), 'visual' (Level 2), 'ielts' (Level 3)
        const today = new Date().toISOString().split("T")[0];
        const docId = `daily_${mode}_${today}`;
        const docRef = doc(db, "daily_vocab", docId);

        // Only check cache if NOT refreshing
        if (!refresh) {
            try {
                const snap = await getDoc(docRef);
                if (snap.exists()) {
                    return NextResponse.json(snap.data());
                }
            } catch (error) {
                console.warn("Firestore read failed, generating fresh:", error);
            }
        }

        console.log(`Generating daily vocab for mode: ${mode}`);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

        let prompt = "";

        if (mode === "beginner") {
            prompt = `Generate 12 advanced IELTS Band 9 vocabulary words (General Topics).
             Return a JSON array where each object has:
             - id: string (unique)
             - en: string (English word)
             - targetVal: string (Indonesian meaning)
             - type: "text"
             Strict JSON only.`;
        } else if (mode === "visual") {
            prompt = `Generate 12 advanced IELTS Band 9 concrete nouns (Visualizable).
             Return a JSON array where each object has:
             - id: string
             - en: string
             - targetVal: string (Indonesian meaning)
             - visual: string (A single emoji representing the concept)
             - type: "emoji"
             Strict JSON.`;
        } else {
            // IELTS (Level 3)
            prompt = `Generate 12 advanced IELTS Band 9 vocabulary words (Abstract/Complex).
             Return a JSON array where each object has:
             - id: string
             - en: string
             - targetVal: string (Indonesian meaning)
             - visual: string (Conceptual emoji)
             - type: "emoji"
             Strict JSON.`;
        }

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();

        text = text.replace(/```json/g, "").replace(/```/g, "").trim();
        const start = text.indexOf("[");
        const end = text.lastIndexOf("]");
        if (start !== -1 && end !== -1) text = text.substring(start, end + 1);

        const words = JSON.parse(text);

        const payload = {
            date: today,
            mode,
            words: words
        };

        try {
            await setDoc(docRef, payload);
        } catch (error) {
            console.error("Firestore write failed:", error);
        }

        return NextResponse.json(payload);

    } catch (error) {
        console.error("Daily Generation Error:", error);
        // Robust Fallback Data (IELTS Band 9 Only)
        const fallbackWords = mode === 'beginner' ? [
            { id: "eph", en: "Ephemeral", targetVal: "Sementara", type: "text" },
            { id: "ser", en: "Serendipity", targetVal: "Kebetulan indah", type: "text" },
            { id: "pet", en: "Petrichor", targetVal: "Bau hujan", type: "text" },
            { id: "lum", en: "Luminous", targetVal: "Bercahaya", type: "text" },
            { id: "sol", en: "Solitude", targetVal: "Kesendirian", type: "text" },
            { id: "ine", en: "Ineffable", targetVal: "Tak terlukiskan", type: "text" },
            { id: "elo", en: "Eloquent", targetVal: "Fasih", type: "text" },
            { id: "epi", en: "Epiphany", targetVal: "Pencerahan", type: "text" },
            { id: "son", en: "Sonorous", targetVal: "Menggema", type: "text" },
            { id: "lim", en: "Limerence", targetVal: "Tergila-gila", type: "text" },
            { id: "eth", en: "Ethereal", targetVal: "Sangat halus", type: "text" },
            { id: "mell", en: "Mellifluous", targetVal: "Merdu", type: "text" }
        ] : [
            { id: "ubi", en: "Ubiquitous", targetVal: "Ada dimana-mana", visual: "🌐", type: "emoji" },
            { id: "per", en: "Pernicious", targetVal: "Berbahaya", visual: "☠️", type: "emoji" },
            { id: "mag", en: "Magnanimous", targetVal: "Dermawan", visual: "🤲", type: "emoji" },
            { id: "sto", en: "Stoic", targetVal: "Tabah", visual: "🗿", type: "emoji" },
            { id: "zen", en: "Zenith", targetVal: "Puncak", visual: "🏔️", type: "emoji" },
            { id: "nad", en: "Nadir", targetVal: "Titik terendah", visual: "🕳️", type: "emoji" },
            { id: "obs", en: "Obsolete", targetVal: "Usang", visual: "💾", type: "emoji" },
            { id: "nov", en: "Novice", targetVal: "Pemula", visual: "🌱", type: "emoji" },
            { id: "vet", en: "Veteran", targetVal: "Berpengalaman", visual: "🎖️", type: "emoji" },
            { id: "syn", en: "Synergy", targetVal: "Sinergi", visual: "🤝", type: "emoji" },
            { id: "har", en: "Harmony", targetVal: "Harmoni", visual: "☯️", type: "emoji" },
            { id: "cha", en: "Chaos", targetVal: "Kekacauan", visual: "🌀", type: "emoji" }
        ];

        return NextResponse.json({
            error: "Failed to generate daily vocab, using fallback",
            words: fallbackWords
        });
    }
}
