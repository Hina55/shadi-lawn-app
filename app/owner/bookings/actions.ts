"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireHallOwner } from "@/lib/session";
import { bookingSchema } from "@/lib/validation/booking";
import { rangesOverlap } from "@/lib/bookingTotals";

function readBookingForm(formData: FormData) {
  return bookingSchema.safeParse({
    hallId: formData.get("hallId"),
    customerId: formData.get("customerId"),
    eventType: formData.get("eventType"),
    eventDate: formData.get("eventDate"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    guestCount: formData.get("guestCount"),
    tableCount: formData.get("tableCount") || 0,
    baseAmount: formData.get("baseAmount"),
    notes: formData.get("notes") || undefined,
  });
}

async function assertNoConflict(
  ownerId: string,
  hallId: string,
  eventDate: string,
  startTime: string,
  endTime: string,
  excludeBookingId?: string
) {
  const newStart = new Date(`${eventDate}T${startTime}`);
  const newEnd = new Date(`${eventDate}T${endTime}`);
  const dayStart = new Date(`${eventDate}T00:00:00`);
  const dayEnd = new Date(`${eventDate}T23:59:59`);

  const sameDayBookings = await prisma.booking.findMany({
    where: {
      ownerId,
      hallId,
      status: { not: "CANCELLED" },
      eventDate: { gte: dayStart, lte: dayEnd },
      ...(excludeBookingId ? { NOT: { id: excludeBookingId } } : {}),
    },
  });

  const hasConflict = sameDayBookings.some((booking) =>
    rangesOverlap(newStart, newEnd, booking.startTime, booking.endTime)
  );

  return hasConflict;
}

export async function createBooking(_prevState: string | undefined, formData: FormData) {
  const session = await requireHallOwner();
  const parsed = readBookingForm(formData);
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Invalid input";

  const hall = await prisma.hall.findFirst({ where: { id: parsed.data.hallId, ownerId: session.user.id } });
  if (!hall) return "Hall not found.";

  const customer = await prisma.customer.findFirst({ where: { id: parsed.data.customerId, ownerId: session.user.id } });
  if (!customer) return "Customer not found.";

  const hasConflict = await assertNoConflict(
    session.user.id,
    parsed.data.hallId,
    parsed.data.eventDate,
    parsed.data.startTime,
    parsed.data.endTime
  );
  if (hasConflict) return "This hall is already booked during the selected time range on this date.";

  await prisma.booking.create({
    data: {
      ownerId: session.user.id,
      hallId: parsed.data.hallId,
      customerId: parsed.data.customerId,
      eventType: parsed.data.eventType,
      eventDate: new Date(`${parsed.data.eventDate}T00:00:00`),
      startTime: new Date(`${parsed.data.eventDate}T${parsed.data.startTime}`),
      endTime: new Date(`${parsed.data.eventDate}T${parsed.data.endTime}`),
      guestCount: parsed.data.guestCount,
      tableCount: parsed.data.tableCount,
      baseAmount: parsed.data.baseAmount,
      notes: parsed.data.notes,
      status: "PENDING",
    },
  });

  revalidatePath("/owner/bookings");
  redirect("/owner/bookings");
}

export async function updateBooking(_prevState: string | undefined, formData: FormData) {
  const session = await requireHallOwner();
  const id = formData.get("id") as string;
  const parsed = readBookingForm(formData);
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Invalid input";

  const existing = await prisma.booking.findFirst({ where: { id, ownerId: session.user.id } });
  if (!existing) return "Booking not found.";

  const hall = await prisma.hall.findFirst({ where: { id: parsed.data.hallId, ownerId: session.user.id } });
  if (!hall) return "Hall not found.";

  const customer = await prisma.customer.findFirst({ where: { id: parsed.data.customerId, ownerId: session.user.id } });
  if (!customer) return "Customer not found.";

  const hasConflict = await assertNoConflict(
    session.user.id,
    parsed.data.hallId,
    parsed.data.eventDate,
    parsed.data.startTime,
    parsed.data.endTime,
    id
  );
  if (hasConflict) return "This hall is already booked during the selected time range on this date.";

  await prisma.booking.update({
    where: { id },
    data: {
      hallId: parsed.data.hallId,
      customerId: parsed.data.customerId,
      eventType: parsed.data.eventType,
      eventDate: new Date(`${parsed.data.eventDate}T00:00:00`),
      startTime: new Date(`${parsed.data.eventDate}T${parsed.data.startTime}`),
      endTime: new Date(`${parsed.data.eventDate}T${parsed.data.endTime}`),
      guestCount: parsed.data.guestCount,
      tableCount: parsed.data.tableCount,
      baseAmount: parsed.data.baseAmount,
      notes: parsed.data.notes,
    },
  });

  revalidatePath("/owner/bookings");
  revalidatePath(`/owner/bookings/${id}`);
  redirect(`/owner/bookings/${id}`);
}

export async function updateBookingStatus(bookingId: string, status: "CONFIRMED" | "COMPLETED" | "CANCELLED") {
  const session = await requireHallOwner();

  const existing = await prisma.booking.findFirst({ where: { id: bookingId, ownerId: session.user.id } });
  if (!existing) return;

  await prisma.booking.update({ where: { id: bookingId }, data: { status } });

  revalidatePath("/owner/bookings");
  revalidatePath(`/owner/bookings/${bookingId}`);
}
