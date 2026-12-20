import { AppSidebar } from "@/components/app-sidebar"
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar"
import { DashboardBreadcrumb } from "@/components/dashboard-breadcrumb"
import { AuthGate } from "@/components/auth-gate"
import { VerifyEmailBanner } from "@/components/verify-email-banner"
import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Dashboard | VocabTracker",
    robots: { index: false, follow: false },
}

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <AuthGate>
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
                <header className="sticky top-0 z-30 flex min-h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background/85 px-2 pt-[env(safe-area-inset-top)] backdrop-blur md:min-h-16 md:px-4">
                    <SidebarTrigger className="shrink-0 md:hidden" />
                    <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
                        <DashboardBreadcrumb />
                    </div>
                </header>
                <VerifyEmailBanner />
                <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
        </AuthGate>
    )
}
