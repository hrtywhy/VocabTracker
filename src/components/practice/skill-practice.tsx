"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Clock, ListChecks } from "lucide-react";
import { practiceSets, type Skill } from "@/content/ielts";
import { PracticeRunner } from "@/components/practice/practice-runner";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

const SKILL_KEYS: Record<Skill, "practiceReading" | "practiceListening" | "practiceGrammar"> = {
  reading: "practiceReading",
  listening: "practiceListening",
  grammar: "practiceGrammar",
};

export function SkillPractice({ skill }: { skill: Skill }) {
  const lang = useLang();
  const sets = practiceSets.filter((s) => s.skill === skill);
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = sets.find((s) => s.id === activeId) ?? null;

  if (active) {
    return <PracticeRunner set={active} backHref={`/dashboard/practice/${skill}`} onBack={() => setActiveId(null)} />;
  }

  return (
    <div className="flex flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t(SKILL_KEYS[skill], lang)}</h1>
        <p className="text-sm text-muted-foreground">{t(`${skill}PracticeDesc` as "readingPracticeDesc", lang)}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {sets.map((set) => (
          <Card key={set.id} className="transition-colors hover:border-indigo-300">
            <CardContent className="flex h-full flex-col justify-between gap-4 py-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{set.level}</Badge>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" /> {set.minutes} {t("minutes", lang)}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <ListChecks className="h-3 w-3" /> {set.questions.length} {t("questions", lang)}
                  </span>
                </div>
                <h2 className="text-lg font-semibold">{set.title}</h2>
                <p className="text-sm text-muted-foreground">{set.intro}</p>
              </div>
              <Button className="w-fit bg-indigo-600 hover:bg-indigo-700" onClick={() => setActiveId(set.id)}>
                {t("startPractice", lang)} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
