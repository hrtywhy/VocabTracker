"use client";

// Local study data: plan, daily activity, practice scores.
// Stored per signed-in user on this device (same approach as the AI key setting).

export type StudyPlan = {
  examDate: string; // YYYY-MM-DD, empty = not set
  targetBand: string; // e.g. "6.5"
  dailyGoal: number; // words per day
};

export type DayActivity = {
  words: number;
  practice: number;
  lessons: number;
};

export type ActivityLog = Record<string, DayActivity>;

export type SavedScore = {
  at: string; // ISO date
  kind: "reading" | "listening" | "grammar" | "writing" | "mock";
  label: string;
  score: number;
  total: number;
  band?: string;
};

const DEFAULT_PLAN: StudyPlan = { examDate: "", targetBand: "6.5", dailyGoal: 10 };

const planKey = (uid: string) => `vt_study_plan_${uid}`;
const activityKey = (uid: string) => `vt_activity_${uid}`;
const scoresKey = (uid: string) => `vt_scores_${uid}`;
const lessonsKey = (uid: string) => `vt_lessons_${uid}`;

export function todayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or blocked: ignore, study data is not critical
  }
}

export function getPlan(uid: string): StudyPlan {
  return { ...DEFAULT_PLAN, ...readJson<Partial<StudyPlan>>(planKey(uid), {}) };
}

export function savePlan(uid: string, plan: StudyPlan) {
  writeJson(planKey(uid), plan);
}

export function getActivity(uid: string): ActivityLog {
  return readJson<ActivityLog>(activityKey(uid), {});
}

export function logActivity(uid: string, delta: Partial<DayActivity>) {
  const log = getActivity(uid);
  const key = todayKey();
  const day = log[key] ?? { words: 0, practice: 0, lessons: 0 };
  const next: DayActivity = {
    words: day.words + (delta.words ?? 0),
    practice: day.practice + (delta.practice ?? 0),
    lessons: day.lessons + (delta.lessons ?? 0),
  };
  log[key] = next;
  writeJson(activityKey(uid), log);
  return log;
}

/** Consecutive days with any activity, counting back from today (or yesterday if today is empty). */
export function getStreak(log: ActivityLog): number {
  const has = (d: Date) => {
    const day = log[todayKey(d)];
    return !!day && day.words + day.practice + day.lessons > 0;
  };
  const cursor = new Date();
  if (!has(cursor)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!has(cursor)) return 0;
  }
  let streak = 0;
  while (has(cursor)) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getWordsToday(log: ActivityLog): number {
  return log[todayKey()]?.words ?? 0;
}

export function getDaysToExam(plan: StudyPlan): number | null {
  if (!plan.examDate) return null;
  const target = new Date(`${plan.examDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((target.getTime() - start.getTime()) / 86400000);
  return diff;
}

export function getScores(uid: string): SavedScore[] {
  return readJson<SavedScore[]>(scoresKey(uid), []);
}

export function saveScore(uid: string, score: SavedScore) {
  const all = getScores(uid);
  all.unshift(score);
  writeJson(scoresKey(uid), all.slice(0, 50));
}

export function getCompletedLessons(uid: string): string[] {
  return readJson<string[]>(lessonsKey(uid), []);
}

export function toggleLesson(uid: string, lessonId: string): string[] {
  const done = new Set(getCompletedLessons(uid));
  const wasDone = done.has(lessonId);
  if (wasDone) done.delete(lessonId);
  else done.add(lessonId);
  const list = Array.from(done);
  writeJson(lessonsKey(uid), list);
  if (!wasDone) logActivity(uid, { lessons: 1 });
  return list;
}

/** IELTS band estimate from a raw section score, scaled to 40 questions. */
export function estimateBand(score: number, total: number): string {
  if (total <= 0) return "-";
  const scaled = (score / total) * 40;
  const table: Array<[number, number]> = [
    [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5],
    [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [6, 3.5], [4, 3], [0, 2.5],
  ];
  for (const [min, band] of table) {
    if (scaled >= min) return band.toFixed(1);
  }
  return "2.5";
}
