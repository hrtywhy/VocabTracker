"use client"
import { useEffect, useState } from "react";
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

    // Opened from "Share to VocabTracker" on a phone: a single word fills the word,
    // a longer selection becomes the example sentence.
    const [sharedNote, setSharedNote] = useState<string | null>(null);
    useEffect(() => {
        const q = new URLSearchParams(window.location.search);
        const shared = (q.get("text") || q.get("title") || "").trim().slice(0, 600);
        if (!shared) return;
        const words = shared.split(/\s+/);
        if (words.length <= 3) {
            setFormData((f) => ({ ...f, word: shared.replace(/[^\p{L}\s'-]/gu, "").trim() }));
        } else {
            setFormData((f) => ({ ...f, contextUse: shared }));
            setSharedNote(shared);
        }
    }, []);

    const [extra, setExtra] = useState<{ collocations: string[]; wordForms: string[]; phonetic: string }>({ collocations: [], wordForms: [], phonetic: "" });

    const generateDetails = async () => {
        if (!formData.word) return;

        setGenerating(true);
        try {
            const token = await user?.getIdToken();
            if (!token) {
                alert("Please sign in again.");
                return;
            }
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ word: formData.word }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.details || errorData.error || "Failed to generate data");
            }

            const data = await response.json();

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
            setExtra({
                collocations: Array.isArray(data.collocations) ? data.collocations : [],
                wordForms: Array.isArray(data.wordForms) ? data.wordForms : [],
                phonetic: typeof data.phonetic === "string" ? data.phonetic : "",
            });

        } catch (error) {
            console.error("Failed to generate details", error);
            const errStr = error instanceof Error ? error.message : String(error);
            alert(`AI Generation Failed: ${errStr}`);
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
                partOfSpeech: formData.partOfSpeech as "noun" | "verb" | "adj" | "adv" | "phrase",
                topic: formData.topic,
                level: formData.level as "A1" | "A2" | "B1" | "B2" | "C1" | "C2",
                createdBy: user.uid,
                mastery: "new",
                ...(extra.collocations.length ? { collocations: extra.collocations } : {}),
                ...(extra.wordForms.length ? { wordForms: extra.wordForms } : {}),
                ...(extra.phonetic ? { phonetic: extra.phonetic } : {}),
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
                <CardHeader className="bg-muted/50 border-b pb-4 flex flex-row items-center justify-between">
                    <CardTitle className="text-2xl font-bold">
                        Add New Vocabulary
                    </CardTitle>
                    <Button variant="ghost" size="icon" aria-label="Back to word bank" onClick={() => router.push("/dashboard/bank")} className="h-8 w-8 text-muted-foreground hover:text-foreground">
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
                                <Label className="text-muted-foreground">Word / Phrase</Label>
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
                                    <Label className="text-muted-foreground">Part of Speech</Label>
                                    <Select
                                        value={formData.partOfSpeech}
                                        onValueChange={(v) => handleChange("partOfSpeech", v)}
                                    >
                                        <SelectTrigger aria-label="Part of Speech">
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
                                    <Label className="text-muted-foreground">Topic</Label>
                                    <Select
                                        value={formData.topic}
                                        onValueChange={(v) => handleChange("topic", v)}
                                    >
                                        <SelectTrigger aria-label="Topic">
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
                                <Label className="text-muted-foreground">Meaning</Label>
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
                                <Label className="text-muted-foreground">Example Sentences</Label>
                                <Textarea
                                    required
                                    value={formData.contextUse}
                                    onChange={(e) => handleChange("contextUse", e.target.value)}
                                    placeholder="Example sentence..."
                                    className="resize-none"
                                    rows={2}
                                />
                            </div>

                            {sharedNote && (
                                <p className="mt-4 rounded-xl bg-muted/50 p-3 text-sm">
                                    Shared text was added as the example. Type the word you want to learn from it above.
                                </p>
                            )}

                            {(extra.collocations.length > 0 || extra.wordForms.length > 0) && (
                                <div className="mt-4 space-y-1 rounded-xl border bg-muted/40 p-3 text-sm">
                                    {extra.phonetic && <p className="text-muted-foreground">{extra.phonetic}</p>}
                                    {extra.collocations.length > 0 && <p><span className="font-medium">Collocations:</span> {extra.collocations.join(", ")}</p>}
                                    {extra.wordForms.length > 0 && <p><span className="font-medium">Word forms:</span> {extra.wordForms.join(", ")}</p>}
                                </div>
                            )}

                            {/* Synonyms & Antonyms */}
                            <div className="grid grid-cols-2 gap-4 mt-4">
                                <div className="space-y-2">
                                    <Label className="text-muted-foreground">
                                        Synonyms (comma separated)
                                    </Label>
                                    <Input
                                        value={formData.synonyms}
                                        onChange={(e) => handleChange("synonyms", e.target.value)}
                                        placeholder="prevalent, pervasive"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-muted-foreground">Antonyms</Label>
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
                                    <Label className="text-muted-foreground">CEFR Level</Label>
                                    <Select
                                        value={formData.level}
                                        onValueChange={(v) => handleChange("level", v)}
                                    >
                                        <SelectTrigger aria-label="CEFR Level">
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
