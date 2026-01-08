import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

// Primary: Gemini API (Free Tier Friendly)
export const runtime = "edge";
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
    try {
        const { word } = await req.json();

        if (!word) {
            return NextResponse.json({ error: "Word is required" }, { status: 400 });
        }

        const prompt = `Analyze the English word "${word}". 
Return ONLY a valid JSON object (no markdown formatting) with the following fields:
- partOfSpeech: string (one of: "noun", "verb", "adj", "adv", "phrase")
- meaning: string (Indonesian translation of the meaning)
- contextUse: string (A simple English example sentence using the word naturally)
- synonyms: array of strings (max 3)
- antonyms: array of strings (max 3)
- topic: string (Best fit: "General", "Education", "Technology", "Environment", "Health", "Society")
- level: string (Best fit CEFR level: "A1", "A2", "B1", "B2", "C1", "C2")

Example format:
{
  "partOfSpeech": "noun",
  "meaning": "Penjelasan dalam bahasa Indonesia...",
  "contextUse": "Sentence...",
  "synonyms": ["a", "b"],
  "antonyms": ["c"],
  "topic": "General",
  "level": "B2"
}`;

        let data;
        let usedFallback = false;

        const models = ["gemini-2.0-flash-exp", "gemini-2.5-flash", "gemini-2.0-flash"];
        let modelError;

        for (const modelName of models) {
            try {
                console.log(`Attempting Gemini API (${modelName})...`);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent(prompt);
                const response = await result.response;
                const text = response.text();

                // Clean up markdown code blocks if present
                let cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
                const firstBrace = cleanText.indexOf("{");
                const lastBrace = cleanText.lastIndexOf("}");
                if (firstBrace !== -1 && lastBrace !== -1) {
                    cleanText = cleanText.substring(firstBrace, lastBrace + 1);
                }

                // Validation: ensure keys exist
                const parsed = JSON.parse(cleanText);
                data = {
                    partOfSpeech: parsed.partOfSpeech || "noun",
                    meaning: parsed.meaning || "",
                    contextUse: parsed.contextUse || parsed.context_use || "",
                    synonyms: Array.isArray(parsed.synonyms) ? parsed.synonyms : [],
                    antonyms: Array.isArray(parsed.antonyms) ? parsed.antonyms : [],
                    topic: parsed.topic || "General",
                    level: parsed.level || "B2"
                };

                console.log(`✅ Gemini API succeeded with ${modelName}`);
                modelError = null;
                break; // Stop if successful
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                console.log(`❌ Gemini API failed for ${modelName}:`, errorMessage);
                modelError = errorMessage;
                // Continue to next model
            }
        }

        if (modelError || !data) {
            usedFallback = true;
            const finalError = modelError || "No data generated";

            // Last Resort: Show Error for Debugging
            data = {
                partOfSpeech: "noun",
                meaning: `[AI Error: ${finalError}]`,
                contextUse: `System encountered an error. Please check API Response.`,
                synonyms: [],
                antonyms: [],
                topic: "General",
                level: "B2",
            };
        }

        return NextResponse.json({ ...data, usedFallback });
    } catch (error) {
        console.error("❌ Generation failed:", error);
        return NextResponse.json(
            {
                error: "Failed to generate data",
                details: error instanceof Error ? error.message : String(error),
            },
            { status: 500 }
        );
    }
}
