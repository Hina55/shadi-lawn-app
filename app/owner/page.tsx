import Link from "next/link";
import { addMonths, endOfMonth, format, startOfMonth } from "date-fns";
import { Building2, Users, CalendarClock, Wallet } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateTotals, formatPKR } from "@/lib/bookingTotals";
import { StatTile } from "@/components/ui/statTile";
import { TrendBarChart } from "@/components/charts/trendBarChart";
import { StatusBreakdown, type StatusBreakdownRow } from "@/components/charts/statusBreakdown";
import { StatusBadge, bookingStatusBadge } from "@/components/ui/badge";

const STATUS_ORDER = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;

export default async function OwnerDashboard() {
  const session = await auth();
  const ownerId = session!.user.id;

  const now = new Date();
  const rangeStart = startOfMonth(now);
  const rangeEnd = endOfMonth(addMonths(now, 5));

  const [
    hallCount,
    customerCount,
    upcomingBookings,
    demandBookings,
    statusCounts,
    confirmedValue,
  ] = await Promise.all([
    prisma.hall.count({ where: { ownerId } }),
    prisma.customer.count({ where: { ownerId } }),
    prisma.booking.findMany({
      where: { ownerId, eventDate: { gte: now }, status: { not: "CANCELLED" } },
      include: { hall: true, customer: true, extraCharges: true, payments: true },
      orderBy: { eventDate: "asc" },
      take: 6,
    }),
    prisma.booking.findMany({
      where: { ownerId, status: { not: "CANCELLED" }, eventDate: { gte: rangeStart, lte: rangeEnd } },
      select: { eventDate: true },
    }),
    prisma.booking.groupBy({ by: ["status"], where: { ownerId }, _count: { _all: true } }),
    prisma.booking.aggregate({
      where: { ownerId, status: { in: ["CONFIRMED", "COMPLETED"] } },
      _sum: { baseAmount: true },
    }),
  ]);

  const monthBuckets = Array.from({ length: 6 }, (_, i) => {
    const monthDate = addMonths(rangeStart, i);
    return { key: format(monthDate, "yyyy-MM"), label: format(monthDate, "MMM"), value: 0 };
  });
  for (const booking of demandBookings) {
    const key = format(booking.eventDate, "yyyy-MM");
    const bucket = monthBuckets.find((m) => m.key === key);
    if (bucket) bucket.value += 1;
  }

  const countByStatus = new Map(statusCounts.map((row) => [row.status, row._count._all]));
  const statusRows: StatusBreakdownRow[] = STATUS_ORDER.map((status) => {
    const badge = bookingStatusBadge(status);
    return { label: badge.label, count: countByStatus.get(status) ?? 0, tone: badge.tone, icon: badge.icon };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">Dashboard</h1>
        <p className="text-sm text-ink-muted">Overview of your halls, bookings, and upcoming events.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Halls" value={String(hallCount)} icon={Building2} />
        <StatTile label="Customers" value={String(customerCount)} icon={Users} />
        <StatTile label="Upcoming Bookings" value={String(upcomingBookings.length)} icon={CalendarClock} />
        <StatTile
          label="Confirmed Booking Value"
          value={formatPKR(confirmedValue._sum.baseAmount ?? 0)}
          icon={Wallet}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm xl:col-span-2">
          <h2 className="text-sm font-semibold text-ink-primary">Upcoming Booking Demand</h2>
          <p className="text-xs text-ink-muted">Confirmed &amp; pending bookings by event month, next 6 months.</p>
          <div className="mt-2">
            <TrendBarChart data={monthBuckets} unit="booking" />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-ink-primary">Bookings by Status</h2>
          <p className="text-xs text-ink-muted">All-time, across every hall.</p>
          <div className="mt-4">
            <StatusBreakdown rows={statusRows} />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h2 className="text-sm font-semibold text-ink-primary">Upcoming Bookings</h2>
          <Link href="/owner/bookings" className="text-sm text-accent-600 hover:underline">
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="text-left text-ink-muted">
                <th className="px-5 py-2 font-medium">Date</th>
                <th className="px-5 py-2 font-medium">Hall</th>
                <th className="px-5 py-2 font-medium">Customer</th>
                <th className="px-5 py-2 font-medium">Status</th>
                <th className="px-5 py-2 text-right font-medium">Remaining</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {upcomingBookings.map((booking) => {
                const totals = calculateTotals(booking.baseAmount, booking.extraCharges, booking.payments);
                const badge = bookingStatusBadge(booking.status);
                return (
                  <tr key={booking.id} className="hover:bg-page">
                    <td className="px-5 py-3 text-ink-secondary">
                      <Link href={`/owner/bookings/${booking.id}`} className="block">
                        {format(booking.eventDate, "dd MMM yyyy")}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-ink-primary">
                      <Link href={`/owner/bookings/${booking.id}`} className="block">
                        {booking.hall.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-ink-secondary">{booking.customer.name}</td>
                    <td className="px-5 py-3">
                      <StatusBadge {...badge} />
                    </td>
                    <td className="px-5 py-3 text-right text-ink-primary">{formatPKR(totals.remainingAmount)}</td>
                  </tr>
                );
              })}
              {upcomingBookings.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-ink-muted">
                    No upcoming bookings.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
