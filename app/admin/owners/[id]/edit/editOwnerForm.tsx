"use client";

import { useActionState } from "react";
import { updateHallOwner } from "../../actions";
import { TextField, SelectField, FormError, SubmitButton } from "@/components/ui/field";

export function EditOwnerForm({
  owner,
}: {
  owner: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    status: string;
    hallOwnerProfile: {
      businessName: string;
      city: string | null;
      address: string | null;
      invoicePrefix: string | null;
    } | null;
  };
}) {
  const [error, formAction, isPending] = useActionState(updateHallOwner, undefined);

  return (
    <form action={formAction} className="space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <input type="hidden" name="id" value={owner.id} />
      <TextField label="Business Name" name="businessName" defaultValue={owner.hallOwnerProfile?.businessName} required />
      <TextField label="Owner Name" name="name" defaultValue={owner.name} required />
      <TextField label="Email" name="email" type="email" defaultValue={owner.email} required />
      <TextField label="Phone" name="phone" defaultValue={owner.phone ?? ""} required />
      <TextField label="City" name="city" defaultValue={owner.hallOwnerProfile?.city ?? ""} />
      <TextField label="Address" name="address" defaultValue={owner.hallOwnerProfile?.address ?? ""} />
      <TextField
        label="Invoice Prefix (optional)"
        name="invoicePrefix"
        maxLength={10}
        placeholder="e.g. RMB"
        defaultValue={owner.hallOwnerProfile?.invoicePrefix ?? ""}
      />
      <SelectField label="Status" name="status" defaultValue={owner.status}>
        <option value="ACTIVE">Active</option>
        <option value="SUSPENDED">Suspended</option>
      </SelectField>

      <FormError message={error} />

      <SubmitButton pending={isPending}>Save Changes</SubmitButton>
    </form>
  );
}
