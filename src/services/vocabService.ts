import { db } from "@/lib/firebase";
import { Vocabulary, MasteryLevel } from "@/types";
import {
    collection, addDoc, updateDoc, deleteDoc, doc,
    query, where, getDocs, Timestamp, orderBy, limit, increment
} from "firebase/firestore";

const COLLECTION = "vocabularies";

export class IndexRequiredError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "IndexRequiredError";
    }
}

export const addVocab = async (vocab: Omit<Vocabulary, "id" | "createdAt" | "updatedAt" | "reviewCount" | "lastReviewedAt" | "nextReviewAt">) => {
    const now = Timestamp.now();
    // Ensure fields are defined
    const docRef = await addDoc(collection(db, COLLECTION), {
        ...vocab,
        reviewCount: 0,
        lastReviewedAt: null,
        nextReviewAt: now, // Review immediately
        mastery: "new" as MasteryLevel,
        createdAt: now,
        updatedAt: now,
    });
    return docRef.id;
};

export const getVocabularies = async (userId: string) => {
    const q = query(collection(db, COLLECTION), where("createdBy", "==", userId), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vocabulary));
};

export const updateMastery = async (
    id: string,
    mastery: MasteryLevel,
    nextReviewDate: Date,
    extra: { ease?: number; interval?: number; lapses?: number } = {},
) => {
    const vocabRef = doc(db, COLLECTION, id);
    await updateDoc(vocabRef, {
        ...extra,
        mastery,
        reviewCount: increment(1),
        nextReviewAt: Timestamp.fromDate(nextReviewDate),
        lastReviewedAt: Timestamp.now(),
        updatedAt: Timestamp.now()
    });
};

export const getDueReviews = async (userId: string) => {
    const now = Timestamp.now();
    const q = query(
        collection(db, COLLECTION),
        where("createdBy", "==", userId),
        where("nextReviewAt", "<=", now),
        // Oldest due first, so the 20 picked are the most overdue (same index as the filter).
        orderBy("nextReviewAt", "asc"),
        limit(20)
    );
    try {
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vocabulary));
    } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        // Firestore requires a composite index for this query (createdBy ==, nextReviewAt <=, order/limit).
        if (msg.toLowerCase().includes("index")) {
            console.error("Firestore composite index required for getDueReviews (createdBy, nextReviewAt). Deploy firestore.indexes.json.", e);
            throw new IndexRequiredError("Missing Firestore index for due reviews (createdBy, nextReviewAt). Deploy firestore.indexes.json.");
        }
        console.error("Failed to load due reviews:", e);
        throw e;
    }
};

export const updateVocab = async (id: string, vocab: Partial<Omit<Vocabulary, "id" | "createdAt" | "createdBy">>) => {
    const vocabRef = doc(db, COLLECTION, id);
    await updateDoc(vocabRef, {
        ...vocab,
        updatedAt: Timestamp.now()
    });
};

export const deleteVocab = async (id: string) => {
    const vocabRef = doc(db, COLLECTION, id);
    await deleteDoc(vocabRef);
};

/** Put a word back at the front of the review queue after a miss in a game or drill. */
export const markMissed = async (id: string) => {
    const vocabRef = doc(db, COLLECTION, id);
    await updateDoc(vocabRef, {
        mastery: "learning" as MasteryLevel,
        nextReviewAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    });
};
