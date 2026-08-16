import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BadgeTone } from "@/components/ui/badge";

const TONE_BAR_CLASS: Record<BadgeTone, string> = {
  good: "bg-good",
  warning: "bg-warning",
  serious: "bg-serious",
  critical: "bg-critical",
  neutral: "bg-ink-muted",
  accent: "bg-accent-500",
};

export type StatusBreakdownRow = {
  label: string;
  count: number;
  tone: BadgeTone;
  icon: LucideIcon;
};

export function StatusBreakdown({ rows }: { rows: StatusBreakdownRow[] }) {
  const max = Math.max(1, ...rows.map((row) => row.count));

  return (
    <div className="space-y-3">
      {rows.map((row) => {
        const Icon = row.icon;
        return (
          <div key={row.label} className="flex items-center gap-3">
            <div className="flex w-32 items-center gap-1.5 text-sm text-ink-secondary">
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{row.label}</span>
            </div>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink-muted/10">
              <div
                className={cn("h-full rounded-full", TONE_BAR_CLASS[row.tone])}
                style={{ width: `${(row.count / max) * 100}%` }}
              />
            </div>
            <span className="w-6 shrink-0 text-right text-sm font-medium text-ink-primary">{row.count}</span>
          </div>
        );
      })}
    </div>
  );
}
