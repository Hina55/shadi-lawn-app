"use client";

import { useActionState } from "react";
import { TextField, FormError, SubmitButton } from "@/components/ui/field";

type CustomerFormValues = {
  id?: string;
  name?: string;
  phone?: string;
  email?: string | null;
  cnic?: string | null;
  address?: string | null;
};

export function CustomerForm({
  action,
  customer,
}: {
  action: (prevState: string | undefined, formData: FormData) => Promise<string | undefined>;
  customer?: CustomerFormValues;
}) {
  const [error, formAction, isPending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-sm">
      {customer?.id && <input type="hidden" name="id" value={customer.id} />}

      <TextField label="Full Name" name="name" defaultValue={customer?.name} required />
      <TextField label="Phone" name="phone" defaultValue={customer?.phone} required />
      <TextField label="Email (optional)" name="email" type="email" defaultValue={customer?.email ?? ""} />
      <TextField label="CNIC (optional)" name="cnic" defaultValue={customer?.cnic ?? ""} />
      <TextField label="Address (optional)" name="address" defaultValue={customer?.address ?? ""} />

      <FormError message={error} />

      <SubmitButton pending={isPending}>{customer?.id ? "Save Changes" : "Add Customer"}</SubmitButton>
    </form>
  );
}
