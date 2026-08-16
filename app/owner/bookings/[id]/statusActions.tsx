"use client";

import { useTransition } from "react";
import { updateBookingStatus } from "../actions";

const TRANSITIONS: Record<string, { label: string; next: "CONFIRMED" | "COMPLETED" | "CANCELLED" }[]> = {
  PENDING: [
    { label: "Confirm Booking", next: "CONFIRMED" },
    { label: "Cancel Booking", next: "CANCELLED" },
  ],
  CONFIRMED: [
    { label: "Mark Completed", next: "COMPLETED" },
    { label: "Cancel Booking", next: "CANCELLED" },
  ],
  COMPLETED: [],
  CANCELLED: [],
};

export function StatusActions({ bookingId, status }: { bookingId: string; status: string }) {
  const [isPending, startTransition] = useTransition();
  const options = TRANSITIONS[status] ?? [];

  if (options.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.next}
          disabled={isPending}
          onClick={() => startTransition(() => updateBookingStatus(bookingId, option.next))}
          className="rounded-lg border border-border-strong px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-page disabled:opacity-60"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
