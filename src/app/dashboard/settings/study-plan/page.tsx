"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";
import { getPlan, savePlan, getDaysToExam, type StudyPlan } from "@/lib/study-store";
import { getSyncState, subscribeSyncState, type SyncState } from "@/lib/study-sync";

const BANDS = ["5.0", "5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"];

export default function StudyPlanPage() {
  const lang = useLang();
  const { user } = useAuth();
  const [plan, setPlan] = useState<StudyPlan>({ examDate: "", targetBand: "6.5", dailyGoal: 10 });
  const [loaded, setLoaded] = useState(false);
  const [syncState, setSyncState] = useState<SyncState>("idle");

  useEffect(() => {
    if (user) {
      setPlan(getPlan(user.uid));
      setLoaded(true);
    }
  }, [user]);

  useEffect(() => {
    setSyncState(getSyncState());
    return subscribeSyncState(setSyncState);
  }, []);

  const days = getDaysToExam(plan);
  const wordsLeft = plan.dailyGoal * 7;

  const handleSave = () => {
    if (!user) return;
    const safe: StudyPlan = {
      examDate: plan.examDate,
      targetBand: plan.targetBand,
      dailyGoal: Math.max(1, Math.min(100, Number(plan.dailyGoal) || 10)),
    };
    savePlan(user.uid, safe);
    setPlan(safe);
    toast.success(t("studyPlanSaved", lang));
  };

  return (
    <div className="flex flex-1 flex-col gap-4 pt-0 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("studyPlan", lang)}</h1>
        <p className="text-sm text-muted-foreground">{t("studyPlanDesc", lang)}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("examDate", lang)}</CardTitle>
          <CardDescription>{t("examDateDesc", lang)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="examDate">{t("examDate", lang)}</Label>
            <Input
              id="examDate"
              type="date"
              value={plan.examDate}
              disabled={!loaded}
              onChange={(e) => setPlan((p) => ({ ...p, examDate: e.target.value }))}
              className="max-w-xs"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="targetBand">{t("targetBand", lang)}</Label>
            <select
              id="targetBand"
              value={plan.targetBand}
              onChange={(e) => setPlan((p) => ({ ...p, targetBand: e.target.value }))}
              className="w-full max-w-xs rounded-md border bg-background px-3 py-2 text-sm"
            >
              {BANDS.map((band) => (
                <option key={band} value={band}>
                  {band}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="dailyGoal">{t("dailyGoal", lang)}</Label>
            <Input
              id="dailyGoal"
              type="number"
              min={1}
              max={100}
              value={plan.dailyGoal}
              disabled={!loaded}
              onChange={(e) => setPlan((p) => ({ ...p, dailyGoal: Number(e.target.value) }))}
              className="max-w-xs"
            />
            <p className="text-xs text-muted-foreground">
              {t("dailyGoalHint", lang)}: {wordsLeft} {t("wordsPerWeek", lang)}
            </p>
          </div>
          <Button onClick={handleSave} disabled={!loaded} className="bg-indigo-600 hover:bg-indigo-700">
            {t("applySave", lang)}
          </Button>
        </CardContent>
      </Card>

      {days !== null && (
        <Card>
          <CardContent className="py-5 text-sm">
            {days >= 0 ? (
              <p>
                <span className="font-semibold">
                  {days} {t("daysLeft", lang)}
                </span>{" "}
                {t("untilExam", lang)} · {t("targetBand", lang)}: <span className="font-semibold">{plan.targetBand}</span>
              </p>
            ) : (
              <p>{t("examDatePassed", lang)}</p>
            )}
          </CardContent>
        </Card>
      )}

      <p className="text-xs text-muted-foreground">
        {syncState === "synced"
          ? t("syncSaved", lang)
          : syncState === "error"
            ? t("syncFailed", lang)
            : syncState === "syncing"
              ? t("syncSaving", lang)
              : t("savedOnDevice", lang)}
      </p>
    </div>
  );
}
