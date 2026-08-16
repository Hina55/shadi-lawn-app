"use client";

import { useActionState } from "react";
import { TextField, TextAreaField, SelectField, FormError, SubmitButton } from "@/components/ui/field";

type HallFormValues = {
  id?: string;
  name?: string;
  address?: string | null;
  city?: string | null;
  capacity?: number;
  tableCount?: number;
  chairCount?: number;
  flatRate?: string | number | null;
  perGuestRate?: string | number | null;
  description?: string | null;
  status?: string;
};

export function HallForm({
  action,
  hall,
}: {
  action: (prevState: string | undefined, formData: FormData) => Promise<string | undefined>;
  hall?: HallFormValues;
}) {
  const [error, formAction, isPending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-sm">
      {hall?.id && <input type="hidden" name="id" value={hall.id} />}

      <TextField label="Hall Name" name="name" defaultValue={hall?.name} required />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField label="City" name="city" defaultValue={hall?.city ?? ""} />
        <TextField label="Address" name="address" defaultValue={hall?.address ?? ""} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <TextField label="Capacity (guests)" name="capacity" type="number" min={1} defaultValue={hall?.capacity} required />
        <TextField label="Tables" name="tableCount" type="number" min={0} defaultValue={hall?.tableCount ?? 0} />
        <TextField label="Chairs" name="chairCount" type="number" min={0} defaultValue={hall?.chairCount ?? 0} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="Flat Rate (PKR, optional)"
          name="flatRate"
          type="number"
          min={0}
          step="0.01"
          defaultValue={hall?.flatRate ? String(hall.flatRate) : ""}
        />
        <TextField
          label="Per Guest Rate (PKR, optional)"
          name="perGuestRate"
          type="number"
          min={0}
          step="0.01"
          defaultValue={hall?.perGuestRate ? String(hall.perGuestRate) : ""}
        />
      </div>

      <TextAreaField label="Description" name="description" rows={3} defaultValue={hall?.description ?? ""} />

      <SelectField label="Status" name="status" defaultValue={hall?.status ?? "ACTIVE"}>
        <option value="ACTIVE">Active</option>
        <option value="INACTIVE">Inactive</option>
      </SelectField>

      <FormError message={error} />

      <SubmitButton pending={isPending}>{hall?.id ? "Save Changes" : "Create Hall"}</SubmitButton>
    </form>
  );
}
