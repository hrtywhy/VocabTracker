"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"

/** Flat link list: used for the "More" group and the small help links pinned to the bottom. */
export function NavSecondary({
  items,
  label,
  size = "default",
  ...props
}: {
  items: { title: string; url: string; icon: LucideIcon }[]
  label?: string
  size?: "default" | "sm"
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
  const pathname = usePathname() || ""
  return (
    <SidebarGroup {...props}>
      {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.url}>
              <SidebarMenuButton asChild size={size} tooltip={item.title} isActive={pathname === item.url || pathname.startsWith(`${item.url}/`)}>
                <Link href={item.url}>
                  <item.icon />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
