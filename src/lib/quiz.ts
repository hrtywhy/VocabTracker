import type { Question } from "@/content/ielts";

export function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[.,!?;:'"]/g, "")
    .replace(/\s+/g, " ");
}

export function isCorrect(question: Question, given: string): boolean {
  if (!given) return false;
  const accepted = question.answer.split("|").map(normalizeAnswer);
  return accepted.includes(normalizeAnswer(given));
}

export function scoreQuestions(questions: Question[], answers: Record<string, string>) {
  const results = questions.map((q) => ({
    id: q.id,
    given: answers[q.id] ?? "",
    correct: isCorrect(q, answers[q.id] ?? ""),
  }));
  const score = results.filter((r) => r.correct).length;
  return { score, total: questions.length, results };
}
