"use client"

import * as React from "react"
import { BookOpen, Brain, ClipboardCheck, Dumbbell, GalleryVerticalEnd, GraduationCap, LibraryBig, Settings2, SquareTerminal, CalendarDays, TrendingUp, Trophy, ShieldCheck } from "lucide-react"

import { useAuth } from "@/context/AuthContext"
import { useProfile } from "@/hooks/use-profile"

import { NavMain } from "@/components/nav-main"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { useLang } from "@/hooks/use-lang"
import { t } from "@/lib/i18n"

const data = {
  teams: [
    {
      name: "VocabTracker",
      logo: GalleryVerticalEnd,
    },
  ],

}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const lang = useLang();
  const profile = useProfile();
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = React.useState(false);
  React.useEffect(() => {
    if (!user) return;
    user.getIdTokenResult().then((r) => setIsAdmin(r.claims.admin === true)).catch(() => undefined);
  }, [user]);
  const navMain = [
    { title: t("dashboard", lang), url: "/dashboard", icon: SquareTerminal },
    { title: lang === "id" ? "Kalender" : "Calendar", url: "/dashboard/calendar", icon: CalendarDays },
    { title: lang === "id" ? "Progres" : "Progress", url: "/dashboard/progress", icon: TrendingUp },
    { title: t("bankWord", lang), url: "/dashboard/bank", icon: LibraryBig, items: [
      { title: t("addNewWord", lang), url: "/dashboard/vocab/add" },
      { title: t("wordList", lang), url: "/dashboard/bank" },
      { title: t("reviewToday", lang), url: "/dashboard/review" },
      { title: lang === "id" ? "Pengucapan" : "Pronunciation", url: "/dashboard/vocab/pronounce" },
      { title: lang === "id" ? "Paket kata per topik" : "Topic word packs", url: "/dashboard/vocab/packs" },
      { title: t("mistakesBook", lang), url: "/dashboard/mistakes" },
      { title: t("bulkImport", lang), url: "/dashboard/vocab/import" },
    ]},
    { title: t("gamification", lang), url: "/dashboard/gamification", icon: BookOpen, items: [
      { title: t("flashcards", lang), url: "/dashboard/gamification/flashcards" },
      { title: t("fillBlanks", lang), url: "/dashboard/gamification/fill-blanks" },
      { title: t("matching", lang), url: "/dashboard/gamification/matching" },
    ]},
    { title: t("learn", lang), url: "/dashboard/learn", icon: GraduationCap, items: [
      { title: "Roadmap", url: "/dashboard/learn/roadmap" },
      { title: lang === "id" ? "Pelajaran" : "Lessons", url: "/dashboard/learn" },
      { title: lang === "id" ? "Latihan per tipe soal" : "Question-type drills", url: "/dashboard/learn/drills" },
      { title: lang === "id" ? "Grammar harian" : "Daily grammar", url: "/dashboard/learn/grammar" },
      { title: lang === "id" ? "Alat AI" : "AI tools", url: "/dashboard/learn/ai" },
      { title: "Editor's Challenge", url: "/dashboard/learn/editor" },
      { title: "Transcription", url: "/dashboard/learn/transcription" },
      { title: lang === "id" ? "Panduan belajar" : "Study guide", url: "/dashboard/learn/guide" },
    ]},
    { title: t("practice", lang), url: "/dashboard/practice", icon: Dumbbell, items: [
      { title: t("practiceReading", lang), url: "/dashboard/practice/reading" },
      { title: t("practiceListening", lang), url: "/dashboard/practice/listening" },
      { title: t("practiceGrammar", lang), url: "/dashboard/practice/grammar" },
      { title: t("practiceWriting", lang), url: "/dashboard/practice/writing" },
      { title: t("practiceSpeaking", lang), url: "/dashboard/practice/speaking" },
    ]},
    { title: t("mockTest", lang), url: "/dashboard/mock-test", icon: ClipboardCheck },
    { title: lang === "id" ? "Peringkat" : "Leaderboard", url: "/dashboard/leaderboard", icon: Trophy },
    ...(isAdmin ? [{ title: "Admin", url: "/dashboard/admin", icon: ShieldCheck }] : []),
    { title: t("resourcesList", lang), url: "/dashboard/resources", icon: Brain },
    { title: t("settings", lang), url: "/dashboard/settings/account", icon: Settings2, items: [
      { title: t("accountProfile", lang), url: "/dashboard/settings/account" },
      { title: t("themeAndLanguage", lang), url: "/dashboard/settings/appearance" },
      { title: t("addApiKey", lang), url: "/dashboard/settings/api-key" },
    ]},
  ];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={[{ name: profile.name || data.teams[0].name, logo: GalleryVerticalEnd }]} />
        {profile?.username && <p className="px-2 pb-1 text-xs text-muted-foreground truncate">@{profile.username}</p>}
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center justify-end p-2 group-data-[collapsible=icon]:justify-center">
          <SidebarTrigger />
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
