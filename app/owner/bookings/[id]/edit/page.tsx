import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateBooking } from "../../actions";
import { BookingForm } from "../../bookingForm";

export default async function EditBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const ownerId = session!.user.id;

  const [booking, halls, customers] = await Promise.all([
    prisma.booking.findFirst({ where: { id, ownerId } }),
    prisma.hall.findMany({
      where: { ownerId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.customer.findMany({
      where: { ownerId },
      select: { id: true, name: true, phone: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!booking) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href={`/owner/bookings/${booking.id}`} className="text-sm text-ink-muted hover:text-accent-600">
          &larr; Back to Booking
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-ink-primary">Edit Booking</h1>
      </div>

      <BookingForm
        action={updateBooking}
        halls={halls}
        customers={customers}
        booking={{
          id: booking.id,
          hallId: booking.hallId,
          customerId: booking.customerId,
          eventType: booking.eventType,
          eventDate: format(booking.eventDate, "yyyy-MM-dd"),
          startTime: format(booking.startTime, "HH:mm"),
          endTime: format(booking.endTime, "HH:mm"),
          guestCount: booking.guestCount,
          tableCount: booking.tableCount,
          baseAmount: booking.baseAmount.toString(),
          notes: booking.notes,
        }}
      />
    </div>
  );
}
