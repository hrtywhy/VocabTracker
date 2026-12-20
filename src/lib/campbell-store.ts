"use client";

import { CAMPBELL_CURRICULUM, CAMPBELL_CURRENT_LECTURE_ID, getAcademicCurriculum, type CampbellLecture, type CampbellSkill } from "@/content/campbell-curriculum";
import { todayKey } from "@/lib/study-store";

export type CampbellSettings = {
  targetBand: string;
  examType: "Academic";
  prioritySkills: CampbellSkill[];
  minutesPerDay: number;
  daysPerWeek: number; // 6
  restDay: 0; // Sunday
  examDate: string; // YYYY-MM-DD or ""
  includeComputerBased: boolean;
  startDate: string; // YYYY-MM-DD
  currentLectureId: string; // anchor; lectures before can be marked done by user confirmation
};

export type DayTask = {
  id: string; // plan-YYYY-MM-DD-<lectureId>-<kind>
  date: string; // YYYY-MM-DD
  lectureId: string;
  kind: "watch" | "practice" | "review" | "vocab";
  title: string;
  sectionTitle: string;
  lectureNumber: number;
  skill: CampbellSkill;
  minutes: number;
  completed: boolean;
  completedAt?: string;
};

export type PlanState = {
  settings: CampbellSettings;
  // user-confirmed completed lecture ids (curriculum progress)
  completedLectures: Record<string, string>; // lectureId -> ISO date
  // generated tasks keyed by task id
  tasks: Record<string, DayTask>;
  // day order index
  taskOrder: string[];
  // manual reschedules: taskId -> new date
  rescheduled: Record<string, string>;
  // score entries
  scores: { at: string; skill: CampbellSkill | "Overall"; label: string; score: number }[];
};

export const CAMPBELL_DEFAULTS: CampbellSettings = {
  targetBand: "6.5",
  examType: "Academic",
  prioritySkills: ["Listening", "Reading", "Writing", "Speaking"],
  minutesPerDay: 60,
  daysPerWeek: 6,
  restDay: 0,
  examDate: "",
  includeComputerBased: false,
  startDate: todayKey(),
  currentLectureId: CAMPBELL_CURRENT_LECTURE_ID,
};

const key = (uid: string) => `vt_campbell_${uid}`;

type ChangeHandler = (uid: string) => void;
let changeHandler: ChangeHandler | null = null;
export function setCampbellChangeHandler(handler: ChangeHandler | null) { changeHandler = handler; }
function notify(uid: string) { if (changeHandler) changeHandler(uid); }

function read(uid: string): PlanState {
  const base: PlanState = { settings: { ...CAMPBELL_DEFAULTS }, completedLectures: {}, tasks: {}, taskOrder: [], rescheduled: {}, scores: [] };
  if (typeof window === "undefined") return base;
  try {
    const raw = localStorage.getItem(key(uid));
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<PlanState>;
    return {
      ...base,
      ...parsed,
      settings: { ...CAMPBELL_DEFAULTS, ...(parsed.settings || {}) },
      completedLectures: parsed.completedLectures || {},
      tasks: parsed.tasks || {},
      taskOrder: parsed.taskOrder || [],
      rescheduled: parsed.rescheduled || {},
      scores: parsed.scores || [],
    };
  } catch { return base; }
}

function write(uid: string, state: PlanState) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(key(uid), JSON.stringify(state)); } catch { /* ignore */ }
  notify(uid);
}

export function getCampbellState(uid: string) { return read(uid); }

export function saveCampbellSettings(uid: string, patch: Partial<CampbellSettings>) {
  const s = read(uid);
  s.settings = { ...s.settings, ...patch };
  // normalize
  s.settings.minutesPerDay = Math.max(30, Math.min(180, Number(s.settings.minutesPerDay) || 60));
  s.settings.daysPerWeek = Math.max(1, Math.min(7, Number(s.settings.daysPerWeek) || 6));
  if (!s.settings.startDate) s.settings.startDate = todayKey();
  write(uid, s);
  return s;
}

