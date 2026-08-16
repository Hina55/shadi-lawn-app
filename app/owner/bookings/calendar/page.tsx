import Link from "next/link";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export default async function BookingsCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const session = await auth();
  const ownerId = session!.user.id;
  const { month } = await searchParams;

  const anchorDate = month ? new Date(`${month}-01T00:00:00`) : new Date();
  const monthStart = startOfMonth(anchorDate);
  const monthEnd = endOfMonth(anchorDate);
  const gridStart = startOfWeek(monthStart);
  const gridEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const bookings = await prisma.booking.findMany({
    where: {
      ownerId,
      status: { not: "CANCELLED" },
      eventDate: { gte: gridStart, lte: gridEnd },
    },
    include: { hall: true, customer: true },
    orderBy: { startTime: "asc" },
  });

  const bookingsByDay = new Map<string, typeof bookings>();
  for (const booking of bookings) {
    const key = format(booking.eventDate, "yyyy-MM-dd");
    bookingsByDay.set(key, [...(bookingsByDay.get(key) ?? []), booking]);
  }

  const prevMonth = format(subMonths(monthStart, 1), "yyyy-MM");
  const nextMonth = format(addMonths(monthStart, 1), "yyyy-MM");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">{format(monthStart, "MMMM yyyy")}</h1>
          <p className="text-sm text-ink-muted">Tap any event to view its booking.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/owner/bookings/calendar?month=${prevMonth}`}
            className="rounded-lg border border-border-strong px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-page"
          >
            &larr; Prev
          </Link>
          <Link
            href={`/owner/bookings/calendar?month=${nextMonth}`}
            className="rounded-lg border border-border-strong px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-page"
          >
            Next &rarr;
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-2xl border border-border bg-border text-xs shadow-sm">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="bg-page px-2 py-2 text-center font-medium text-ink-muted">
            {day}
          </div>
        ))}
        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const dayBookings = bookingsByDay.get(key) ?? [];
          return (
            <div
              key={key}
              className={cn(
                "min-h-[100px] bg-surface p-2 align-top",
                !isSameMonth(day, monthStart) && "bg-page text-ink-muted"
              )}
            >
              <p className={cn("text-xs font-medium", isToday(day) && "text-ink-primary")}>
                {isToday(day) ? <span className="rounded-full bg-accent-500 px-1.5 py-0.5 text-white">{format(day, "d")}</span> : format(day, "d")}
              </p>
              <div className="mt-1 space-y-1">
                {dayBookings.map((booking) => (
                  <Link
                    key={booking.id}
                    href={`/owner/bookings/${booking.id}`}
                    className="block truncate rounded bg-accent-500/10 px-1.5 py-0.5 text-[11px] text-accent-700 hover:bg-accent-500/20"
                    title={`${booking.hall.name} · ${booking.customer.name} · ${format(booking.startTime, "hh:mm a")}-${format(booking.endTime, "hh:mm a")}`}
                  >
                    {format(booking.startTime, "hh:mm a")} {booking.hall.name}
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
