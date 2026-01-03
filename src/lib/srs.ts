import { addDays } from "date-fns";
import { Vocabulary, MasteryLevel } from "@/types";

export const determineNextReview = (rating: "fail" | "hard" | "easy", currentStats: Vocabulary) => {
    let nextDate = new Date();
    let mastery: MasteryLevel = currentStats.mastery;

    if (rating === "fail") {
        nextDate = addDays(new Date(), 1);
        mastery = "learning";
    } else if (rating === "hard") {
        nextDate = addDays(new Date(), 3);
        mastery = "learning";
    } else { // easy
        // Simple multiplier or fixed? Prompt says 7-14.
        // If already reviewCount high, increase interval.
        const interval = currentStats.reviewCount > 2 ? 14 : 7;
        nextDate = addDays(new Date(), interval);

        // Define mastered as > 5 reviews for now? Or just "Confient" moves to mastered?
        // Prompt doesn't specify mastery logic strictly, just mastery levels.
        if (currentStats.reviewCount > 4) mastery = "mastered";
        else mastery = "learning";
    }

    return {
        nextDate,
        mastery
    };
};
