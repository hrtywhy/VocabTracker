"use client"
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { addVocab } from "@/services/vocabService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Loader2, Sparkles, X } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function AddVocabPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [isAutoFill, setIsAutoFill] = useState(true); // AutoFill mode by default

    const [formData, setFormData] = useState({
        word: "",
        meaning: "",
        contextUse: "",
        synonyms: "",
        antonyms: "",
        partOfSpeech: "noun",
        topic: "General",
        level: "B2",
    });

    const generateDetails = async () => {
        if (!formData.word) return;

        // Check if puter is loaded
        if (!(window as any).puter) {
            alert("Puter.js not loaded. Please refresh or check connection.");
            return;
        }

        setGenerating(true);
        try {
            const prompt = `Analyze the English word "${formData.word}". 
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

            const models = [
                'claude-3-7-sonnet-latest',
                'gpt-5.2-chat-latest',
                'gemini-2.5-flash',
                'claude-3-5-sonnet-latest',
                'gpt-4o'
            ];

            let text = "";
            let generated = false;
            let lastError;

            for (const model of models) {
                try {
                    console.log(`Attempting Puter AI with model: ${model}`);
                    const response = await (window as any).puter.ai.chat(prompt, { model });
                    text = response?.message?.content?.[0]?.text || "";
                    if (text) {
                        generated = true;
                        console.log(`✅ Success with ${model}`);
                        break;
                    }
                } catch (e) {
                    console.warn(`❌ Failed with ${model}`, e);
                    lastError = e;
                }
            }

            if (!generated) {
                throw lastError || new Error("All models failed");
            }

            console.log("Puter Response:", text);

            // Clean up markdown code blocks if present
            let cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
            const firstBrace = cleanText.indexOf("{");
            const lastBrace = cleanText.lastIndexOf("}");
            if (firstBrace !== -1 && lastBrace !== -1) {
                cleanText = cleanText.substring(firstBrace, lastBrace + 1);
            }

            const data = JSON.parse(cleanText);

            setFormData(prev => ({
                ...prev,
                partOfSpeech: data.partOfSpeech || "noun",
                meaning: data.meaning || "",
                contextUse: data.contextUse || "",
                synonyms: Array.isArray(data.synonyms) ? data.synonyms.join(", ") : "",
                antonyms: Array.isArray(data.antonyms) ? data.antonyms.join(", ") : "",
                topic: data.topic || "General",
                level: data.level || "B2"
            }));

        } catch (error: any) {
            console.error("Failed to generate details", error);
            const errStr = typeof error === 'object' ? JSON.stringify(error) : String(error);
            alert(`AI Generation Failed: ${error.message || errStr}`);
        } finally {
            setGenerating(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setLoading(true);
        try {
            await addVocab({
                word: formData.word,
                meaning: formData.meaning,
                contextUse: formData.contextUse,
                synonyms: formData.synonyms
                    .split(",")
                    .map((s) => s.trim())
                    .filter((s) => s),
                antonyms: formData.antonyms
                    .split(",")
                    .map((s) => s.trim())
                    .filter((s) => s),
                partOfSpeech: formData.partOfSpeech as any,
                topic: formData.topic,
                level: formData.level as any,
                createdBy: user.uid,
                mastery: "new",
            });
            router.push("/dashboard");
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    return (
        <div className="max-w-2xl mx-auto">
            <Card className="border-slate-200 shadow-md relative">
                <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4 flex flex-row items-center justify-between">
                    <CardTitle className="text-2xl font-bold text-slate-800">
                        Add New Vocabulary
                    </CardTitle>
                    <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard/bank")} className="h-8 w-8 text-slate-500 hover:text-slate-900">
                        <X className="h-4 w-4" />
                    </Button>
                </CardHeader>
                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Mode Switch */}
                        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <Switch
                                    id="mode-switch"
                                    checked={isAutoFill}
                                    onCheckedChange={setIsAutoFill}
                                />
                                <Label htmlFor="mode-switch" className="cursor-pointer">
                                    <span className="font-semibold">{isAutoFill ? "AutoFill AI" : "Manual Input"}</span>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {isAutoFill ? "AI will detect and fill details automatically" : "Fill all details manually"}
                                    </p>
                                </Label>
                            </div>
                        </div>

                        {/* Word Input & Auto-Generate */}
                        <div className="flex gap-4 items-end">
                            <div className="space-y-2 flex-1">
                                <Label className="text-slate-600">Word / Phrase</Label>
                                <Input
                                    required
                                    value={formData.word}
                                    onChange={(e) => handleChange("word", e.target.value)}
                                    placeholder="Enter word to learn..."
                                    className="text-lg"
                                />
                            </div>
                            {isAutoFill && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={generateDetails}
                                    disabled={!formData.word || generating}
                                >
                                    {generating ? <Loader2 className="animate-spin h-4 w-4" /> : <Sparkles className="h-4 w-4 text-indigo-500 mr-2" />}
                                    {generating ? "AI Detecting..." : "Auto-Fill"}
                                </Button>
                            )}
                        </div>

                        <div className="border-t border-slate-100 pt-4 mt-2">
                            <p className="text-xs text-muted-foreground mb-4 uppercase tracking-wider font-semibold">Details</p>
                            {/* Word & POS */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-slate-600">Part of Speech</Label>
                                    <Select
                                        value={formData.partOfSpeech}
                                        onValueChange={(v) => handleChange("partOfSpeech", v)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="noun">Noun</SelectItem>
                                            <SelectItem value="verb">Verb</SelectItem>
                                            <SelectItem value="adj">Adjective</SelectItem>
                                            <SelectItem value="adv">Adverb</SelectItem>
                                            <SelectItem value="phrase">Phrase</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-slate-600">Topic</Label>
                                    <Select
                                        value={formData.topic}
                                        onValueChange={(v) => handleChange("topic", v)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="General">General</SelectItem>
                                            <SelectItem value="Education">Education</SelectItem>
                                            <SelectItem value="Technology">Technology</SelectItem>
                                            <SelectItem value="Environment">Environment</SelectItem>
                                            <SelectItem value="Health">Health</SelectItem>
                                            <SelectItem value="Society">Society</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {/* Meaning */}
                            <div className="space-y-2 mt-4">
                                <Label className="text-slate-600">Meaning</Label>
                                <Textarea
                                    required
                                    value={formData.meaning}
                                    onChange={(e) => handleChange("meaning", e.target.value)}
                                    placeholder="Definition..."
                                    className="resize-none"
                                    rows={3}
                                />
                            </div>

                            {/* Context */}
                            <div className="space-y-2 mt-4">
                                <Label className="text-slate-600">Example Sentences</Label>
                                <Textarea
                                    required
                                    value={formData.contextUse}
                                    onChange={(e) => handleChange("contextUse", e.target.value)}
                                    placeholder="Example sentence..."
                                    className="resize-none"
                                    rows={2}
                                />
                            </div>

                            {/* Synonyms & Antonyms */}
                            <div className="grid grid-cols-2 gap-4 mt-4">
                                <div className="space-y-2">
                                    <Label className="text-slate-600">
                                        Synonyms (comma separated)
                                    </Label>
                                    <Input
                                        value={formData.synonyms}
                                        onChange={(e) => handleChange("synonyms", e.target.value)}
                                        placeholder="prevalent, pervasive"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-slate-600">Antonyms</Label>
                                    <Input
                                        value={formData.antonyms}
                                        onChange={(e) => handleChange("antonyms", e.target.value)}
                                        placeholder="rare, scarce"
                                    />
                                </div>
                            </div>

                            {/* Level */}
                            <div className="grid grid-cols-2 gap-4 mt-4">

                                <div className="space-y-2">
                                    <Label className="text-slate-600">CEFR Level</Label>
                                    <Select
                                        value={formData.level}
                                        onValueChange={(v) => handleChange("level", v)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="A1">A1 (Beginner)</SelectItem>
                                            <SelectItem value="A2">A2 (Elementary)</SelectItem>
                                            <SelectItem value="B1">B1 (Intermediate)</SelectItem>
                                            <SelectItem value="B2">B2 (Upper Intermediate)</SelectItem>
                                            <SelectItem value="C1">C1 (Advanced)</SelectItem>
                                            <SelectItem value="C2">C2 (Mastery)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={loading}
                        >
                            {loading ? (
                                <Loader2 className="animate-spin mr-2" />
                            ) : (
                                "Save Vocabulary"
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
