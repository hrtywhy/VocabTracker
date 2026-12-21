"use client";

import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import React from "react";
import { useLang } from "@/hooks/use-lang";
import { t, type DictKey } from "@/lib/i18n";

const LABEL_KEY: Record<string, DictKey> = {
  dashboard: "dashboard",
  bank: "bankWord",
  vocab: "bankWord",
  add: "addNewWord",
  gamification: "gamification",
  flashcards: "flashcards",
  "fill-blanks": "fillBlanks",
  matching: "matching",
  learn: "learn",
  practice: "practice",
  "mock-test": "mockTest",
  resources: "resourcesList",
  settings: "settings",
  security: "security",
  theme: "changeTheme",
  language: "changeLanguage",
  appearance: "themeAndLanguage",
  account: "accountProfile",
  "study-plan": "studyPlan",
  "api-key": "addApiKey",
  install: "installApp",
  "guide": "learn",
};

function label(seg: string, lang: "en" | "id") {
  const key = LABEL_KEY[seg];
  if (key) return t(key, lang);
  const extra: Record<string, [string, string]> = {
    ai: ["AI tools", "Alat AI"],
    packs: ["Word packs", "Paket kata"],
    pronounce: ["Pronunciation", "Pengucapan"],
    grammar: ["Grammar", "Grammar"],
    "update-antonyms": ["Update antonyms", "Perbarui antonim"],
  };
  if (extra[seg]) return extra[seg][lang === "id" ? 1 : 0];
  return seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function DashboardBreadcrumb() {
  const pathname = usePathname();
  const lang = useLang();
  const segments = pathname.split("/").filter(Boolean); // e.g. ["dashboard","settings","theme"]

  // Build crumbs as [parentFeature, current] depending on structure
  const crumbs: { label: string; href?: string }[] = [];

  if (segments.length <= 1) {
    crumbs.push({ label: t("dashboard", lang) });
  } else {
    const [, second, third] = segments;
    // Map second segment to parent feature
    const parentMap: Record<string, { label: string; href: string }> = {
      bank: { label: t("bankWord", lang), href: "/dashboard/bank" },
      vocab: { label: t("bankWord", lang), href: "/dashboard/bank" },
      gamification: { label: t("gamification", lang), href: "/dashboard/gamification" },
      learn: { label: t("learn", lang), href: "/dashboard/learn" },
      practice: { label: t("practice", lang), href: "/dashboard/practice" },
      "mock-test": { label: t("mockTest", lang), href: "/dashboard/mock-test" },
      resources: { label: t("resourcesList", lang), href: "/dashboard/resources" },
      settings: { label: t("account", lang), href: "/dashboard/settings/account" },
    };

    const parent = parentMap[second];
    const ownParent: Record<string, { label: string; href: string }> = {
      review: { label: t("bankWord", lang), href: "/dashboard/bank" },
      mistakes: { label: t("bankWord", lang), href: "/dashboard/bank" },
    };
    const childLabel: Record<string, string> = {
      review: t("reviewToday", lang),
      mistakes: t("mistakesBook", lang),
    };
    if (!parent && ownParent[second]) {
      crumbs.push(ownParent[second]);
      crumbs.push({ label: childLabel[second] });
    } else if (!parent) {
      // unknown section under dashboard
      crumbs.push({ label: t("dashboard", lang), href: "/dashboard" });
      const own: Record<string, string> = {
        calendar: lang === "id" ? "Kalender" : "Calendar",
        progress: lang === "id" ? "Progres" : "Progress",
        leaderboard: lang === "id" ? "Peringkat" : "Leaderboard",
        admin: "Admin",
      };
      crumbs.push({ label: own[second] ?? label(second, lang) });
    } else if (!third) {
      // /dashboard/<parent>
      if (second === "bank") {
        crumbs.push({ label: t("bankWord", lang), href: "/dashboard/bank" });
        crumbs.push({ label: t("wordList", lang) });
      } else {
        crumbs.push({ label: parent.label });
      }
    } else {
      // /dashboard/<parent>/<child>
      crumbs.push({ label: parent.label, href: parent.href });
      // Special case: add word lives under vocab/add but parent is Bank Word
      if (second === "vocab" && third === "add") {
        crumbs.push({ label: t("addNewWord", lang) });
      } else if (second === "vocab" && third === "import") {
        crumbs.push({ label: t("bulkImport", lang) });
      } else if (second === "learn" && third === "guide") {
        crumbs.push({ label: lang === "id" ? "Panduan belajar" : "Study guide" });
      } else if (second === "learn" && third === "roadmap") {
        crumbs.push({ label: "Roadmap" });
      } else if (second === "learn" && third === "drills") {
        crumbs.push({ label: lang === "id" ? "Latihan per tipe soal" : "Question-type drills" });
      } else if (second === "learn" && third === "editor") {
        crumbs.push({ label: "Editor's Challenge" });
      } else if (second === "learn" && third === "transcription") {
        crumbs.push({ label: "Transcription" });
      } else if (second === "practice") {
        const practiceKey = { reading: "practiceReading", listening: "practiceListening", grammar: "practiceGrammar", writing: "practiceWriting", speaking: "practiceSpeaking" } as const;
        const k = practiceKey[third as keyof typeof practiceKey];
        crumbs.push({ label: k ? t(k, lang) : label(third, lang) });
      } else {
        crumbs.push({ label: label(third, lang) });
      }
    }
  }

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap whitespace-nowrap">
        {crumbs.map((c, i) => {
          const isLast = i === crumbs.length - 1;
          return (
            <React.Fragment key={`${c.label}-${i}`}>
              {i > 0 && <BreadcrumbSeparator className="shrink-0" />}
              <BreadcrumbItem className="min-w-0">
                {isLast || !c.href ? (
                  <BreadcrumbPage className="max-w-[60vw] truncate sm:max-w-none">{c.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink href={c.href} className="max-w-[35vw] truncate sm:max-w-none">{c.label}</BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
