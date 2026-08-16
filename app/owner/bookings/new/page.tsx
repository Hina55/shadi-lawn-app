import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createBooking } from "../actions";
import { BookingForm } from "../bookingForm";

export default async function NewBookingPage() {
  const session = await auth();
  const ownerId = session!.user.id;

  const [halls, customers] = await Promise.all([
    prisma.hall.findMany({
      where: { ownerId, status: "ACTIVE" },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.customer.findMany({
      where: { ownerId },
      select: { id: true, name: true, phone: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/owner/bookings" className="text-sm text-ink-muted hover:text-accent-600">
          &larr; Back to Bookings
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-ink-primary">New Booking</h1>
      </div>

      {halls.length === 0 ? (
        <p className="rounded-lg bg-warning/15 px-4 py-3 text-sm text-warning-ink">
          Add a hall before creating a booking.{" "}
          <Link href="/owner/halls/new" className="font-medium underline">
            Add a hall
          </Link>
        </p>
      ) : customers.length === 0 ? (
        <p className="rounded-lg bg-warning/15 px-4 py-3 text-sm text-warning-ink">
          Add a customer before creating a booking.{" "}
          <Link href="/owner/customers/new" className="font-medium underline">
            Add a customer
          </Link>
        </p>
      ) : (
        <BookingForm action={createBooking} halls={halls} customers={customers} />
      )}
    </div>
  );
}
