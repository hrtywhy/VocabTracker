"use client";

import type { Question } from "@/content/ielts";
import type { UserProfile } from "@/lib/profile-store";

// Local study data: plan, daily activity, practice scores, mistakes, lessons.
// Stored per signed-in user on this device (same approach as the AI key setting).

export type StudyPlan = {
  examDate: string; // YYYY-MM-DD, empty = not set
  targetBand: string; // e.g. "6.5"
  dailyGoal: number; // words per day
  /** When the plan was last saved on any device; the newer copy wins when syncing. */
  updatedAt?: string;
};

export type DayActivity = {
  words: number;
  practice: number;
  lessons: number;
};

export type ActivityLog = Record<string, DayActivity>;

export type SavedScore = {
  at: string; // ISO date
  kind: "reading" | "listening" | "grammar" | "writing" | "speaking" | "mock";
  label: string;
  score: number;
  total: number;
  band?: string;
  /** Writing: task, coherence, vocabulary, grammar. Speaking: fluency, lexical, grammar, pronunciation. */
  criteria?: Record<string, number>;
  /** One-line takeaway from AI feedback, shown on the dashboard. */
  note?: string;
};

export type StudyMistake = {
  key: string;
  setId: string;
  setTitle: string;
  skill: "reading" | "listening" | "grammar";
  question: Question;
  given: string;
  at: string;
};

const DEFAULT_PLAN: StudyPlan = { examDate: "", targetBand: "6.5", dailyGoal: 10 };

const planKey = (uid: string) => `vt_study_plan_${uid}`;
const activityKey = (uid: string) => `vt_activity_${uid}`;
const scoresKey = (uid: string) => `vt_scores_${uid}`;
const lessonsKey = (uid: string) => `vt_lessons_${uid}`;
const mistakesKey = (uid: string) => `vt_mistakes_${uid}`;
const doneKey = (uid: string) => `vt_done_${uid}`;

// Optional handler so the cloud sync can push after every local change.
type ChangeHandler = (uid: string) => void;
let changeHandler: ChangeHandler | null = null;
export function setStudyChangeHandler(handler: ChangeHandler | null) {
  changeHandler = handler;
}
function notify(uid: string) {
  if (changeHandler) changeHandler(uid);
  // Lets other listeners (the Telegram progress sync) react without replacing the cloud sync handler.
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("vt-study-change", { detail: uid }));
}
export const notifyStudyChange = notify;

/** Streak freezes, leaderboard opt-in and grammar strength. Synced with the rest. */
export type Extras = {
  freezeEarned: number;
  frozen: string[];
  grantedOn: string[];
  leaderboard?: { on: boolean; at: string };
  grammar: Record<string, { right: number; total: number }>;
  grammarDays: string[];
};
const extrasKey = (uid: string) => `vt_extras_${uid}`;
const EMPTY_EXTRAS: Extras = { freezeEarned: 0, frozen: [], grantedOn: [], grammar: {}, grammarDays: [] };
export function getExtras(uid: string): Extras {
  return { ...EMPTY_EXTRAS, ...readJson<Partial<Extras>>(extrasKey(uid), {}) };
}
export function saveExtras(uid: string, extras: Extras) {
  writeJson(extrasKey(uid), extras);
  notify(uid);
}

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
  writeJson(planKey(uid), { ...plan, updatedAt: new Date().toISOString() });
  notify(uid);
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
  notify(uid);
  return log;
}

