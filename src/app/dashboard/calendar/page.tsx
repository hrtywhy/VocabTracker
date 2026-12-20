"use client";

import { IeltsStudyPlanner } from "@/components/study/ielts-study-planner";

export default function CalendarPage() {
  return (
    <div className="mx-auto w-full max-w-6xl pb-10">
      <IeltsStudyPlanner view="calendar" />
    </div>
  );
}
