"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createHallOwner } from "../actions";
import { TextField, FormError, SubmitButton } from "@/components/ui/field";

export default function NewHallOwnerPage() {
  const [error, formAction, isPending] = useActionState(createHallOwner, undefined);

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Link href="/admin/owners" className="text-sm text-ink-muted hover:text-accent-600">
          &larr; Back to Hall Owners
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-ink-primary">Add Hall Owner</h1>
      </div>

      <form action={formAction} className="space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <TextField label="Business Name" name="businessName" required />
        <TextField label="Owner Name" name="name" required />
        <TextField label="Email" name="email" type="email" required />
        <TextField label="Phone" name="phone" required />
        <TextField label="City" name="city" />
        <TextField label="Address" name="address" />
        <TextField
          label="Invoice Prefix (optional)"
          name="invoicePrefix"
          maxLength={10}
          placeholder="e.g. RMB"
        />
        <TextField label="Temporary Password" name="password" type="password" required minLength={8} />

        <FormError message={error} />

        <SubmitButton pending={isPending}>Create Hall Owner</SubmitButton>
      </form>
    </div>
  );
}
