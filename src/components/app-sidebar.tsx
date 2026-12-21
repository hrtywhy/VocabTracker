"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  BookOpen, Brain, CalendarDays, ClipboardCheck, Dumbbell, GraduationCap, LibraryBig,
  LifeBuoy, Megaphone, Users, SquareTerminal, TrendingUp, Trophy,
} from "lucide-react"

import { useAuth } from "@/context/AuthContext"
import { useProfile } from "@/hooks/use-profile"
import { NavMain, type NavItem } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useLang } from "@/hooks/use-lang"
import { t } from "@/lib/i18n"

// Layout follows shadcn/ui "sidebar-08": an inset sidebar with the brand on top,
// main navigation, a secondary group, small help links at the bottom and the user menu in the footer.
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const lang = useLang()
  const id = lang === "id"
  const profile = useProfile()
  const { user } = useAuth()
  const [isAdmin, setIsAdmin] = React.useState(false)
  React.useEffect(() => {
    if (!user) return
    user.getIdTokenResult().then((r) => setIsAdmin(r.claims.admin === true)).catch(() => undefined)
  }, [user])

  const study: NavItem[] = [
    { title: t("dashboard", lang), url: "/dashboard", icon: SquareTerminal },
    { title: id ? "Kalender" : "Calendar", url: "/dashboard/calendar", icon: CalendarDays },
    { title: id ? "Progres" : "Progress", url: "/dashboard/progress", icon: TrendingUp },
    { title: t("bankWord", lang), url: "/dashboard/bank", icon: LibraryBig, items: [
      { title: t("addNewWord", lang), url: "/dashboard/vocab/add" },
      { title: t("wordList", lang), url: "/dashboard/bank" },
      { title: t("reviewToday", lang), url: "/dashboard/review" },
      { title: id ? "Pengucapan" : "Pronunciation", url: "/dashboard/vocab/pronounce" },
      { title: id ? "Paket kata per topik" : "Topic word packs", url: "/dashboard/vocab/packs" },
      { title: t("mistakesBook", lang), url: "/dashboard/mistakes" },
      { title: t("bulkImport", lang), url: "/dashboard/vocab/import" },
    ]},
    { title: t("learn", lang), url: "/dashboard/learn", icon: GraduationCap, items: [
      { title: "Roadmap", url: "/dashboard/learn/roadmap" },
      { title: id ? "Pelajaran" : "Lessons", url: "/dashboard/learn" },
      { title: id ? "Latihan per tipe soal" : "Question-type drills", url: "/dashboard/learn/drills" },
      { title: id ? "Grammar harian" : "Daily grammar", url: "/dashboard/learn/grammar" },
      { title: id ? "Alat AI" : "AI tools", url: "/dashboard/learn/ai" },
      { title: "Editor's Challenge", url: "/dashboard/learn/editor" },
      { title: "Transcription", url: "/dashboard/learn/transcription" },
      { title: id ? "Panduan belajar" : "Study guide", url: "/dashboard/learn/guide" },
    ]},
    { title: t("practice", lang), url: "/dashboard/practice", icon: Dumbbell, items: [
      { title: t("practiceReading", lang), url: "/dashboard/practice/reading" },
      { title: t("practiceListening", lang), url: "/dashboard/practice/listening" },
      { title: t("practiceGrammar", lang), url: "/dashboard/practice/grammar" },
      { title: t("practiceWriting", lang), url: "/dashboard/practice/writing" },
      { title: t("practiceSpeaking", lang), url: "/dashboard/practice/speaking" },
    ]},
    { title: t("gamification", lang), url: "/dashboard/gamification", icon: BookOpen, items: [
      { title: t("flashcards", lang), url: "/dashboard/gamification/flashcards" },
      { title: t("fillBlanks", lang), url: "/dashboard/gamification/fill-blanks" },
      { title: t("matching", lang), url: "/dashboard/gamification/matching" },
    ]},
    { title: t("mockTest", lang), url: "/dashboard/mock-test", icon: ClipboardCheck },
  ]

  const more = [
    { title: id ? "Peringkat" : "Leaderboard", url: "/dashboard/leaderboard", icon: Trophy },
    { title: t("resourcesList", lang), url: "/dashboard/resources", icon: Brain },
  ]

  const administrator = [
    { title: id ? "Pengguna" : "Users", url: "/dashboard/admin/users", icon: Users },
    { title: id ? "Pengumuman" : "Announcement", url: "/dashboard/admin/announcement", icon: Megaphone },
  ]

  const help = [
    { title: id ? "Bantuan & masukan" : "Help & feedback", url: "/contact", icon: LifeBuoy },
  ]

  return (
    <Sidebar variant="inset" collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center overflow-hidden rounded-lg bg-sidebar-primary/10">
                  <Image src="/logo-transparent.png" alt="" width={28} height={28} />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">VocabTracker</span>
                  <span className="truncate text-xs text-muted-foreground">IELTS · {profile.name}</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain label={id ? "Belajar" : "Study"} items={study} />
        <NavSecondary label={id ? "Lainnya" : "More"} items={more} />
        {isAdmin && <NavSecondary label={id ? "Administrator" : "Administrator"} items={administrator} />}
        <NavSecondary items={help} size="sm" className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={{ name: profile.name, email: user?.email ?? "", avatar: profile.avatarDataUrl || user?.photoURL || "" }} />
      </SidebarFooter>
    </Sidebar>
  )
}
