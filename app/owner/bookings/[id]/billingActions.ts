"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireHallOwner } from "@/lib/session";
import { extraChargeSchema, paymentSchema } from "@/lib/validation/booking";
import { calculateTotals } from "@/lib/bookingTotals";
import { claimNextInvoiceNumber, type InvoiceSnapshot } from "@/lib/invoice";

async function loadOwnedBooking(bookingId: string, ownerId: string) {
  return prisma.booking.findFirst({
    where: { id: bookingId, ownerId },
    include: { hall: true, customer: true, extraCharges: true, payments: true },
  });
}

export async function addExtraCharge(_prevState: string | undefined, formData: FormData) {
  const session = await requireHallOwner();

  const parsed = extraChargeSchema.safeParse({
    bookingId: formData.get("bookingId"),
    category: formData.get("category"),
    label: formData.get("label"),
    quantity: formData.get("quantity") || 1,
    unitPrice: formData.get("unitPrice"),
  });
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Invalid input";

  const booking = await prisma.booking.findFirst({ where: { id: parsed.data.bookingId, ownerId: session.user.id } });
  if (!booking) return "Booking not found.";

  await prisma.extraCharge.create({
    data: {
      bookingId: parsed.data.bookingId,
      category: parsed.data.category,
      label: parsed.data.label,
      quantity: parsed.data.quantity,
      unitPrice: parsed.data.unitPrice,
      amount: parsed.data.quantity * parsed.data.unitPrice,
    },
  });

  revalidatePath(`/owner/bookings/${parsed.data.bookingId}`);
}

export async function deleteExtraCharge(chargeId: string, bookingId: string) {
  const session = await requireHallOwner();

  const charge = await prisma.extraCharge.findFirst({
    where: { id: chargeId, booking: { ownerId: session.user.id } },
  });
  if (!charge) return;

  await prisma.extraCharge.delete({ where: { id: chargeId } });
  revalidatePath(`/owner/bookings/${bookingId}`);
}

export async function addPayment(_prevState: string | undefined, formData: FormData) {
  const session = await requireHallOwner();

  const parsed = paymentSchema.safeParse({
    bookingId: formData.get("bookingId"),
    amount: formData.get("amount"),
    method: formData.get("method"),
    type: formData.get("type"),
    paidAt: formData.get("paidAt"),
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Invalid input";

  const booking = await loadOwnedBooking(parsed.data.bookingId, session.user.id);
  if (!booking) return "Booking not found.";

  const totals = calculateTotals(booking.baseAmount, booking.extraCharges, booking.payments);
  if (parsed.data.amount > totals.remainingAmount) {
    return `Amount exceeds the remaining balance (${totals.remainingAmount.toLocaleString()} left).`;
  }

  await prisma.payment.create({
    data: {
      bookingId: parsed.data.bookingId,
      amount: parsed.data.amount,
      method: parsed.data.method,
      type: parsed.data.type,
      paidAt: new Date(`${parsed.data.paidAt}T00:00:00`),
      notes: parsed.data.notes,
      recordedById: session.user.id,
    },
  });

  revalidatePath(`/owner/bookings/${parsed.data.bookingId}`);
}

export async function deletePayment(paymentId: string, bookingId: string) {
  const session = await requireHallOwner();

  const payment = await prisma.payment.findFirst({
    where: { id: paymentId, booking: { ownerId: session.user.id } },
  });
  if (!payment) return;

  await prisma.payment.delete({ where: { id: paymentId } });
  revalidatePath(`/owner/bookings/${bookingId}`);
}

export async function generateInvoice(bookingId: string) {
  const session = await requireHallOwner();

  const booking = await loadOwnedBooking(bookingId, session.user.id);
  if (!booking) return;

  const totals = calculateTotals(booking.baseAmount, booking.extraCharges, booking.payments);

  const snapshot: InvoiceSnapshot = {
    business: {
      name: "",
      city: null,
      address: null,
      phone: null,
    },
    hall: {
      name: booking.hall.name,
      address: booking.hall.address,
      city: booking.hall.city,
    },
    customer: {
      name: booking.customer.name,
      phone: booking.customer.phone,
      email: booking.customer.email,
      address: booking.customer.address,
    },
    event: {
      type: booking.eventType,
      date: booking.eventDate.toISOString(),
      startTime: booking.startTime.toISOString(),
      endTime: booking.endTime.toISOString(),
      guestCount: booking.guestCount,
      tableCount: booking.tableCount,
    },
    baseAmount: Number(booking.baseAmount),
    extraCharges: booking.extraCharges.map((c) => ({
      category: c.category,
      label: c.label,
      quantity: c.quantity,
      unitPrice: Number(c.unitPrice),
      amount: Number(c.amount),
    })),
    payments: booking.payments.map((p) => ({
      amount: Number(p.amount),
      method: p.method,
      type: p.type,
      paidAt: p.paidAt.toISOString(),
    })),
    extrasTotal: totals.extrasTotal,
    totalAmount: totals.totalAmount,
    paidAmount: totals.paidAmount,
    remainingAmount: totals.remainingAmount,
  };

  await prisma.$transaction(async (tx) => {
    const profile = await tx.hallOwnerProfile.findUniqueOrThrow({ where: { userId: session.user.id } });
    snapshot.business = {
      name: profile.businessName,
      city: profile.city,
      address: profile.address,
      phone: profile.contactPhone,
    };

    const existing = await tx.invoice.findUnique({ where: { bookingId } });

    if (existing) {
      await tx.invoice.update({
        where: { bookingId },
        data: { totalsSnapshot: snapshot, issuedAt: new Date() },
      });
    } else {
      const invoiceNumber = await claimNextInvoiceNumber(tx, session.user.id);
      await tx.invoice.create({
        data: { bookingId, invoiceNumber, totalsSnapshot: snapshot },
      });
    }
  });

  revalidatePath(`/owner/bookings/${bookingId}`);
}
