import { prisma } from "@/lib/prisma";
import { calculateTotals, formatPKR } from "@/lib/bookingTotals";
import { format } from "date-fns";
import { StatusBadge, bookingStatusBadge } from "@/components/ui/badge";

export default async function AdminBookingsPage() {
  const bookings = await prisma.booking.findMany({
    include: {
      hall: true,
      customer: true,
      owner: { include: { hallOwnerProfile: true } },
      extraCharges: true,
      payments: true,
    },
    orderBy: { eventDate: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">All Bookings</h1>
        <p className="text-sm text-ink-muted">Every booking across every hall owner.</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead>
            <tr className="text-left text-ink-muted">
              <th className="px-5 py-3 font-medium">Date</th>
              <th className="px-5 py-3 font-medium">Hall Owner</th>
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
                <tr key={booking.id} className="hover:bg-page">
                  <td className="px-5 py-3 text-ink-secondary">{format(booking.eventDate, "dd MMM yyyy")}</td>
                  <td className="px-5 py-3 text-ink-secondary">{booking.owner.hallOwnerProfile?.businessName}</td>
                  <td className="px-5 py-3 text-ink-primary">{booking.hall.name}</td>
                  <td className="px-5 py-3 text-ink-secondary">{booking.customer.name}</td>
                  <td className="px-5 py-3">
                    <StatusBadge {...badge} />
                  </td>
                  <td className="px-5 py-3 text-right text-ink-primary">{formatPKR(totals.totalAmount)}</td>
                  <td className="px-5 py-3 text-right text-ink-secondary">{formatPKR(totals.remainingAmount)}</td>
                </tr>
              );
            })}
            {bookings.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-ink-muted">
                  No bookings yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
