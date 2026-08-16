import Link from "next/link";
import { addMonths, endOfMonth, format, startOfMonth } from "date-fns";
import { Building2, Users, CalendarClock, Wallet } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPKR } from "@/lib/bookingTotals";
import { StatTile } from "@/components/ui/statTile";
import { TrendBarChart } from "@/components/charts/trendBarChart";
import { StatusBreakdown, type StatusBreakdownRow } from "@/components/charts/statusBreakdown";
import { StatusBadge, bookingStatusBadge, activeStatusBadge } from "@/components/ui/badge";

const STATUS_ORDER = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;

export default async function AdminDashboard() {
  const now = new Date();
  const rangeStart = startOfMonth(now);
  const rangeEnd = endOfMonth(addMonths(now, 5));

  const [
    ownerCount,
    hallCount,
    bookingCount,
    confirmedValue,
    demandBookings,
    statusCounts,
    recentOwners,
    upcomingBookings,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "HALL_OWNER" } }),
    prisma.hall.count(),
    prisma.booking.count(),
    prisma.booking.aggregate({
      where: { status: { in: ["CONFIRMED", "COMPLETED"] } },
      _sum: { baseAmount: true },
    }),
    prisma.booking.findMany({
      where: { status: { not: "CANCELLED" }, eventDate: { gte: rangeStart, lte: rangeEnd } },
      select: { eventDate: true },
    }),
    prisma.booking.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.user.findMany({
      where: { role: "HALL_OWNER" },
      include: { hallOwnerProfile: true, halls: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.booking.findMany({
      where: { eventDate: { gte: now }, status: { not: "CANCELLED" } },
      include: { hall: true, customer: true, owner: { include: { hallOwnerProfile: true } } },
      orderBy: { eventDate: "asc" },
      take: 6,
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
        <h1 className="text-xl font-semibold text-ink-primary">Platform Dashboard</h1>
        <p className="text-sm text-ink-muted">Overview across every hall owner on the platform.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Hall Owners" value={String(ownerCount)} icon={Users} />
        <StatTile label="Halls" value={String(hallCount)} icon={Building2} />
        <StatTile label="Total Bookings" value={String(bookingCount)} icon={CalendarClock} />
        <StatTile
          label="Confirmed Booking Value"
          value={formatPKR(confirmedValue._sum.baseAmount ?? 0)}
          icon={Wallet}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm xl:col-span-2">
          <h2 className="text-sm font-semibold text-ink-primary">Platform Booking Demand</h2>
          <p className="text-xs text-ink-muted">Confirmed &amp; pending bookings by event month, next 6 months.</p>
          <div className="mt-2">
            <TrendBarChart data={monthBuckets} unit="booking" />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-ink-primary">Bookings by Status</h2>
          <p className="text-xs text-ink-muted">All-time, across every owner.</p>
          <div className="mt-4">
            <StatusBreakdown rows={statusRows} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface shadow-sm">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <h2 className="text-sm font-semibold text-ink-primary">Recent Hall Owners</h2>
            <Link href="/admin/owners" className="text-sm text-accent-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="text-left text-ink-muted">
                  <th className="px-5 py-2 font-medium">Business</th>
                  <th className="px-5 py-2 font-medium">Halls</th>
                  <th className="px-5 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentOwners.map((owner) => {
                  const badge = activeStatusBadge(owner.status);
                  return (
                    <tr key={owner.id} className="hover:bg-page">
                      <td className="px-5 py-3">
                        <Link href={`/admin/owners/${owner.id}/edit`} className="block">
                          <p className="text-ink-primary">{owner.hallOwnerProfile?.businessName}</p>
                          <p className="text-xs text-ink-muted">{owner.name}</p>
                        </Link>
                      </td>
                      <td className="px-5 py-3 text-ink-secondary">{owner.halls.length}</td>
                      <td className="px-5 py-3">
                        <StatusBadge {...badge} />
                      </td>
                    </tr>
                  );
                })}
                {recentOwners.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-ink-muted">
                      No hall owners yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface shadow-sm">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <h2 className="text-sm font-semibold text-ink-primary">Upcoming Bookings</h2>
            <Link href="/admin/bookings" className="text-sm text-accent-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="text-left text-ink-muted">
                  <th className="px-5 py-2 font-medium">Date</th>
                  <th className="px-5 py-2 font-medium">Hall Owner</th>
                  <th className="px-5 py-2 font-medium">Hall</th>
                  <th className="px-5 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {upcomingBookings.map((booking) => {
                  const badge = bookingStatusBadge(booking.status);
                  return (
                    <tr key={booking.id} className="hover:bg-page">
                      <td className="px-5 py-3 text-ink-secondary">{format(booking.eventDate, "dd MMM yyyy")}</td>
                      <td className="px-5 py-3 text-ink-primary">{booking.owner.hallOwnerProfile?.businessName}</td>
                      <td className="px-5 py-3 text-ink-secondary">{booking.hall.name}</td>
                      <td className="px-5 py-3">
                        <StatusBadge {...badge} />
                      </td>
                    </tr>
                  );
                })}
                {upcomingBookings.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-ink-muted">
                      No upcoming bookings.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
