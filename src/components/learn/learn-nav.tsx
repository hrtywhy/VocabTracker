"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/hooks/use-lang";
import { cn } from "@/lib/utils";

/** Tabs shared by every Learn page. */
export function LearnNav() {
  const pathname = usePathname() || "";
  const id = useLang() === "id";
  const tabs = [
    { href: "/dashboard/learn/roadmap", label: "Roadmap" },
    { href: "/dashboard/learn", label: id ? "Pelajaran" : "Lessons" },
    { href: "/dashboard/learn/drills", label: id ? "Latihan per tipe soal" : "Question-type drills" },
    { href: "/dashboard/learn/grammar", label: id ? "Grammar harian" : "Daily grammar" },
    { href: "/dashboard/learn/ai", label: id ? "Alat AI" : "AI tools" },
    { href: "/dashboard/learn/editor", label: "Editor's Challenge" },
    { href: "/dashboard/learn/transcription", label: "Transcription" },
    { href: "/dashboard/learn/guide", label: id ? "Panduan" : "Study guide" },
  ];
  return (
    <nav aria-label="Learn" className="-mx-1 overflow-x-auto pb-1">
      <ul className="flex min-w-max gap-1 border-b">
        {tabs.map((t) => {
          const active = t.href === "/dashboard/learn" ? pathname === t.href : pathname.startsWith(t.href);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px inline-flex h-10 items-center border-b-2 px-3 text-sm font-medium",
                  active ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Small level pill used across drills and challenges. */
export function LevelPill({ level, cefr }: { level: number; cefr?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium">
      Lv {level}
      {cefr && <span className="text-muted-foreground">{cefr}</span>}
    </span>
  );
}
