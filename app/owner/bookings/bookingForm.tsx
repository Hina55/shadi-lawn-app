"use client";

import { useActionState } from "react";
import { TextField, TextAreaField, SelectField, FormError, SubmitButton } from "@/components/ui/field";

const EVENT_TYPES = ["WEDDING", "MEHNDI", "VALIMA", "ENGAGEMENT", "OTHER"] as const;

type BookingFormValues = {
  id?: string;
  hallId?: string;
  customerId?: string;
  eventType?: string;
  eventDate?: string;
  startTime?: string;
  endTime?: string;
  guestCount?: number;
  tableCount?: number;
  baseAmount?: string | number;
  notes?: string | null;
};

export function BookingForm({
  action,
  booking,
  halls,
  customers,
}: {
  action: (prevState: string | undefined, formData: FormData) => Promise<string | undefined>;
  booking?: BookingFormValues;
  halls: { id: string; name: string }[];
  customers: { id: string; name: string; phone: string }[];
}) {
  const [error, formAction, isPending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-sm">
      {booking?.id && <input type="hidden" name="id" value={booking.id} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField label="Hall" name="hallId" defaultValue={booking?.hallId} required>
          <option value="">Select a hall</option>
          {halls.map((hall) => (
            <option key={hall.id} value={hall.id}>
              {hall.name}
            </option>
          ))}
        </SelectField>

        <SelectField label="Customer" name="customerId" defaultValue={booking?.customerId} required>
          <option value="">Select a customer</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name} ({customer.phone})
            </option>
          ))}
        </SelectField>
      </div>

      <SelectField label="Event Type" name="eventType" defaultValue={booking?.eventType ?? "WEDDING"} required>
        {EVENT_TYPES.map((type) => (
          <option key={type} value={type}>
            {type.charAt(0) + type.slice(1).toLowerCase()}
          </option>
        ))}
      </SelectField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <TextField label="Event Date" name="eventDate" type="date" defaultValue={booking?.eventDate} required />
        <TextField label="Start Time" name="startTime" type="time" defaultValue={booking?.startTime} required />
        <TextField label="End Time" name="endTime" type="time" defaultValue={booking?.endTime} required />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <TextField label="Guest Count" name="guestCount" type="number" min={1} defaultValue={booking?.guestCount} required />
        <TextField label="Tables" name="tableCount" type="number" min={0} defaultValue={booking?.tableCount ?? 0} />
        <TextField
          label="Base Amount (PKR)"
          name="baseAmount"
          type="number"
          min={0}
          step="0.01"
          defaultValue={booking?.baseAmount ? String(booking.baseAmount) : ""}
          required
        />
      </div>

      <TextAreaField label="Notes" name="notes" rows={3} defaultValue={booking?.notes ?? ""} />

      <FormError message={error} />

      <SubmitButton pending={isPending}>{booking?.id ? "Save Changes" : "Create Booking"}</SubmitButton>
    </form>
  );
}
