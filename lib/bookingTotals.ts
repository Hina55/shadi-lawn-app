import type { Decimal } from "@prisma/client/runtime/library";

type Money = Decimal | number | string;

function toNumber(value: Money): number {
  return typeof value === "object" ? Number(value.toString()) : Number(value);
}

export function calculateTotals(
  baseAmount: Money,
  extraCharges: { amount: Money }[],
  payments: { amount: Money }[]
) {
  const extrasTotal = extraCharges.reduce((sum, charge) => sum + toNumber(charge.amount), 0);
  const totalAmount = toNumber(baseAmount) + extrasTotal;
  const paidAmount = payments.reduce((sum, payment) => sum + toNumber(payment.amount), 0);
  const remainingAmount = Math.max(totalAmount - paidAmount, 0);

  let paymentStatus: "UNPAID" | "PARTIALLY_PAID" | "PAID" = "UNPAID";
  if (paidAmount >= totalAmount && totalAmount > 0) paymentStatus = "PAID";
  else if (paidAmount > 0) paymentStatus = "PARTIALLY_PAID";

  return { extrasTotal, totalAmount, paidAmount, remainingAmount, paymentStatus };
}

export function rangesOverlap(startA: Date, endA: Date, startB: Date, endB: Date): boolean {
  return startA < endB && startB < endA;
}

export function formatPKR(amount: Money): string {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(toNumber(amount));
}