export function getCurriculum(uid: string) {
  const s = read(uid);
  return getAcademicCurriculum(s.settings.includeComputerBased);
}

export function markLectureComplete(uid: string, lectureId: string, done: boolean) {
  const s = read(uid);
  if (done) s.completedLectures[lectureId] = new Date().toISOString();
  else delete s.completedLectures[lectureId];
  // also mark/unmark related watch task(s) as visual convenience (not the other way)
  for (const t of Object.values(s.tasks)) {
    if (t.lectureId === lectureId && t.kind === "watch") {
      t.completed = done;
      t.completedAt = done ? new Date().toISOString() : undefined;
    }
  }
  write(uid, s);
  return s;
}

export function toggleTask(uid: string, taskId: string) {
  const s = read(uid);
  const t = s.tasks[taskId];
  if (!t) return s;
  t.completed = !t.completed;
  t.completedAt = t.completed ? new Date().toISOString() : undefined;
  // if the watch task completed, also mark lecture complete
  if (t.kind === "watch") {
    const watchTasks = Object.values(s.tasks).filter((x) => x.lectureId === t.lectureId && x.kind === "watch");
    const allDone = watchTasks.length > 0 && watchTasks.every((x) => x.completed);
    if (allDone) s.completedLectures[t.lectureId] = new Date().toISOString();
    else if (!t.completed) delete s.completedLectures[t.lectureId];
  }
  write(uid, s);
  return s;
}

export function rescheduleTask(uid: string, taskId: string, newDate: string) {
  const s = read(uid);
  const t = s.tasks[taskId];
  if (!t || !/^\d{4}-\d{2}-\d{2}$/.test(newDate)) return s;
  // move task to new date by creating a dated copy id stable by task id (keep id)
  t.date = newDate;
  s.rescheduled[taskId] = newDate;
  write(uid, s);
  return s;
}

export function addScore(uid: string, entry: { skill: CampbellSkill | "Overall"; label: string; score: number }) {
  const s = read(uid);
  s.scores.unshift({ at: new Date().toISOString(), ...entry });
  s.scores = s.scores.slice(0, 100);
  write(uid, s);
  return s;
}

function addDays(dateStr: string, n: number) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + n);
  return todayKey(d);
}

function dayOfWeek(dateStr: string) { return new Date(dateStr + "T00:00:00").getDay(); }

function isStudyDay(dateStr: string, settings: CampbellSettings) {
  // rest on Sunday (0). daysPerWeek=6 means Mon-Sat.
  if (settings.daysPerWeek >= 7) return true;
  if (dayOfWeek(dateStr) === settings.restDay) return false;
  // if fewer than 6, also rest Saturday then Friday etc (simple)
  if (settings.daysPerWeek === 6) return dayOfWeek(dateStr) !== 0;
  const allowed = new Set<number>();
  // Mon=1..Sat=6, pick first N
  const order = [1,2,3,4,5,6,0];
  for (const d of order) { if (allowed.size >= settings.daysPerWeek) break; if (d !== settings.restDay) allowed.add(d); }
  return allowed.has(dayOfWeek(dateStr));
}

function nextStudyDay(dateStr: string, settings: CampbellSettings) {
  let d = dateStr;
  for (let i = 0; i < 14; i++) { if (isStudyDay(d, settings)) return d; d = addDays(d, 1); }
  return d;
}

export type PlannedDay = { date: string; isRest: boolean; tasks: DayTask[]; totalMinutes: number; primarySkill?: CampbellSkill };

function skillForIndex(i: number): CampbellSkill {
  const cycle: CampbellSkill[] = ["Listening", "Reading", "Writing", "Speaking", "Listening", "Reading"]; // Sat review/mix handled separately
  return cycle[i % cycle.length];
}

