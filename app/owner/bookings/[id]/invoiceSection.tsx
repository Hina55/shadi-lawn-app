"use client";

import { useTransition } from "react";
import { format } from "date-fns";
import { FileText, Download } from "lucide-react";
import { generateInvoice } from "./billingActions";

export function InvoiceSection({
  bookingId,
  invoice,
}: {
  bookingId: string;
  invoice: { invoiceNumber: string; issuedAt: string | Date } | null;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <div className="flex items-center gap-2">
        <FileText className="h-4 w-4 text-accent-600" />
        <h2 className="text-sm font-semibold text-ink-primary">Invoice</h2>
      </div>

      {invoice ? (
        <div className="mt-3 space-y-3 text-sm">
          <p className="text-ink-secondary">
            <span className="font-medium text-ink-primary">{invoice.invoiceNumber}</span> &middot; issued{" "}
            {format(new Date(invoice.issuedAt), "dd MMM yyyy, hh:mm a")}
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={`/api/invoices/${bookingId}`}
              className="flex items-center gap-1.5 rounded-lg bg-accent-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent-600"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </a>
            <button
              type="button"
              disabled={isPending}
              onClick={() => startTransition(() => generateInvoice(bookingId))}
              className="rounded-lg border border-border-strong px-4 py-2 text-sm font-medium text-ink-secondary hover:bg-page disabled:opacity-60"
            >
              {isPending ? "Updating..." : "Update Invoice"}
            </button>
          </div>
          <p className="text-xs text-ink-muted">
            The PDF reflects the totals as of the last generate/update. Re-run this after changing charges or payments.
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-3 text-sm">
          <p className="text-ink-muted">No invoice generated yet.</p>
          <button
            type="button"
            disabled={isPending}
            onClick={() => startTransition(() => generateInvoice(bookingId))}
            className="rounded-lg bg-accent-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent-600 disabled:opacity-60"
          >
            {isPending ? "Generating..." : "Generate Invoice"}
          </button>
        </div>
      )}
    </div>
  );
}
