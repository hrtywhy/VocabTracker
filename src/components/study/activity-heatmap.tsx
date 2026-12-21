"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { todayKey, type ActivityLog } from "@/lib/study-store";
import { cn } from "@/lib/utils";

const LEVEL_CLASS = [
  "bg-muted",
  "bg-green-200 dark:bg-green-950",
  "bg-green-400 dark:bg-green-800",
  "bg-green-600 dark:bg-green-600",
  "bg-green-800 dark:bg-green-400",
];

function levelFor(total: number): number {
  if (total <= 0) return 0;
  if (total <= 2) return 1;
  if (total <= 5) return 2;
  if (total <= 9) return 3;
  return 4;
}

type Cell = { key: string; total: number; label: string };

export function ActivityHeatmap({ log, weeks = 26 }: { log: ActivityLog; weeks?: number }) {
  const lang = useLang();

  const { columns, monthLabels, totalDays, activeDays } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const offset = today.getDay(); // 0 = Sunday
    const start = new Date(today);
    start.setDate(today.getDate() - ((weeks - 1) * 7 + offset));

    const cols: Cell[][] = [];
    const months: { index: number; label: string }[] = [];
    let total = 0;
    let active = 0;
    const cursor = new Date(start);

    for (let w = 0; w < weeks; w++) {
      const col: Cell[] = [];
      for (let d = 0; d < 7; d++) {
        const key = todayKey(cursor);
        const day = log[key];
        const value = day ? day.words + day.practice + day.lessons : 0;
        total += value;
        if (value > 0) active += 1;
        col.push({
          key,
          total: value,
          label: `${cursor.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}: ${value}`,
        });
        if (w === 0 && d === 0) {
          months.push({ index: w, label: cursor.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { month: "short" }) });
        }
        cursor.setDate(cursor.getDate() + 1);
      }
      cols.push(col);
    }

    // Add a month label whenever the month changes at the top of a column
    for (let w = 1; w < cols.length; w++) {
      const prev = cols[w - 1][0].key.slice(0, 7);
      const current = cols[w][0].key.slice(0, 7);
      if (current !== prev) {
        const date = new Date(`${cols[w][0].key}T00:00:00`);
        months.push({ index: w, label: date.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { month: "short" }) });
      }
    }

    return { columns: cols, monthLabels: months, totalDays: total, activeDays: active };
  }, [log, weeks, lang]);

  return (
    <Card className="relative overflow-hidden rounded-3xl border-0 bg-emerald-50 shadow-none transition-shadow hover:shadow-md dark:bg-emerald-950/30 [&>*:not([data-shape])]:relative">
      <span data-shape className="pointer-events-none absolute bg-emerald-200 dark:bg-emerald-800/60 rounded-tl-[2.5rem] rounded-br-[2.5rem] -right-3 -top-3 size-20 rotate-12" aria-hidden />
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 pb-3">
        <div className="space-y-1">
          <CardTitle className="text-xl font-semibold tracking-tight">{t("activityTitle", lang)}</CardTitle>
          <p className="text-sm text-muted-foreground">{lang === "id" ? "Aktivitas belajarmu dari waktu ke waktu." : "Your study activity over time."}</p>
        </div>
        <p className="text-xs text-muted-foreground tabular-nums">
          {activeDays} {t("activeDays", lang)} · {totalDays} {t("activities", lang)}
        </p>
      </CardHeader>
      <CardContent className="overflow-x-auto pb-4">
        <div className="min-w-max">
          <div className="mb-1 flex gap-1 pl-0">
            {columns.map((_, w) => {
              const label = monthLabels.find((m) => m.index === w)?.label ?? "";
              return (
                <div key={`m-${w}`} className="w-3 text-xs leading-3 text-muted-foreground">
                  {label}
                </div>
              );
            })}
          </div>
          <div className="flex gap-1">
            {columns.map((col, w) => (
              <div key={`w-${w}`} className="flex flex-col gap-1">
                {col.map((cell) => (
                  <div
                    key={cell.key}
                    title={cell.label}
                    role="img"
                    aria-label={cell.label}
                    className={cn("h-3 w-3 rounded-[3px]", LEVEL_CLASS[levelFor(cell.total)])}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-end gap-1 text-xs text-muted-foreground">
            <span className="mr-1">{t("less", lang)}</span>
            {LEVEL_CLASS.map((cls, i) => (
              <span key={i} className={cn("h-3 w-3 rounded-[3px]", cls)} />
            ))}
            <span className="ml-1">{t("more", lang)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
