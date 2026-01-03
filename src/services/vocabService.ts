import { db } from "@/lib/firebase";
import { Vocabulary, MasteryLevel } from "@/types";
import {
    collection, addDoc, updateDoc, deleteDoc, doc,
    query, where, getDocs, Timestamp, orderBy, limit
} from "firebase/firestore";

const COLLECTION = "vocabularies";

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

export const updateMastery = async (id: string, mastery: MasteryLevel, reviewIncrement: number, nextReviewDate: Date) => {
    const vocabRef = doc(db, COLLECTION, id);
    // atomic increment for reviewCount could be good, but simple read-write is fine for MVP single user
    await updateDoc(vocabRef, {
        mastery,
        reviewCount: reviewIncrement, // Actually we should probably just increment in the component logic or pass the new count. Let's pass the new count or use increment()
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
        limit(20)
    );
    try {
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vocabulary));
    } catch (e) {
        console.error("Firestore Index Error (likely):", e);
        return [];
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