// Build the plan from curriculum + settings. Keeps completed/rescheduled task state.
export function buildPlan(uid: string): { state: PlanState; days: PlannedDay[]; byDate: Record<string, PlannedDay> } {
  const s = read(uid);
  const curriculum = getAcademicCurriculum(s.settings.includeComputerBased);
  const byId = new Map(curriculum.map((l) => [l.id, l]));
  const anchorIndex = Math.max(0, curriculum.findIndex((l) => l.id === s.settings.currentLectureId));
  // lectures to schedule: from anchor onward, excluding ones already completed in curriculum progress
  const remaining = curriculum.filter((l, idx) => idx >= anchorIndex && !s.completedLectures[l.id]);

  // preserve existing task completion/reschedule by id
  const prev = s.tasks;

  // Generate tasks: for each lecture create watch/practice + review + vocab as needed, packed into 60-min days.
  type TaskSpec = Omit<DayTask, "date" | "completed" | "completedAt">;
  const specs: TaskSpec[] = [];
  for (const lec of remaining) {
    const baseId = `t-${lec.id}`;
    specs.push({ id: `${baseId}-watch`, lectureId: lec.id, kind: "watch", title: `${lec.kind === "practice" ? "Do practice" : lec.kind === "assignment" ? "Complete assignment" : lec.kind === "review" ? "Review" : "Watch lecture"}: ${lec.title}`, sectionTitle: lec.sectionTitle, lectureNumber: lec.lecture, skill: lec.skill, minutes: lec.minutes });
    // add review/error analysis for practice/assignment/long video
    if (lec.kind === "practice" || lec.kind === "assignment") {
      specs.push({ id: `${baseId}-review`, lectureId: lec.id, kind: "review", title: `Review mistakes & answers: ${lec.title}`, sectionTitle: lec.sectionTitle, lectureNumber: lec.lecture, skill: lec.skill, minutes: Math.max(10, Math.round(lec.minutes * 0.35)) });
    } else if (lec.minutes >= 15) {
      specs.push({ id: `${baseId}-review`, lectureId: lec.id, kind: "review", title: `Quick review & notes: ${lec.title}`, sectionTitle: lec.sectionTitle, lectureNumber: lec.lecture, skill: lec.skill, minutes: 10 });
    }
    // vocab note for every lecture day chunk
    specs.push({ id: `${baseId}-vocab`, lectureId: lec.id, kind: "vocab", title: `Record unfamiliar vocabulary (${lec.skill.toLowerCase()})`, sectionTitle: lec.sectionTitle, lectureNumber: lec.lecture, skill: lec.skill, minutes: 5 });
  }

  // distribute specs into study days respecting 60-min and skill-of-day rule
  const tasks: Record<string, DayTask> = {};
  const taskOrder: string[] = [];
  let date = nextStudyDay(s.settings.startDate || todayKey(), s.settings);
  let dayMinutes = 0;
  let daySkill: CampbellSkill | null = null;
  let studyDayIndex = 0;

  const flushDay = () => {
    date = addDays(date, 1);
    date = nextStudyDay(date, s.settings);
    dayMinutes = 0;
    daySkill = null;
    studyDayIndex++;
  };

  for (const spec of specs) {
    // determine target day: if rescheduled, honor it (and keep it)
    const prevTask = prev[spec.id];
    const manualDate = s.rescheduled[spec.id];
    if (manualDate) {
      // place on manual date
      const t: DayTask = { ...spec, date: manualDate, completed: !!prevTask?.completed, completedAt: prevTask?.completedAt };
      tasks[t.id] = t; taskOrder.push(t.id);
      continue;
    }
    // skill-of-day: don't mix unrelated skills. Saturday (6) can be review/mock (but still one main skill)
    const isSaturday = dayOfWeek(date) === 6;
    if (!daySkill) {
      // choose skill: prefer lecture skill, but follow cycle for balance
      daySkill = isSaturday ? spec.skill : spec.skill;
    }
    // if skill differs and day already has tasks, move to next day
    if (daySkill && spec.skill !== daySkill && dayMinutes > 0) {
      flushDay();
      daySkill = spec.skill;
    }
    // if adding would exceed budget (allow small overflow up to 75), move to next day unless day empty
    const budget = s.settings.minutesPerDay;
    if (dayMinutes > 0 && dayMinutes + spec.minutes > Math.max(budget, 75)) {
      flushDay();
      daySkill = spec.skill;
    }
    const t: DayTask = { ...spec, date, completed: !!prevTask?.completed, completedAt: prevTask?.completedAt };
    // don't auto-complete missed tasks
    tasks[t.id] = t; taskOrder.push(t.id);
    dayMinutes += spec.minutes;
    if (dayMinutes >= budget) { flushDay(); }
  }

  // also include any manually rescheduled tasks that were not in specs (e.g. past anchor) - keep them
  for (const [id, tPrev] of Object.entries(prev)) {
    if (!tasks[id] && s.rescheduled[id]) { tasks[id] = { ...tPrev, date: s.rescheduled[id] }; taskOrder.push(id); }
  }

  // mark completed lectures' watch tasks as completed if present
  for (const t of Object.values(tasks)) {
    if (s.completedLectures[t.lectureId] && t.kind === "watch") { t.completed = true; t.completedAt = t.completedAt || s.completedLectures[t.lectureId]; }
  }

  s.tasks = tasks;
  s.taskOrder = taskOrder;
  // persist generated plan (but don't notify to avoid loops; caller may save)
  if (typeof window !== "undefined") { try { localStorage.setItem(key(uid), JSON.stringify(s)); } catch {} }

  // build day map over a range
  const byDate: Record<string, PlannedDay> = {};
  const dates = Object.values(tasks).map((t) => t.date);
  const minDate = [s.settings.startDate || todayKey(), ...dates].sort()[0];
  const maxDate = [todayKey(), ...dates].sort().slice(-1)[0] || todayKey();
  // show from start to max + 14 days
  let cur = minDate;
  const end = addDays(maxDate, 14);
  let guard = 0;
  while (cur <= end && guard < 400) {
    const rest = !isStudyDay(cur, s.settings);
    const dayTasks = Object.values(tasks).filter((t) => t.date === cur).sort((a,b)=>a.lectureNumber-b.lectureNumber || a.kind.localeCompare(b.kind));
    const primarySkill = dayTasks.find((t)=>t.kind!=="vocab")?.skill || dayTasks[0]?.skill;
    byDate[cur] = { date: cur, isRest: rest, tasks: dayTasks, totalMinutes: dayTasks.reduce((n,t)=>n+t.minutes,0), primarySkill };
    cur = addDays(cur, 1); guard++;
  }
  const days = Object.values(byDate).sort((a,b)=>a.date.localeCompare(b.date));
  return { state: s, days, byDate };
}

