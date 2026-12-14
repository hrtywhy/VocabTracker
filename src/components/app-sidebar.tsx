"use client"

import * as React from "react"
import {
  BookOpen,
  Brain,
  ClipboardCheck,
  Dumbbell,
  GalleryVerticalEnd,
  GraduationCap,
  LibraryBig,
  Settings2,
  SquareTerminal,
} from "lucide-react"

import { useAuth } from "@/context/AuthContext"
import { getProfile } from "@/lib/profile-store"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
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
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: SquareTerminal,
      isActive: true,
    },
    {
      title: "Bank Word",
      url: "/dashboard/bank",
      icon: LibraryBig,
      items: [
        {
          title: "Add New Word",
          url: "/dashboard/vocab/add",
        },
        {
          title: "Word List",
          url: "/dashboard/bank",
        },
      ],
    },
    {
      title: "Gamification",
      url: "/dashboard/gamification",
      icon: BookOpen,
      items: [
        {
          title: "Flashcards",
          url: "/dashboard/gamification/flashcards",
        },
        {
          title: "Fill Blanks",
          url: "/dashboard/gamification/fill-blanks",
        },
        {
          title: "Matching",
          url: "/dashboard/gamification/matching",
        },
      ],
    },
    {
      title: "Learn",
      url: "/dashboard/learn",
      icon: GraduationCap,
    },
    {
      title: "Practice",
      url: "/dashboard/practice",
      icon: Dumbbell,
    },
    {
      title: "Mock Test",
      url: "/dashboard/mock-test",
      icon: ClipboardCheck,
    },
    {
      title: "Resources List",
      url: "/dashboard/resources",
      icon: Brain,
    },
    {
      title: "Settings",
      url: "/dashboard/settings/security",
      icon: Settings2,
      items: [
        {
          title: "Security",
          url: "/dashboard/settings/security",
        },
        {
          title: "Change Theme",
          url: "/dashboard/settings/theme",
        },
        {
          title: "Change Language",
          url: "/dashboard/settings/language",
        },
        {
          title: "Add AI API KEY",
          url: "/dashboard/settings/api-key",
        },
      ],
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const lang = useLang();
  const { user } = useAuth();
  const profile = React.useMemo(() => (user ? getProfile(user.uid) : null), [user]);
  const navMain = [
    { title: t("dashboard", lang), url: "/dashboard", icon: SquareTerminal, isActive: true },
    { title: t("bankWord", lang), url: "/dashboard/bank", icon: LibraryBig, items: [
      { title: t("addNewWord", lang), url: "/dashboard/vocab/add" },
      { title: t("wordList", lang), url: "/dashboard/bank" },
      { title: t("reviewToday", lang), url: "/dashboard/review" },
      { title: t("mistakesBook", lang), url: "/dashboard/mistakes" },
      { title: t("bulkImport", lang), url: "/dashboard/vocab/import" },
    ]},
    { title: t("gamification", lang), url: "/dashboard/gamification", icon: BookOpen, items: [
      { title: t("flashcards", lang), url: "/dashboard/gamification/flashcards" },
      { title: t("fillBlanks", lang), url: "/dashboard/gamification/fill-blanks" },
      { title: t("matching", lang), url: "/dashboard/gamification/matching" },
    ]},
    { title: t("learn", lang), url: "/dashboard/learn", icon: GraduationCap },
    { title: t("practice", lang), url: "/dashboard/practice", icon: Dumbbell, items: [
      { title: t("practiceReading", lang), url: "/dashboard/practice/reading" },
      { title: t("practiceListening", lang), url: "/dashboard/practice/listening" },
      { title: t("practiceGrammar", lang), url: "/dashboard/practice/grammar" },
      { title: t("practiceWriting", lang), url: "/dashboard/practice/writing" },
      { title: t("practiceSpeaking", lang), url: "/dashboard/practice/speaking" },
    ]},
    { title: t("mockTest", lang), url: "/dashboard/mock-test", icon: ClipboardCheck },
    { title: t("resourcesList", lang), url: "/dashboard/resources", icon: Brain },
    { title: t("settings", lang), url: "/dashboard/settings/account", icon: Settings2, items: [
      { title: t("accountProfile", lang), url: "/dashboard/settings/account" },
      { title: t("security", lang), url: "/dashboard/settings/security" },
      { title: t("studyPlan", lang), url: "/dashboard/settings/study-plan" },
      { title: t("changeTheme", lang), url: "/dashboard/settings/theme" },
      { title: t("changeLanguage", lang), url: "/dashboard/settings/language" },
      { title: t("addApiKey", lang), url: "/dashboard/settings/api-key" },
    ]},
  ];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={[{ name: profile?.displayName || data.teams[0].name, logo: GalleryVerticalEnd }]} />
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
