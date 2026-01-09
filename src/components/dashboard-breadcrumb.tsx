"use client";

import { usePathname } from "next/navigation";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import React from "react";

export function DashboardBreadcrumb() {
    const pathname = usePathname();

    const getBreadcrumbs = () => {
        if (pathname === "/dashboard") {
            return (
                <>
                    <BreadcrumbItem className="hidden md:block">
                        <BreadcrumbLink href="/dashboard">Vocabulary Tracker</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden md:block" />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Dashboard</BreadcrumbPage>
                    </BreadcrumbItem>
                </>
            );
        }




        if (pathname === "/dashboard/bank") {
            return (
                <>
                    <BreadcrumbItem className="hidden md:block">
                        <BreadcrumbLink href="/dashboard">Vocabulary Tracker</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden md:block" />
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Word List</BreadcrumbPage>
                    </BreadcrumbItem>
                </>
            );
        }

        if (pathname.startsWith("/dashboard/gamification")) {
            const isRoot = pathname === "/dashboard/gamification";

            return (
                <>
                    <BreadcrumbItem className="hidden md:block">
                        <BreadcrumbLink href="/dashboard">Vocabulary Tracker</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden md:block" />
                    <BreadcrumbItem>
                        {isRoot ? (
                            <BreadcrumbPage>Gamification</BreadcrumbPage>
                        ) : (
                            <BreadcrumbLink href="/dashboard/gamification">Gamification</BreadcrumbLink>
                        )}
                    </BreadcrumbItem>
                    {!isRoot && (
                        <>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <BreadcrumbPage>
                                    {pathname.includes("fill-blanks") ? "Fill Blanks" : pathname.includes("flashcards") ? "Flashcards" : "Matching"}
                                </BreadcrumbPage>
                            </BreadcrumbItem>
                        </>
                    )}
                </>
            );
        }

        // Fallback for other dashboard pages
        return (
            <>
                <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink href="/dashboard">Vocabulary Tracker</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                    <BreadcrumbPage>Dashboard</BreadcrumbPage>
                </BreadcrumbItem>
            </>
        );
    };

    return (
        <Breadcrumb>
            <BreadcrumbList>
                {getBreadcrumbs()}
            </BreadcrumbList>
        </Breadcrumb>
    );
}
