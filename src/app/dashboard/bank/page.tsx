"use client"
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getVocabularies } from "@/services/vocabService";
import { Vocabulary } from "@/types";
import { VocabDataTable } from "@/components/vocab-data-table";
import { Skeleton } from "@/components/ui/skeleton";

export default function VocabListPage() {
    const { user } = useAuth();
    const [vocabs, setVocabs] = useState<Vocabulary[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            setLoading(true);
            getVocabularies(user.uid).then(data => {
                setVocabs(data);
                setLoading(false);
            });
        }
    }, [user]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-2">
                <div>
                    <h1 className="text-base sm:text-lg font-semibold tracking-tight">Vocabulary Library</h1>
                    <p className="text-xs sm:text-sm text-muted-foreground">Manage your personal IELTS dictionary.</p>
                </div>
            </div>

            {loading ? (
                <div className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-64 w-full" />
                </div>
            ) : (
                <VocabDataTable data={vocabs} />
            )}
        </div>
    )
}
