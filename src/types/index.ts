import { Timestamp } from "firebase/firestore";

export interface Vocabulary {
    id: string;
    word: string;
    meaning: string;
    contextUse: string;
    phonetic?: string;
    synonyms: string[];
    antonyms: string[];
    partOfSpeech: "noun" | "verb" | "adj" | "adv" | "phrase";
    topic: string;
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    mastery: "new" | "learning" | "mastered";
    reviewCount: number;
    lastReviewedAt: Timestamp | null;
    nextReviewAt: Timestamp | null;
    createdBy: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

export type MasteryLevel = "new" | "learning" | "mastered";
