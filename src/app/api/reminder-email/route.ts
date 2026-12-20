import { NextRequest, NextResponse } from "next/server";
import { DAY, LIMITS, rateLimit, requireUser, tooMany } from "@/lib/server-auth";

export const runtime = "edge";

type Body = {
  email?: string;
  time?: string;
  days?: number[];
};

const DAY_NAMES = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

function isEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 254;
}

function fmtIcsLocal(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function buildIcs(time: string, days: number[]) {
  const [hh, mm] = time.split(":").map((n) => Number(n));
  const now = new Date();
  const start = new Date(now);
  start.setHours(Number.isFinite(hh) ? hh : 14, Number.isFinite(mm) ? mm : 0, 0, 0);
  if (start < now) start.setDate(start.getDate() + 1);
  const end = new Date(start.getTime() + 35 * 60 * 1000);
  const byday = (days.length ? days : [0, 1, 2, 3, 4, 5, 6]).map((d) => DAY_NAMES[d]).join(",");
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
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:vocabtracker-reminder-${time.replace(":", "")}@vocabtracker`,
    `DTSTAMP:${fmtIcsLocal(new Date())}`,
    `DTSTART:${fmtIcsLocal(start)}`,
    `DTEND:${fmtIcsLocal(end)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${byday}`,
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

export async function POST(req: NextRequest) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.REMINDER_FROM_EMAIL || "VocabTracker <onboarding@resend.dev>";
  if (!key) {
    return NextResponse.json({ ok: false, error: "missing_key" }, { status: 501 });
  }

  // Signed-in users only, to their own account email, a few times a day.
  // Without this the route was an open relay: anyone could send mail to any
  // address from our domain.
  const authResult = await requireUser(req);
  if ("error" in authResult) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: authResult.status });
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  const email = String(body.email || "").trim().toLowerCase();
  const time = typeof body.time === "string" && /^\d{2}:\d{2}$/.test(body.time) ? body.time : "14:00";
  const days = Array.isArray(body.days) ? body.days.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6) : [0, 1, 2, 3, 4, 5, 6];
  if (!isEmail(email)) return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400 });
  if (!authResult.email || email !== authResult.email.toLowerCase()) {
    return NextResponse.json({ ok: false, error: "email_mismatch" }, { status: 403 });
  }
  if (!authResult.emailVerified) {
    return NextResponse.json({ ok: false, error: "email_unverified" }, { status: 403 });
  }
  const quota = await rateLimit(authResult.uid, "reminderEmail", LIMITS.reminderEmail, DAY);
  if (!quota.ok) return tooMany(quota.retryAfter, "reminder emails");

  const ics = buildIcs(time, days);
  const bytes = new TextEncoder().encode(ics);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  const icsBase64 = btoa(binary);

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: `Your VocabTracker study reminder (${time})`,
      text: `Your 35-minute English study reminder is set for ${time}.\n\nOpen the attached calendar invite to add it to your calendar (Google/Apple/Outlook).\n\nRoutine:\n- Listening (10 min)\n- Shadowing (10 min)\n- Vocabulary (5 min)\n- Grammar (10 min)\nBonus: read material you understand 70-90%.`,
      attachments: [
        {
          filename: "vocabtracker-study-reminder.ics",
          content: icsBase64,
          content_type: "text/calendar; method=REQUEST; charset=UTF-8",
        },
      ],
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return NextResponse.json({ ok: false, error: "send_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true, id: (data as { id?: string }).id ?? null });
}
