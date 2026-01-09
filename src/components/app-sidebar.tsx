"use client"

import * as React from "react"
import {
    BookOpen,
    GalleryVerticalEnd,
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

// This is sample data.
const data = {
    user: {
        name: "User",
        email: "user@vocabtracker.com",
        avatar: "https://github.com/shadcn.png",
    },
    teams: [
        {
            name: "VocabTracker",
            logo: GalleryVerticalEnd,
            plan: "Pro",
        },
    ],
    navMain: [
        {
            title: "Dashboard",
            url: "/dashboard",
            icon: SquareTerminal,
            isActive: true,
            items: [
                {
                    title: "Overview",
                    url: "/dashboard",
                },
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
            title: "Settings",
            url: "#",
            icon: Settings2,
            items: [
                {
                    title: "Security",
                    url: "/dashboard/settings/security",
                },
            ],
        },
    ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const { user } = useAuth();
    const userData = {
        name: user?.displayName || user?.email?.split('@')[0] || "User",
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
                {/* <NavProjects projects={data.projects} /> */}
            </SidebarContent>
            <SidebarFooter>
                <NavUser user={userData} />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
