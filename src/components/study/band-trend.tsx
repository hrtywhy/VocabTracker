"use client";

import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SavedScore } from "@/lib/study-store";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

const SERIES = [
  { key: "reading", label: "practiceReading", color: "#4f46e5" },
  { key: "listening", label: "practiceListening", color: "#0ea5e9" },
  { key: "writing", label: "practiceWriting", color: "#16a34a" },
  { key: "grammar", label: "practiceGrammar", color: "#f59e0b" },
  { key: "speaking", label: "practiceSpeaking", color: "#db2777" },
] as const;

type Row = { date: string } & Partial<Record<(typeof SERIES)[number]["key"], number>>;

export function BandTrend({ scores }: { scores: SavedScore[] }) {
  const lang = useLang();

  const { rows, hasData } = useMemo(() => {
    const withBand = scores.filter((s) => s.band && Number.isFinite(Number(s.band)));
    const byDate = new Map<string, Row>();
    const sorted = [...withBand].sort((a, b) => a.at.localeCompare(b.at));
    for (const score of sorted) {
      const date = score.at.slice(0, 10);
      const row = byDate.get(date) ?? { date };
      if (
        score.kind === "reading" ||
        score.kind === "listening" ||
        score.kind === "writing" ||
        score.kind === "grammar" ||
        score.kind === "speaking"
      ) {
        row[score.kind] = Number(score.band);
      }
      byDate.set(date, row);
    }
    const all = Array.from(byDate.values());
    return {
      rows: all.map((row) => ({
        ...row,
        date: new Date(`${row.date}T00:00:00`).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", {
          day: "numeric",
          month: "short",
        }),
      })),
      hasData: all.length > 0,
    };
  }, [scores, lang]);

  return (
    <Card className="bg-muted/50 border-0 shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{t("bandTrend", lang)}</CardTitle>
      </CardHeader>
      <CardContent>
        {!hasData ? (
          <p className="py-6 text-sm text-muted-foreground">{t("bandTrendEmpty", lang)}</p>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rows} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="currentColor" className="text-muted-foreground" />
                <YAxis domain={[3, 9]} ticks={[3, 4, 5, 6, 7, 8, 9]} tick={{ fontSize: 11 }} stroke="currentColor" className="text-muted-foreground" />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  formatter={(value, name) => [Number(value).toFixed(1), name]}
                />
                {SERIES.map((series) => (
                  <Line
                    key={series.key}
                    type="monotone"
                    dataKey={series.key}
                    name={t(series.label, lang)}
                    stroke={series.color}
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    connectNulls
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
          {SERIES.map((series) => (
            <span key={series.key} className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: series.color }} />
              {t(series.label, lang)}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
