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
    mastery: MasteryLevel;
    reviewCount: number;
    /** SM-2 ease factor (default 2.5). */
    ease?: number;
    /** Current interval in days. */
    interval?: number;
    /** Times the word was forgotten after being learned. */
    lapses?: number;
    collocations?: string[];
    wordForms?: string[];
    lastReviewedAt: Timestamp | null;
    nextReviewAt: Timestamp | null;
    createdBy: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

export type MasteryLevel = "new" | "learning" | "strong" | "mastered";
