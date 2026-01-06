"use client"

import * as React from "react"
import {
    AudioWaveform,
    BookOpen,
    Bot,
    Command,
    Frame,
    GalleryVerticalEnd,
    Map,
    PieChart,
    Settings2,
    SquareTerminal,
    Plus,
    Dumbbell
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
    SidebarTrigger,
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
            ],
        },
        {
            title: "Features",
            url: "#",
            icon: BookOpen,
            items: [
                {
                    title: "Add New Word",
                    url: "/dashboard/vocab/add",
                },
                {
                    title: "Word List",
                    url: "/dashboard/bank",
                },
                {
                    title: "Flashcards",
                    url: "/dashboard/practice",
                },
                {
                    title: "Matching",
                    url: "/dashboard/gamification/matching",
                },
                {
                    title: "Fill Blanks",
                    url: "/dashboard/gamification/fill-blanks",
                },
            ],
        },
        {
            title: "Settings",
            url: "#",
            icon: Settings2,
            items: [
                {
                    title: "General",
                    url: "#",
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
