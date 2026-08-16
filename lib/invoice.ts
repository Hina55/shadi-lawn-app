import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export type InvoiceSnapshotExtraCharge = {
  category: string;
  label: string;
  quantity: number;
  unitPrice: number;
  amount: number;
};

export type InvoiceSnapshotPayment = {
  amount: number;
  method: string;
  type: string;
  paidAt: string;
};

export type InvoiceSnapshot = {
  business: {
    name: string;
    city: string | null;
    address: string | null;
    phone: string | null;
  };
  hall: {
    name: string;
    address: string | null;
    city: string | null;
  };
  customer: {
    name: string;
    phone: string;
    email: string | null;
    address: string | null;
  };
  event: {
    type: string;
    date: string;
    startTime: string;
    endTime: string;
    guestCount: number;
    tableCount: number;
  };
  baseAmount: number;
  extraCharges: InvoiceSnapshotExtraCharge[];
  payments: InvoiceSnapshotPayment[];
  extrasTotal: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
};

export function deriveInvoicePrefix(businessName: string): string {
  const letters = businessName.toUpperCase().replace(/[^A-Z]/g, "");
  return (letters.slice(0, 3) || "INV").padEnd(3, "X");
}

/**
 * Atomically claims the next invoice number for an owner, deriving a prefix
 * from the business name if none was explicitly set.
 */
export async function claimNextInvoiceNumber(tx: Prisma.TransactionClient, ownerId: string): Promise<string> {
  const profile = await tx.hallOwnerProfile.findUniqueOrThrow({ where: { userId: ownerId } });
  const prefix = profile.invoicePrefix?.trim() || deriveInvoicePrefix(profile.businessName);
  const updated = await tx.hallOwnerProfile.update({
    where: { userId: ownerId },
    data: { invoiceCounter: { increment: 1 } },
  });
  return `${prefix}-${String(updated.invoiceCounter).padStart(6, "0")}`;
}

export async function getInvoiceForDownload(bookingId: string, ownerId: string) {
  return prisma.invoice.findFirst({
    where: { bookingId, booking: { ownerId } },
  });
}
