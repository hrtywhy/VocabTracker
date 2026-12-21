import { AppSidebar } from "@/components/app-sidebar"
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { DashboardBreadcrumb } from "@/components/dashboard-breadcrumb"
import { AuthGate } from "@/components/auth-gate"
import { VerifyEmailBanner } from "@/components/verify-email-banner"
import { TelegramSync } from "@/components/telegram-sync"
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
                {/* shadcn sidebar-08 header: trigger, divider, breadcrumb */}
                <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 rounded-t-xl bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur">
                    <div className="flex min-w-0 items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
                        <div className="min-w-0 overflow-x-auto">
                            <DashboardBreadcrumb />
                        </div>
                    </div>
                </header>
                <VerifyEmailBanner />
                <TelegramSync />
                <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
        </AuthGate>
    )
}