export function getStudyStreak(tasks: DayTask[]) {
  // count consecutive study days (with any completed task) ending today/yesterday
  const doneDates = new Set(tasks.filter((t)=>t.completed).map((t)=>t.date));
  let d = todayKey();
  if (!doneDates.has(d)) { const y = addDays(d, -1); if (doneDates.has(y)) d = y; else return 0; }
  let streak = 0;
  for (let i=0;i<366;i++) { if (doneDates.has(d)) { streak++; d = addDays(d,-1); } else break; }
  return streak;
}

export function skillColor(skill?: CampbellSkill) {
  switch (skill) {
    case "Listening": return { bg: "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300", dot: "bg-violet-500", border: "border-violet-200 dark:border-violet-900/50" };
    case "Reading": return { bg: "bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300", dot: "bg-sky-500", border: "border-sky-200 dark:border-sky-900/50" };
    case "Writing": return { bg: "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300", dot: "bg-rose-500", border: "border-rose-200 dark:border-rose-900/50" };
    case "Speaking": return { bg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300", dot: "bg-emerald-500", border: "border-emerald-200 dark:border-emerald-900/50" };
    default: return { bg: "bg-muted text-muted-foreground", dot: "bg-slate-400", border: "border-border" };
  }
}

export function formatDateLabel(dateStr: string, lang: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
export function shortDate(dateStr: string, lang: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short" });
}
export function monthLabel(dateStr: string, lang: string) {
  const d = new Date(dateStr.slice(0,7) + "-01T00:00:00");
  return d.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { month: "long", year: "numeric" });
}
export function addDaysPublic(dateStr: string, n: number) { return addDays(dateStr, n); }
