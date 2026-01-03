"use client"

import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import { getVocabularies, updateVocab } from "@/services/vocabService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Check } from "lucide-react";

const updates = [
    { word: "whisperer", antonym: "shouter" },
    { word: "luminary", antonym: "obscure person" },
    { word: "rowing", antonym: "stillness" },
    { word: "spill", antonym: "contain" },
    { word: "sculptor", antonym: "destroyer" },
    { word: "merely", antonym: "significantly" },
    { word: "to sum up", antonym: "elaborate" },
    { word: "whereas", antonym: "similarly" },
    { word: "by and large", antonym: "in specific cases" },
    { word: "on the outskirts of my city", antonym: "in the city center" },
    { word: "sightseeing", antonym: "staying indoors" },
    { word: "plethora", antonym: "scarcity" },
    { word: "dreaded", antonym: "welcomed" },
    { word: "diminutive", antonym: "enormous" },
    { word: "indelibly etched", antonym: "easily forgotten" },
    { word: "foster", antonym: "hinder" },
    { word: "desire to read", antonym: "reluctance to read" },
    { word: "indeed", antonym: "hardly" },
    { word: "nonetheless", antonym: "consequently" },
    { word: "despite", antonym: "because of" },
    { word: "moreover", antonym: "however" },
    { word: "nevertheless", antonym: "therefore" },
    { word: "meanwhile", antonym: "eventually" },
    { word: "although", antonym: "because" },
    { word: "therefore", antonym: "however" }
];

export default function UpdateAntonymsPage() {
    const { user } = useAuth();
    const [status, setStatus] = useState("idle");
    const [log, setLog] = useState<string[]>([]);

    const runUpdate = async () => {
        if (!user) return;
        setStatus("running");
        setLog(["Starting update..."]);

        try {
            const vocabs = await getVocabularies(user.uid);
            let updatedCount = 0;

            for (const update of updates) {
                const vocab = vocabs.find(v => v.word.toLowerCase() === update.word.toLowerCase());
                if (vocab) {
                    // Check if antonym needs update
                    if (!vocab.antonyms.includes(update.antonym)) {
                        const newAntonyms = [...vocab.antonyms, update.antonym];
                        await updateVocab(vocab.id, { antonyms: newAntonyms });
                        setLog(prev => [...prev, `Updated ${vocab.word}: +${update.antonym}`]);
                        updatedCount++;
                    } else {
                        setLog(prev => [...prev, `Skipped ${vocab.word}: already has antonym`]);
                    }
                } else {
                    setLog(prev => [...prev, `Not found: ${update.word}`]);
                }
            }
            setLog(prev => [...prev, `Done! Updated ${updatedCount} words.`]);
            setStatus("done");
        } catch (error) {
            console.error(error);
            setStatus("error");
            setLog(prev => [...prev, `Error: ${error}`]);
        }
    };

    return (
        <div className="max-w-md mx-auto mt-10">
            <Card>
                <CardHeader>
                    <CardTitle>Update Antonyms</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p>This will add missing antonyms to your vocabulary.</p>
                    <Button onClick={runUpdate} disabled={!user || status === "running"} className="w-full">
                        {status === "running" ? <Loader2 className="animate-spin mr-2" /> : <Check className="mr-2" />}
                        Run Update
                    </Button>
                    <div className="bg-slate-100 p-4 rounded text-xs font-mono h-64 overflow-y-auto">
                        {log.map((l, i) => <div key={i}>{l}</div>)}
                    </div>
                    {status === "done" && (
                        <Button variant="secondary" className="w-full" onClick={() => window.location.href = "/bank"}>
                            Go to Library
                        </Button>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
