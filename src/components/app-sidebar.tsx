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

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { useAuth } from "@/context/AuthContext"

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
      items: [
        {
          title: "IELTS Websites",
          url: "/dashboard/resources",
        },
      ],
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
  const { user } = useAuth()
  const userData = {
    name: user?.displayName || user?.email?.split("@")[0] || "User",
    email: user?.email || "user@example.com",
    avatar: "https://github.com/shadcn.png",
  }

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
