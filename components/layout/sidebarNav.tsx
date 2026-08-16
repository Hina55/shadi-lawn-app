"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarRange,
  CalendarDays,
  Building2,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type NavVariant = "admin" | "owner";

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/owners", label: "Hall Owners", icon: Users },
  { href: "/admin/bookings", label: "All Bookings", icon: CalendarRange },
];

const OWNER_NAV_ITEMS = [
  { href: "/owner", label: "Dashboard", icon: LayoutDashboard },
  { href: "/owner/bookings", label: "Bookings", icon: CalendarRange },
  { href: "/owner/bookings/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/owner/halls", label: "Halls", icon: Building2 },
  { href: "/owner/customers", label: "Customers", icon: Users },
];

function matchScore(href: string, pathname: string): number {
  if (href === pathname) return href.length + 1;
  if (pathname.startsWith(`${href}/`)) return href.length;
  return -1;
}

export function SidebarNav({ variant }: { variant: NavVariant }) {
  const pathname = usePathname();
  const items = variant === "admin" ? ADMIN_NAV_ITEMS : OWNER_NAV_ITEMS;
  const bestHref = items.reduce<{ href: string; score: number }>(
    (best, item) => {
      const score = matchScore(item.href, pathname);
      return score > best.score ? { href: item.href, score } : best;
    },
    { href: "", score: -1 }
  ).href;

  return (
    <nav className="flex gap-1 overflow-x-auto px-2 pb-2 lg:flex-col lg:gap-1 lg:px-4 lg:pb-6">
      {items.map((item) => {
        const isActive = item.href === bestHref;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-accent-500/10 text-accent-700"
                : "text-ink-secondary hover:bg-ink-muted/10 hover:text-ink-primary"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
