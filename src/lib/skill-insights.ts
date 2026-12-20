// Turns the locally stored study data (plan, scores, activity) into what the
// dashboard shows: a band per skill, the weakest criteria, a weekly plan and
// one recommended step for today. Pure functions, no storage access.

import type { ActivityLog, SavedScore } from "@/lib/study-store";

export type SkillId = "listening" | "reading" | "writing" | "speaking";
export type Lang = "en" | "id";

export const SKILLS: SkillId[] = ["listening", "reading", "writing", "speaking"];

export const SKILL_LABEL: Record<SkillId, string> = {
  listening: "Listening",
  reading: "Reading",
  writing: "Writing",
  speaking: "Speaking",
};

/** Where each skill is practised in the app. */
export const SKILL_HREF: Record<SkillId, string> = {
  listening: "/dashboard/practice/listening",
  reading: "/dashboard/practice/reading",
  writing: "/dashboard/practice/writing",
  speaking: "/dashboard/practice/speaking",
};

export type SkillBand = {
  skill: SkillId;
  band: number | null; // average of the last 3 results, rounded to .5
  previous: number | null; // average of the 3 before that
  count: number;
};

const roundHalf = (n: number) => Math.round(n * 2) / 2;
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

function bandsOf(scores: SavedScore[], skill: SkillId): number[] {
  return scores
    .filter((s) => s.kind === skill && s.band && !Number.isNaN(Number(s.band)) && Number(s.band) > 0)
    .map((s) => Number(s.band));
}

export function skillBands(scores: SavedScore[]): SkillBand[] {
  return SKILLS.map((skill) => {
    const all = bandsOf(scores, skill); // newest first
    const last = avg(all.slice(0, 3));
    const prev = avg(all.slice(3, 6));
    return {
      skill,
      band: last === null ? null : roundHalf(last),
      previous: prev === null ? null : roundHalf(prev),
      count: all.length,
    };
  });
}

/** Overall: average of the skills that have a band, rounded like IELTS (to .5). */
export function overallBand(bands: SkillBand[]): number | null {
  const have = bands.filter((b) => b.band !== null).map((b) => b.band as number);
  const a = avg(have);
  return a === null ? null : roundHalf(a);
}

/** The lowest-scoring skill. Null when nothing has been scored yet. */
export function weakestSkill(bands: SkillBand[]): SkillId | null {
  const scored = bands.filter((b) => b.band !== null);
  if (!scored.length) return null;
  return scored.reduce((min, b) => ((b.band as number) < (min.band as number) ? b : min), scored[0]).skill;
}

export const CRITERIA_LABEL: Record<"writing" | "speaking", Record<string, string>> = {
  writing: {
    task: "Task response",
    coherence: "Coherence and cohesion",
    vocabulary: "Lexical resource",
    grammar: "Grammatical range and accuracy",
  },
  speaking: {
    fluency: "Fluency and coherence",
    lexical: "Lexical resource",
    grammar: "Grammatical range and accuracy",
    pronunciation: "Pronunciation",
  },
};

export type CriterionRow = { key: string; label: string; band: number };

/** Average criteria over the last 3 checks that have them. */
export function criteriaBreakdown(scores: SavedScore[], skill: "writing" | "speaking") {
  const withCriteria = scores.filter((s) => s.kind === skill && s.criteria).slice(0, 3);
  if (!withCriteria.length) return null;
  const labels = CRITERIA_LABEL[skill];
  const rows: CriterionRow[] = Object.keys(labels).map((key) => {
    const vals = withCriteria.map((s) => Number(s.criteria?.[key])).filter((n) => !Number.isNaN(n) && n > 0);
    return { key, label: labels[key], band: roundHalf(avg(vals) ?? 0) };
  });
  const weakest = rows.reduce((min, r) => (r.band < min.band ? r : min), rows[0]);
  return { rows, weakestKey: weakest.key, count: withCriteria.length };
}

/** Monday 00:00 of the current week (local time). */
export function weekStart(now = new Date()): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

export type WeekItem = { id: string; label: string; href: string; done: boolean };

/** Five things per week: one review session and one practice per skill. */
export function weekPlan(scores: SavedScore[], activity: ActivityLog, lang: Lang): WeekItem[] {
  const start = weekStart().getTime();
  const thisWeek = scores.filter((s) => new Date(s.at).getTime() >= start);
  const did = (kind: SkillId) => thisWeek.some((s) => s.kind === kind);
  const reviewed = Object.entries(activity).some(([day, a]) => new Date(`${day}T00:00:00`).getTime() >= start && a.words > 0);
  const p = lang === "id" ? "Latihan" : "practice";
  const label = (skill: SkillId) => (lang === "id" ? `${p} ${SKILL_LABEL[skill]}` : `${SKILL_LABEL[skill]} ${p}`);
  return [
    { id: "review", label: lang === "id" ? "Ulangi kata di bank kata" : "Review your words", href: "/dashboard/review", done: reviewed },
    ...SKILLS.map((skill) => ({ id: skill, label: label(skill), href: SKILL_HREF[skill], done: did(skill) })),
  ];
}

