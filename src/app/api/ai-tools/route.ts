import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { DAY, LIMITS, rateLimit, requireUser, tooMany } from "@/lib/server-auth";

export const runtime = "edge";

type Mode = "check" | "examples" | "breakdown";

const LEVELS = new Set(["A2", "B1", "B2", "C1"]);
const SITUATIONS = new Set(["study", "work", "travel", "daily life", "IELTS Writing", "IELTS Speaking"]);

function prompt(mode: Mode, body: Record<string, unknown>): string | null {
  const text = typeof body.text === "string" ? body.text.trim() : "";
  const word = typeof body.word === "string" ? body.word.trim() : "";
  if (mode === "check") {
    if (!text || text.length > 600) return null;
    return `You are an IELTS teacher helping an Indonesian learner. Check this sentence${word ? ` that should use the word "${word}"` : ""}:
"""${text}"""
Rules: keep the learner's meaning and wording where it is already correct; change only what is wrong or unnatural. Do not make it fancier than needed.
Return ONLY JSON: {"correct": boolean, "corrected": string, "issues": [{"wrong": string, "fix": string, "why_id": string, "why_en": string}], "tip_id": string, "tip_en": string}
"why_id" and "tip_id" are short explanations in Bahasa Indonesia; "why_en" and "tip_en" are the same in simple English. Max 4 issues. If correct, issues is [] and corrected equals the input.`;
  }
  if (mode === "examples") {
    if (!word || word.length > 60) return null;
    const level = typeof body.level === "string" && LEVELS.has(body.level) ? body.level : "B2";
    const situation = typeof body.situation === "string" && SITUATIONS.has(body.situation) ? body.situation : "IELTS Writing";
    return `Write 4 natural English example sentences using "${word}" for a ${level} learner, in the context of ${situation}. Vary the form and grammar. For each add an Indonesian translation.
Return ONLY JSON: {"examples": [{"en": string, "id": string}]}`;
  }
  if (mode === "breakdown") {
    if (!text || text.length > 800) return null;
    return `Break down this difficult English sentence from an IELTS Reading passage for an Indonesian learner:
"""${text}"""
Return ONLY JSON: {"main": string, "parts": [{"text": string, "role_en": string, "role_id": string}], "simple_en": string, "meaning_id": string}
"main" is the core subject + verb + object. "parts" lists each clause or phrase in order, with its job (e.g. "main clause", "relative clause describing X", "reason", "contrast"). "simple_en" rewrites it in plain English; "meaning_id" is a natural Indonesian translation. Max 6 parts.`;
  }
  return null;
}

export async function POST(req: Request) {
  const authResult = await requireUser(req);
  if ("error" in authResult) return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  if (!process.env.GEMINI_API_KEY) return NextResponse.json({ error: "Server misconfigured: GEMINI_API_KEY is not set" }, { status: 500 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const mode = body.mode as Mode;
  if (!["check", "examples", "breakdown"].includes(mode)) return NextResponse.json({ error: "Unknown mode" }, { status: 400 });
  const p = prompt(mode, body);
  if (!p) return NextResponse.json({ error: "Input is missing or too long" }, { status: 400 });

  const quota = await rateLimit(authResult.uid, "aiTools", LIMITS.aiTools, DAY);
  if (!quota.ok) return tooMany(quota.retryAfter, "AI tools");

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  for (const name of ["gemini-2.5-flash", "gemini-2.0-flash"]) {
    try {
      const model = genAI.getGenerativeModel({ model: name, generationConfig: { responseMimeType: "application/json" } });
      const out = await model.generateContent(p);
      const raw = out.response.text();
      const json = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
      return NextResponse.json({ ...json, remaining: quota.remaining });
    } catch (e) {
      console.warn(`ai-tools ${mode} via ${name} failed:`, e instanceof Error ? e.message : e);
    }
  }
  return NextResponse.json({ error: "The AI service didn't answer. Try again in a minute." }, { status: 502 });
}
