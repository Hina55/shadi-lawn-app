import { Building2 } from "lucide-react";
import { SignOutButton } from "./signOutButton";
import { SidebarNav, type NavVariant } from "./sidebarNav";
import { ThemeToggle } from "./themeToggle";

export function AppShell({
  title,
  variant,
  userLabel,
  children,
}: {
  title: string;
  variant: NavVariant;
  userLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-page lg:flex">
      <aside className="border-b border-border bg-surface lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="space-y-3 px-4 py-5 lg:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-500 text-white">
              <Building2 className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink-primary">{title}</p>
              <p className="truncate text-xs text-ink-muted">{userLabel}</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
        <SidebarNav variant={variant} />
        <div className="hidden px-4 pb-6 lg:block">
          <SignOutButton />
        </div>
      </aside>
      <main className="flex-1 p-4 lg:p-8">{children}</main>
    </div>
  );
}