export type TodayStep = {
  title: string;
  body: string;
  minutes: number;
  href: string;
  cta: string;
  secondary?: { href: string; label: string };
  skill?: SkillId;
};

/** One clear thing to do today, chosen from what the data says. */
export function todayStep(opts: {
  bands: SkillBand[];
  target: number;
  dueWords: number;
  week: WeekItem[];
  lang: Lang;
}): TodayStep {
  const { bands, target, dueWords, week, lang } = opts;
  const id = lang === "id";
  const scored = bands.filter((b) => b.band !== null);

  // 1. No results yet: find the level first.
  if (!scored.length) {
    return {
      title: id ? "Cari tahu levelmu dengan satu set Reading" : "Find your level with one Reading set",
      body: id
        ? "Belum ada skor. Satu set Reading singkat memberi perkiraan band pertama, lalu dashboard ini menyesuaikan latihan berikutnya."
        : "There are no scores yet. One short Reading set gives you a first band estimate, and this page then plans your next steps around it.",
      minutes: 10,
      href: SKILL_HREF.reading,
      cta: id ? "Mulai Reading" : "Start Reading",
      secondary: { href: "/dashboard/mock-test", label: id ? "Atau mini mock test (70 menit)" : "Or a 70-minute mini mock test" },
    };
  }

  // 2. Many words waiting: reviews first, they are quick and fade fastest.
  if (dueWords >= 15) {
    return {
      title: id ? `Ulangi ${dueWords} kata yang mulai terlupa` : `Review the ${dueWords} words that are fading`,
      body: id
        ? "Kata-kata ini sudah waktunya diulang. Selesaikan dulu supaya tidak hilang, lalu lanjut latihan skill."
        : "These words are due today. Clear them first so they don't slip away, then move on to skill practice.",
      minutes: Math.min(20, Math.max(5, Math.round(dueWords / 3))),
      href: "/dashboard/review",
      cta: id ? "Mulai ulangan" : "Start review",
    };
  }

  // 3. Weakest skill not yet practised this week.
  const ordered = [...bands].sort((a, b) => (a.band ?? 0) - (b.band ?? 0));
  const notThisWeek = ordered.find((b) => !week.find((w) => w.id === b.skill)?.done);
  const pick = notThisWeek ?? ordered[0];
  const skill = pick.skill;
  const gap = pick.band === null ? null : Math.max(0, target - pick.band);
  const minutes = { listening: 10, reading: 20, writing: 40, speaking: 15 }[skill];
  const why =
    pick.band === null
      ? id ? `Kamu belum punya skor ${SKILL_LABEL[skill]}.` : `You have no ${SKILL_LABEL[skill]} score yet.`
      : gap && gap > 0
        ? id
          ? `${SKILL_LABEL[skill]} sekarang sekitar ${pick.band.toFixed(1)}, ${gap.toFixed(1)} di bawah target.`
          : `${SKILL_LABEL[skill]} is about ${pick.band.toFixed(1)}, ${gap.toFixed(1)} below your target.`
        : id
          ? `${SKILL_LABEL[skill]} belum dilatih minggu ini.`
          : `You haven't practised ${SKILL_LABEL[skill]} this week.`;
  const what: Record<SkillId, [string, string, string, string]> = {
    writing: ["Write a Task 2 essay", "Tulis esai Task 2", "Write with a 40-minute timer, then get a band estimate and sentence corrections.", "Tulis dengan timer 40 menit, lalu dapatkan perkiraan band dan koreksi kalimat."],
    speaking: ["Answer a Part 2 cue card", "Jawab kartu Part 2", "Prepare for a minute, speak for two, then get a transcript and a band estimate.", "Siapkan satu menit, bicara dua menit, lalu dapatkan transkrip dan perkiraan band."],
    reading: ["Do a Reading set", "Kerjakan satu set Reading", "One passage with True / False / Not Given and completion questions, every answer explained.", "Satu bacaan dengan soal True / False / Not Given dan melengkapi, setiap jawaban dijelaskan."],
    listening: ["Do a Listening set", "Kerjakan satu set Listening", "Listen once, complete the notes, then see exactly where you missed the detail.", "Dengarkan sekali, lengkapi catatan, lalu lihat bagian yang terlewat."],
  };
  const [tEn, tId, bEn, bId] = what[skill];
  return {
    title: id ? tId : tEn,
    body: `${why} ${id ? bId : bEn}`,
    minutes,
    href: SKILL_HREF[skill],
    cta: id ? "Mulai sekarang" : "Start now",
    secondary: { href: "/dashboard/learn/drills", label: id ? "Atau latihan per tipe soal" : "Or drill one question type" },
    skill,
  };
}

/** Human date, e.g. "Sat 20 Mar 2027". */
export function formatDate(iso: string, lang: Lang): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function relativeDay(iso: string, lang: Lang): string {
  const d = new Date(iso);
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const diff = Math.floor((start - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 86400000);
  if (diff <= 0) {
    const hours = Math.max(1, Math.round((Date.now() - d.getTime()) / 3600000));
    return lang === "id" ? `${hours} jam lalu` : `${hours} h ago`;
  }
  if (diff === 1) return lang === "id" ? "Kemarin" : "Yesterday";
  return d.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short" });
}