/** Consecutive days with any activity, counting back from today (or yesterday if today is empty). */
export function getStreak(log: ActivityLog, frozen: string[] = []): number {
  const covered = new Set(frozen);
  const has = (d: Date) => {
    const k = todayKey(d);
    if (covered.has(k)) return true;
    const day = log[k];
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
  notify(uid);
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
  else notify(uid);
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


/** Finished Learn-hub items: drills, Editor's Challenges, transcriptions ("drill:<id>", "editor:<id>", "trans:<id>"). */
export function getDone(uid: string): string[] {
  return readJson<string[]>(doneKey(uid), []);
}

export function markDone(uid: string, itemId: string) {
  const done = new Set(getDone(uid));
  if (done.has(itemId)) return;
  done.add(itemId);
  writeJson(doneKey(uid), Array.from(done));
  notify(uid);
}

export function getMistakes(uid: string): StudyMistake[] {
  return readJson<StudyMistake[]>(mistakesKey(uid), []);
}

export function addMistakes(uid: string, items: StudyMistake[]) {
  if (items.length === 0) return;
  const existing = getMistakes(uid);
  const map = new Map(existing.map((item) => [item.key, item]));
  for (const item of items) map.set(item.key, item);
  const list = Array.from(map.values())
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 300);
  writeJson(mistakesKey(uid), list);
  notify(uid);
}

export function removeMistake(uid: string, key: string) {
  const list = getMistakes(uid).filter((item) => item.key !== key);
  writeJson(mistakesKey(uid), list);
  notify(uid);
}

export function clearMistakes(uid: string) {
  writeJson(mistakesKey(uid), []);
  notify(uid);
}

/** True when timestamp a is later than b. A missing b counts as older; a missing a never wins. */
function newer(a?: string, b?: string): boolean {
  if (!a) return false;
  if (!b) return true;
  return a > b;
}

/** Everything that is synced to the user's Firestore document. */
export function exportStudyData(uid: string) {
  let profile: UserProfile | null = null;
  try {
    const raw = localStorage.getItem(`vt_profile_${uid}`);
    if (raw) profile = JSON.parse(raw) as UserProfile;
  } catch { /* ignore */ }
  return {
    plan: getPlan(uid),
    activity: getActivity(uid),
    scores: getScores(uid),
    lessons: getCompletedLessons(uid),
    mistakes: getMistakes(uid),
    done: getDone(uid),
    profile,
    extras: getExtras(uid),
    updatedAt: new Date().toISOString(),
  };
}

export type StudyPayload = ReturnType<typeof exportStudyData>;

/** Merge a remote payload into local storage without losing newer local work. */
export function mergeStudyData(uid: string, remote: Partial<StudyPayload> | null | undefined) {
  if (!remote) return;
  const localPlan = getPlan(uid);
  const hasLocalPlan = typeof window !== "undefined" && !!localStorage.getItem(planKey(uid));
  if (remote.plan && (!hasLocalPlan || newer(remote.plan.updatedAt, localPlan.updatedAt))) {
    writeJson(planKey(uid), { ...DEFAULT_PLAN, ...remote.plan });
  }
  if (remote.activity) {
    const local = getActivity(uid);
    const merged: ActivityLog = { ...remote.activity };
    for (const [day, value] of Object.entries(local)) {
      const other = merged[day];
      merged[day] = other
        ? { words: Math.max(value.words, other.words), practice: Math.max(value.practice, other.practice), lessons: Math.max(value.lessons, other.lessons) }
        : value;
    }
    writeJson(activityKey(uid), merged);
  }
  if (Array.isArray(remote.scores)) {
    const local = getScores(uid);
    const seen = new Set(local.map((s) => `${s.at}|${s.label}`));
    const merged = [...local, ...remote.scores.filter((s) => !seen.has(`${s.at}|${s.label}`))]
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, 50);
    writeJson(scoresKey(uid), merged);
  }
  if (Array.isArray(remote.lessons)) {
    const merged = Array.from(new Set([...getCompletedLessons(uid), ...remote.lessons]));
    writeJson(lessonsKey(uid), merged);
  }
  if (Array.isArray(remote.mistakes)) {
    const map = new Map(getMistakes(uid).map((item) => [item.key, item]));
    for (const item of remote.mistakes) map.set(item.key, item);
    writeJson(
      mistakesKey(uid),
      Array.from(map.values()).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 300)
    );
  }
  const remoteDone = (remote as { done?: unknown }).done;
  if (Array.isArray(remoteDone)) {
    const merged = Array.from(new Set([...getDone(uid), ...remoteDone.filter((x): x is string => typeof x === "string")]));
    writeJson(doneKey(uid), merged.slice(0, 1000));
  }
  const remoteExtras = (remote as { extras?: Partial<Extras> }).extras;
  if (remoteExtras && typeof remoteExtras === "object") {
    const local = getExtras(uid);
    const uni = (a: string[] = [], b: unknown) => Array.from(new Set([...a, ...(Array.isArray(b) ? b.filter((x): x is string => typeof x === "string") : [])]));
    const grammar = { ...local.grammar };
    for (const [k, v] of Object.entries(remoteExtras.grammar ?? {})) {
      if (!grammar[k] || (v && v.total > grammar[k].total)) grammar[k] = v;
    }
    const lb = remoteExtras.leaderboard && (!local.leaderboard || newer(remoteExtras.leaderboard.at, local.leaderboard.at))
      ? remoteExtras.leaderboard : local.leaderboard;
    writeJson(extrasKey(uid), {
      freezeEarned: Math.max(local.freezeEarned, Number(remoteExtras.freezeEarned) || 0),
      frozen: uni(local.frozen, remoteExtras.frozen).slice(-100),
      grantedOn: uni(local.grantedOn, remoteExtras.grantedOn).slice(-100),
      leaderboard: lb,
      grammar,
      grammarDays: uni(local.grammarDays, remoteExtras.grammarDays).slice(-400),
    } satisfies Extras);
  }
  const remoteProfile = (remote as { profile?: Partial<UserProfile> | null }).profile;
  if (remoteProfile && typeof remoteProfile === "object") {
    try {
      const localRaw = localStorage.getItem(`vt_profile_${uid}`);
      const local = localRaw ? (JSON.parse(localRaw) as Partial<UserProfile>) : null;
      // Take the cloud copy when there is no local one, or when it was saved more recently.
      if (!local || newer(remoteProfile.updatedAt, local.updatedAt)) {
        localStorage.setItem(`vt_profile_${uid}`, JSON.stringify(remoteProfile));
        window.dispatchEvent(new CustomEvent("vt:profile", { detail: uid }));
      }
    } catch { /* ignore */ }
  }
}
