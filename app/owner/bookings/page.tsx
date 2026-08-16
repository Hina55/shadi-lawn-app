import Link from "next/link";
import { format } from "date-fns";
import { Plus, Search } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateTotals, formatPKR } from "@/lib/bookingTotals";
import { StatusBadge, bookingStatusBadge } from "@/components/ui/badge";
import type { Prisma } from "@prisma/client";

const STATUS_OPTIONS = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; hallId?: string; status?: string; from?: string; to?: string }>;
}) {
  const session = await auth();
  const ownerId = session!.user.id;
  const { q, hallId, status, from, to } = await searchParams;

  const halls = await prisma.hall.findMany({ where: { ownerId }, select: { id: true, name: true }, orderBy: { name: "asc" } });

  const where: Prisma.BookingWhereInput = {
    ownerId,
    ...(hallId ? { hallId } : {}),
    ...(status ? { status: status as (typeof STATUS_OPTIONS)[number] } : {}),
    ...(from || to
      ? {
          eventDate: {
            ...(from ? { gte: new Date(`${from}T00:00:00`) } : {}),
            ...(to ? { lte: new Date(`${to}T23:59:59`) } : {}),
          },
        }
      : {}),
    ...(q
      ? {
          OR: [
            { customer: { name: { contains: q, mode: "insensitive" } } },
            { hall: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const bookings = await prisma.booking.findMany({
    where,
    include: { hall: true, customer: true, extraCharges: true, payments: true },
    orderBy: { eventDate: "desc" },
    take: 100,
  });

  const selectClass =
    "rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-ink-primary focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Bookings</h1>
          <p className="text-sm text-ink-muted">Every event booked across your halls.</p>
        </div>
        <Link
          href="/owner/bookings/new"
          className="flex items-center gap-1.5 rounded-lg bg-accent-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent-600"
        >
          <Plus className="h-4 w-4" />
          New Booking
        </Link>
      </div>

      <form className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search customer or hall..."
            className="w-full rounded-lg border border-border-strong bg-surface py-2 pl-9 pr-3 text-sm text-ink-primary focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
          />
        </div>
        <select name="hallId" defaultValue={hallId ?? ""} className={selectClass}>
          <option value="">All halls</option>
          {halls.map((hall) => (
            <option key={hall.id} value={hall.id}>
              {hall.name}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status ?? ""} className={selectClass}>
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input type="date" name="from" defaultValue={from} className={selectClass} />
        <input type="date" name="to" defaultValue={to} className={selectClass} />
        <button
          type="submit"
          className="col-span-full rounded-lg border border-border-strong px-4 py-2 text-sm font-medium text-ink-secondary hover:bg-page sm:col-span-1"
        >
          Apply Filters
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead>
            <tr className="text-left text-ink-muted">
              <th className="px-5 py-3 font-medium">Date</th>
              <th className="px-5 py-3 font-medium">Hall</th>
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Total</th>
              <th className="px-5 py-3 text-right font-medium">Remaining</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {bookings.map((booking) => {
              const totals = calculateTotals(booking.baseAmount, booking.extraCharges, booking.payments);
              const badge = bookingStatusBadge(booking.status);
              return (
                <tr key={booking.id} className="cursor-pointer hover:bg-page">
                  <td className="px-5 py-3">
                    <Link href={`/owner/bookings/${booking.id}`} className="block text-ink-secondary">
                      {format(booking.eventDate, "dd MMM yyyy")}
                    </Link>
                  </td>
                  <td className="px-5 py-3">
                    <Link href={`/owner/bookings/${booking.id}`} className="block text-ink-primary">
                      {booking.hall.name}
                    </Link>
                  </td>
                  <td className="px-5 py-3">
                    <Link href={`/owner/bookings/${booking.id}`} className="block text-ink-secondary">
                      {booking.customer.name}
                    </Link>
                  </td>
                  <td className="px-5 py-3">
                    <Link href={`/owner/bookings/${booking.id}`} className="block">
                      <StatusBadge {...badge} />
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-right text-ink-primary">{formatPKR(totals.totalAmount)}</td>
                  <td className="px-5 py-3 text-right text-ink-secondary">{formatPKR(totals.remainingAmount)}</td>
                </tr>
              );
            })}
            {bookings.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-ink-muted">
                  No bookings match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
