"use client";

import { useActionState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { addExtraCharge, deleteExtraCharge } from "./billingActions";
import { SelectField, TextField, FormError, SubmitButton } from "@/components/ui/field";
import { formatPKR } from "@/lib/bookingTotals";

const CATEGORIES = ["DECOR", "CATERING", "EXTRA_TABLES", "EXTRA_CHAIRS", "SOUND", "OTHER"] as const;

type ExtraCharge = {
  id: string;
  category: string;
  label: string;
  quantity: number;
  unitPrice: number | string;
  amount: number | string;
};

export function ExtraChargesSection({ bookingId, charges }: { bookingId: string; charges: ExtraCharge[] }) {
  const [error, formAction, isPending] = useActionState(addExtraCharge, undefined);
  const [isDeleting, startDelete] = useTransition();

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-ink-primary">Extra Charges</h2>

      <ul className="mt-3 divide-y divide-border">
        {charges.map((charge) => (
          <li key={charge.id} className="flex items-center justify-between py-2 text-sm">
            <div>
              <p className="text-ink-primary">{charge.label}</p>
              <p className="text-xs text-ink-muted">
                {charge.category.replaceAll("_", " ")} &middot; {charge.quantity} &times; {formatPKR(charge.unitPrice)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-medium text-ink-primary">{formatPKR(charge.amount)}</span>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => startDelete(() => deleteExtraCharge(charge.id, bookingId))}
                className="text-ink-muted hover:text-critical disabled:opacity-50"
                aria-label={`Remove ${charge.label}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
        {charges.length === 0 && <li className="py-3 text-sm text-ink-muted">No extra charges yet.</li>}
      </ul>

      <form action={formAction} className="mt-4 space-y-3 border-t border-border pt-4">
        <input type="hidden" name="bookingId" value={bookingId} />
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Category" name="category" defaultValue="DECOR">
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.replaceAll("_", " ")}
              </option>
            ))}
          </SelectField>
          <TextField label="Label" name="label" placeholder="e.g. Stage decor" required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Quantity" name="quantity" type="number" min={1} defaultValue={1} />
          <TextField label="Unit Price (PKR)" name="unitPrice" type="number" min={0} step="0.01" required />
        </div>
        <FormError message={error} />
        <SubmitButton pending={isPending}>Add Charge</SubmitButton>
      </form>
    </div>
  );
}
