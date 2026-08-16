import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function StatTile({
  label,
  value,
  icon: Icon,
  delta,
  deltaTone = "good",
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  delta?: string;
  deltaTone?: "good" | "critical";
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-secondary">{label}</p>
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-500/10 text-accent-600">
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-semibold text-ink-primary">{value}</p>
      {delta && (
        <p className={cn("mt-1 text-xs font-medium", deltaTone === "good" ? "text-good" : "text-critical")}>
          {delta}
        </p>
      )}
    </div>
  );
}
