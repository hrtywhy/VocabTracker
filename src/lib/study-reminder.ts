export type StudyReminder = {
  email: string;
  time: string; // HH:mm
  days: number[]; // 0=Sun ... 6=Sat
  enabled: boolean;
};

export const DEFAULT_REMINDER: StudyReminder = {
  email: "",
  time: "14:00",
  days: [1, 2, 3, 4, 5, 6, 0],
  enabled: true,
};

const key = (uid: string) => `vt_reminder_${uid}`;

type ChangeHandler = (uid: string) => void;
let changeHandler: ChangeHandler | null = null;
export function setReminderChangeHandler(handler: ChangeHandler | null) {
  changeHandler = handler;
}
function notify(uid: string) {
  if (changeHandler) changeHandler(uid);
}

export function getReminder(uid: string): StudyReminder {
  if (typeof window === "undefined") return DEFAULT_REMINDER;
  try {
    const raw = localStorage.getItem(key(uid));
    if (!raw) return DEFAULT_REMINDER;
    const parsed = JSON.parse(raw) as Partial<StudyReminder>;
    return {
      ...DEFAULT_REMINDER,
      ...parsed,
      days: Array.isArray(parsed.days) && parsed.days.length ? parsed.days.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6) : DEFAULT_REMINDER.days,
      time: typeof parsed.time === "string" && /^\d{2}:\d{2}$/.test(parsed.time) ? parsed.time : DEFAULT_REMINDER.time,
      email: typeof parsed.email === "string" ? parsed.email : "",
      enabled: typeof parsed.enabled === "boolean" ? parsed.enabled : true,
    };
  } catch {
    return DEFAULT_REMINDER;
  }
}

export function saveReminder(uid: string, reminder: StudyReminder) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key(uid), JSON.stringify(reminder));
  } catch {
    // ignore
  }
  notify(uid);
}

const DAY_NAMES = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

export function reminderIcs(reminder: StudyReminder) {
  const [hh, mm] = reminder.time.split(":").map((n) => Number(n));
  const now = new Date();
  const start = new Date(now);
  start.setHours(hh || 14, mm || 0, 0, 0);
  if (start < now) start.setDate(start.getDate() + 1);
  const end = new Date(start.getTime() + 35 * 60 * 1000);
  const fmt = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  };
  const uid = `vocabtracker-reminder-${reminder.time.replace(":", "")}@vocabtracker`;
  const days = (reminder.days.length ? reminder.days : DEFAULT_REMINDER.days).map((d) => DAY_NAMES[d]).join(",");
  const desc = [
    "35-minute English routine:",
    "Listening (10 min) - sit, pause, replay, note hard parts.",
    "Shadowing (10 min) - copy a 30-60s clip (tone, rhythm).",
    "Vocabulary (5 min) - learn phrases, not single words.",
    "Grammar (10 min) - one pattern per week; spot it in what you watch.",
    "Bonus: read material you understand 70-90%.",
  ].join("\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//VocabTracker//Study Reminder//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${days}`,
    "SUMMARY:VocabTracker - 35-minute English study",
    `DESCRIPTION:${desc}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT5M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Time to study English",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function googleCalendarUrl(reminder: StudyReminder) {
  const [hh, mm] = reminder.time.split(":").map((n) => Number(n));
  const now = new Date();
  const start = new Date(now);
  start.setHours(hh || 14, mm || 0, 0, 0);
  if (start < now) start.setDate(start.getDate() + 1);
  const end = new Date(start.getTime() + 35 * 60 * 1000);
  const fmt = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  };
  const days = (reminder.days.length ? reminder.days : DEFAULT_REMINDER.days).map((d) => DAY_NAMES[d]).join(",");
  const details = [
    "35-minute English routine:",
    "Listening (10 min) - sit, pause, replay, note hard parts.",
    "Shadowing (10 min) - copy a 30-60s clip (tone, rhythm).",
    "Vocabulary (5 min) - learn phrases, not single words.",
    "Grammar (10 min) - one pattern per week; spot it in what you watch.",
    "Bonus: read material you understand 70-90%.",
  ].join("\n");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: "VocabTracker - 35-minute English study",
    dates: `${fmt(start)}/${fmt(end)}`,
    details,
    recur: `RRULE:FREQ=WEEKLY;BYDAY=${days}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadReminderIcs(reminder: StudyReminder) {
  const blob = new Blob([reminderIcs(reminder)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "vocabtracker-study-reminder.ics";
  a.click();
  URL.revokeObjectURL(url);
}
