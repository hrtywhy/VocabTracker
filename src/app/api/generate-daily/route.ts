import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { DAY, LIMITS, getKv, rateLimit, requireUser, tooMany } from "@/lib/server-auth";

export const runtime = "edge";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");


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
        // Counted on every call: the shared cache below may be unavailable, in which case each call generates.
        const quota = await rateLimit(authResult.uid, "dailyWords", LIMITS.dailyWords, DAY);
        if (!quota.ok) return tooMany(quota.retryAfter, "daily word refreshes");
        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json({ error: "Server misconfigured: GEMINI_API_KEY is not set" }, { status: 500 });
        }
        // modes: 'beginner' (Level 1), 'visual' (Level 2), 'ielts' (Level 3)
        const today = new Date().toISOString().split("T")[0];
        // Shared cache in Cloudflare KV (the Firestore web SDK does not work in edge workers).
        const cacheKey = `daily:${mode}:${today}`;
        const kv = getKv();

        if (!refresh && kv) {
            const cached = await kv.get(cacheKey).catch(() => null);
            if (cached) {
                try {
                    return NextResponse.json(JSON.parse(cached));
                } catch { /* bad cache entry: generate again */ }
            }
        }

        console.log(`Generating daily vocab for mode: ${mode}`);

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

        // Try a second model when the first is overloaded (503) or slow.
        let text = "";
        let lastError: unknown = null;
        for (const name of ["gemini-2.5-flash", "gemini-2.0-flash"]) {
            try {
                const model = genAI.getGenerativeModel({ model: name });
                const result = await Promise.race([
                    model.generateContent(prompt),
                    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("AI timeout")), 12000)),
                ]);
                text = result.response.text();
                break;
            } catch (e) {
                lastError = e;
            }
        }
        if (!text) throw lastError ?? new Error("AI returned nothing");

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

        if (!Array.isArray(words) || words.length < 4) throw new Error("AI returned too few words");
        if (kv) await kv.put(cacheKey, JSON.stringify(payload), { expirationTtl: 2 * DAY }).catch(() => undefined);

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
            // Short, non-secret cause so a failing AI call can be diagnosed from the response.
            reason: (error instanceof Error ? error.message : String(error)).slice(0, 160),
            words: fallbackWords
        });
    }
}
