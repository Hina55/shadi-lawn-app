import { cn } from "@/lib/utils";
import { CheckCircle2, Circle, Clock, XCircle, AlertTriangle, CircleDot } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type BadgeTone = "good" | "warning" | "serious" | "critical" | "neutral" | "accent";

const TONE_STYLES: Record<BadgeTone, string> = {
  good: "bg-good/10 text-good",
  warning: "bg-warning/15 text-warning-ink",
  serious: "bg-serious/15 text-serious-ink",
  critical: "bg-critical/10 text-critical",
  neutral: "bg-ink-muted/10 text-ink-secondary",
  accent: "bg-accent-500/10 text-accent-700",
};

export function StatusBadge({
  label,
  tone,
  icon: Icon,
}: {
  label: string;
  tone: BadgeTone;
  icon?: LucideIcon;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        TONE_STYLES[tone]
      )}
    >
      {Icon && <Icon className="h-3.5 w-3.5" />}
      {label}
    </span>
  );
}

export function bookingStatusBadge(status: string): { label: string; tone: BadgeTone; icon: LucideIcon } {
  switch (status) {
    case "CONFIRMED":
      return { label: "Confirmed", tone: "good", icon: CheckCircle2 };
    case "PENDING":
      return { label: "Pending", tone: "warning", icon: Clock };
    case "COMPLETED":
      return { label: "Completed", tone: "accent", icon: CircleDot };
    case "CANCELLED":
      return { label: "Cancelled", tone: "critical", icon: XCircle };
    default:
      return { label: status, tone: "neutral", icon: Circle };
  }
}

export function paymentStatusBadge(status: string): { label: string; tone: BadgeTone; icon: LucideIcon } {
  switch (status) {
    case "PAID":
      return { label: "Paid", tone: "good", icon: CheckCircle2 };
    case "PARTIALLY_PAID":
      return { label: "Partially Paid", tone: "warning", icon: AlertTriangle };
    default:
      return { label: "Unpaid", tone: "critical", icon: XCircle };
  }
}

export function activeStatusBadge(status: string): { label: string; tone: BadgeTone; icon: LucideIcon } {
  switch (status) {
    case "ACTIVE":
      return { label: "Active", tone: "good", icon: CheckCircle2 };
    case "SUSPENDED":
      return { label: "Suspended", tone: "critical", icon: XCircle };
    case "INACTIVE":
      return { label: "Inactive", tone: "neutral", icon: Circle };
    default:
      return { label: status, tone: "neutral", icon: Circle };
  }
}
