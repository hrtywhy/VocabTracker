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
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"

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
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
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
