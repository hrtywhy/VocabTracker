import { addDays } from "date-fns";
import type { Vocabulary, MasteryLevel } from "@/types";

export type Rating = "fail" | "hard" | "good" | "easy";

export const STAGES: MasteryLevel[] = ["new", "learning", "strong", "mastered"];

/** Stage from the current interval: under a week is Learning, 1-3 weeks Strong, 3+ weeks Mastered. */
export function stageFor(interval: number, reviewed: boolean): MasteryLevel {
    if (!reviewed) return "new";
    if (interval >= 21) return "mastered";
    if (interval >= 7) return "strong";
    return "learning";
}

export function stageLabel(stage: MasteryLevel, lang: "en" | "id" = "en"): string {
    const en = { new: "New", learning: "Learning", strong: "Strong", mastered: "Mastered" };
    const id = { new: "Baru", learning: "Dipelajari", strong: "Kuat", mastered: "Dikuasai" };
    return (lang === "id" ? id : en)[stage] ?? stage;
}

/** Older words have no interval stored; estimate it from the stage they were given. */
function currentInterval(v: Pick<Vocabulary, "interval" | "mastery" | "reviewCount">): number {
    if (typeof v.interval === "number") return v.interval;
    if (v.mastery === "mastered") return 21;
    if (v.mastery === "strong") return 7;
    return v.reviewCount > 0 ? 1 : 0;
}

/**
 * SM-2 style scheduling. Each answer changes the ease factor and grows the
 * interval, so words you know drift further apart and words you miss come back tomorrow.
 */
export const determineNextReview = (
    rating: Rating,
    v: Pick<Vocabulary, "interval" | "mastery" | "reviewCount" | "ease" | "lapses">,
    now: Date = new Date(),
) => {
    let ease = v.ease ?? 2.5;
    let lapses = v.lapses ?? 0;
    const prev = currentInterval(v);
    let interval: number;

    if (rating === "fail") {
        ease = Math.max(1.3, ease - 0.2);
        if (prev >= 7) lapses += 1;
        interval = 1;
    } else if (rating === "hard") {
        ease = Math.max(1.3, ease - 0.15);
        interval = prev === 0 ? 1 : Math.max(1, Math.round(prev * 1.2));
    } else if (rating === "good") {
        interval = prev === 0 ? 1 : prev < 3 ? 3 : Math.round(prev * ease);
    } else {
        ease = Math.min(3.0, ease + 0.15);
        interval = prev === 0 ? 3 : prev < 3 ? 6 : Math.round(prev * ease * 1.3);
    }
    interval = Math.min(interval, 180);
    ease = Math.round(ease * 100) / 100;

    return {
        nextDate: addDays(now, interval),
        mastery: stageFor(interval, true),
        ease,
        interval,
        lapses,
    };
};

function dueMs(v: Pick<Vocabulary, "nextReviewAt">): number {
    const value = v.nextReviewAt as unknown as { toDate?: () => Date } | null;
    return value && typeof value.toDate === "function" ? value.toDate().getTime() : 0;
}

/**
 * Which due word to show first. Words that are long overdue, that you often
 * forget (lapses) or that feel hard (low ease) come first, so a short session
 * spends its time where it helps most.
 */
export function reviewPriority(v: Pick<Vocabulary, "nextReviewAt" | "lapses" | "ease">, now: number = Date.now()): number {
    const overdueDays = Math.max(0, (now - dueMs(v)) / 86_400_000);
    return Math.min(overdueDays, 30) + (v.lapses ?? 0) * 2 + (2.5 - (v.ease ?? 2.5)) * 4;
}

/** Sort due words hardest/most overdue first (does not change the input). */
export function sortByPriority<T extends Pick<Vocabulary, "nextReviewAt" | "lapses" | "ease">>(words: T[], now: number = Date.now()): T[] {
    return [...words].sort((a, b) => reviewPriority(b, now) - reviewPriority(a, now));
}
