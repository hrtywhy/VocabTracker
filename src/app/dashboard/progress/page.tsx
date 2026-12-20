"use client";

import { IeltsStudyPlanner } from "@/components/study/ielts-study-planner";
import { ShareProgressButton } from "@/components/study/share-progress";

export default function ProgressPage() {
  return (
    <div className="mx-auto w-full max-w-6xl pb-10">
      <div className="mb-4 flex justify-end">
        <ShareProgressButton />
      </div>
      <IeltsStudyPlanner view="progress" />
    </div>
  );
}
