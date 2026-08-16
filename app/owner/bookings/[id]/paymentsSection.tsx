"use client";

import { useActionState, useTransition } from "react";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { addPayment, deletePayment } from "./billingActions";
import { SelectField, TextField, FormError, SubmitButton } from "@/components/ui/field";
import { formatPKR } from "@/lib/bookingTotals";

const METHODS = ["CASH", "BANK_TRANSFER", "JAZZCASH", "EASYPAISA", "CHEQUE", "OTHER"] as const;
const TYPES = ["ADVANCE", "INSTALLMENT", "FINAL"] as const;

type Payment = {
  id: string;
  amount: number | string;
  method: string;
  type: string;
  paidAt: string | Date;
};

export function PaymentsSection({
  bookingId,
  payments,
  remainingAmount,
}: {
  bookingId: string;
  payments: Payment[];
  remainingAmount: number;
}) {
  const [error, formAction, isPending] = useActionState(addPayment, undefined);
  const [isDeleting, startDelete] = useTransition();

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-ink-primary">Payments</h2>

      <ul className="mt-3 divide-y divide-border">
        {payments.map((payment) => (
          <li key={payment.id} className="flex items-center justify-between py-2 text-sm">
            <div>
              <p className="text-ink-primary">
                {payment.type.charAt(0) + payment.type.slice(1).toLowerCase()} &middot; {payment.method.replaceAll("_", " ")}
              </p>
              <p className="text-xs text-ink-muted">{format(new Date(payment.paidAt), "dd MMM yyyy")}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-medium text-good">{formatPKR(payment.amount)}</span>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => startDelete(() => deletePayment(payment.id, bookingId))}
                className="text-ink-muted hover:text-critical disabled:opacity-50"
                aria-label="Remove payment"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
        {payments.length === 0 && <li className="py-3 text-sm text-ink-muted">No payments recorded yet.</li>}
      </ul>

      {remainingAmount > 0 ? (
        <form action={formAction} className="mt-4 space-y-3 border-t border-border pt-4">
          <input type="hidden" name="bookingId" value={bookingId} />
          <div className="grid grid-cols-2 gap-3">
            <TextField
              label="Amount (PKR)"
              name="amount"
              type="number"
              min={0}
              step="0.01"
              max={remainingAmount}
              placeholder={`Up to ${formatPKR(remainingAmount)}`}
              required
            />
            <SelectField label="Type" name="type" defaultValue="ADVANCE">
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.charAt(0) + t.slice(1).toLowerCase()}
                </option>
              ))}
            </SelectField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <SelectField label="Method" name="method" defaultValue="CASH">
              {METHODS.map((m) => (
                <option key={m} value={m}>
                  {m.replaceAll("_", " ")}
                </option>
              ))}
            </SelectField>
            <TextField label="Date" name="paidAt" type="date" defaultValue={format(new Date(), "yyyy-MM-dd")} required />
          </div>
          <TextField label="Notes (optional)" name="notes" />
          <FormError message={error} />
          <SubmitButton pending={isPending}>Record Payment</SubmitButton>
        </form>
      ) : (
        <p className="mt-4 border-t border-border pt-4 text-sm text-good">Fully paid &mdash; no balance remaining.</p>
      )}
    </div>
  );
}
