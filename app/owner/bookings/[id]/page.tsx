import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateTotals, formatPKR } from "@/lib/bookingTotals";
import { StatusBadge, bookingStatusBadge, paymentStatusBadge } from "@/components/ui/badge";
import { StatusActions } from "./statusActions";
import { ExtraChargesSection } from "./extraChargesSection";
import { PaymentsSection } from "./paymentsSection";
import { InvoiceSection } from "./invoiceSection";

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();

  const booking = await prisma.booking.findFirst({
    where: { id, ownerId: session!.user.id },
    include: { hall: true, customer: true, extraCharges: true, payments: true, invoice: true },
  });

  if (!booking) notFound();

  const totals = calculateTotals(booking.baseAmount, booking.extraCharges, booking.payments);
  const statusBadge = bookingStatusBadge(booking.status);
  const payBadge = paymentStatusBadge(totals.paymentStatus);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/owner/bookings" className="text-sm text-ink-muted hover:text-accent-600">
            &larr; Back to Bookings
          </Link>
          <h1 className="mt-2 text-xl font-semibold text-ink-primary">
            {booking.hall.name} &middot; {booking.customer.name}
          </h1>
          <p className="text-sm text-ink-muted">
            {format(booking.eventDate, "dd MMM yyyy")} &middot; {format(booking.startTime, "hh:mm a")} - {format(booking.endTime, "hh:mm a")}
          </p>
        </div>
        <Link
          href={`/owner/bookings/${booking.id}/edit`}
          className="rounded-lg border border-border-strong px-4 py-2 text-sm font-medium text-ink-secondary hover:bg-page"
        >
          Edit Booking
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-ink-primary">Event Details</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-muted">Event Type</dt>
              <dd className="text-ink-primary">{booking.eventType}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-ink-muted">Status</dt>
              <dd>
                <StatusBadge {...statusBadge} />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Guests</dt>
              <dd className="text-ink-primary">{booking.guestCount}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Tables</dt>
              <dd className="text-ink-primary">{booking.tableCount}</dd>
            </div>
            {booking.notes && (
              <div className="pt-2">
                <dt className="text-ink-muted">Notes</dt>
                <dd className="mt-1 text-ink-primary">{booking.notes}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-primary">Billing Summary</h2>
            <StatusBadge {...payBadge} />
          </div>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-muted">Base Amount</dt>
              <dd className="text-ink-primary">{formatPKR(booking.baseAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Extra Charges</dt>
              <dd className="text-ink-primary">{formatPKR(totals.extrasTotal)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-medium">
              <dt className="text-ink-secondary">Total</dt>
              <dd className="text-ink-primary">{formatPKR(totals.totalAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Paid</dt>
              <dd className="text-good">{formatPKR(totals.paidAmount)}</dd>
            </div>
            <div className="flex justify-between font-medium">
              <dt className="text-ink-secondary">Remaining</dt>
              <dd className="text-critical">{formatPKR(totals.remainingAmount)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ExtraChargesSection
          bookingId={booking.id}
          charges={booking.extraCharges.map((c) => ({
            id: c.id,
            category: c.category,
            label: c.label,
            quantity: c.quantity,
            unitPrice: c.unitPrice.toString(),
            amount: c.amount.toString(),
          }))}
        />
        <PaymentsSection
          bookingId={booking.id}
          remainingAmount={totals.remainingAmount}
          payments={booking.payments.map((p) => ({
            id: p.id,
            amount: p.amount.toString(),
            method: p.method,
            type: p.type,
            paidAt: p.paidAt.toISOString(),
          }))}
        />
      </div>

      <InvoiceSection
        bookingId={booking.id}
        invoice={
          booking.invoice
            ? { invoiceNumber: booking.invoice.invoiceNumber, issuedAt: booking.invoice.issuedAt.toISOString() }
            : null
        }
      />

      <StatusActions bookingId={booking.id} status={booking.status} />
    </div>
  );
}
