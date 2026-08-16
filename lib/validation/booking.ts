import { z } from "zod";

export const bookingSchema = z
  .object({
    hallId: z.string().min(1, "Select a hall"),
    customerId: z.string().min(1, "Select a customer"),
    eventType: z.enum(["WEDDING", "MEHNDI", "VALIMA", "ENGAGEMENT", "OTHER"]),
    eventDate: z.string().min(1, "Event date is required"),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    guestCount: z.coerce.number().int().positive("Guest count must be positive"),
    tableCount: z.coerce.number().int().min(0).default(0),
    baseAmount: z.coerce.number().min(0, "Base amount must be 0 or more"),
    notes: z.string().optional(),
  })
  .refine(
    (data) => new Date(`${data.eventDate}T${data.startTime}`) < new Date(`${data.eventDate}T${data.endTime}`),
    { message: "End time must be after start time", path: ["endTime"] }
  );

export type BookingInput = z.infer<typeof bookingSchema>;

export const extraChargeSchema = z.object({
  bookingId: z.string().min(1),
  category: z.enum(["DECOR", "CATERING", "EXTRA_TABLES", "EXTRA_CHAIRS", "SOUND", "OTHER"]),
  label: z.string().min(1, "Label is required"),
  quantity: z.coerce.number().int().positive().default(1),
  unitPrice: z.coerce.number().min(0, "Unit price must be 0 or more"),
});

export type ExtraChargeInput = z.infer<typeof extraChargeSchema>;

export const paymentSchema = z.object({
  bookingId: z.string().min(1),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  method: z.enum(["CASH", "BANK_TRANSFER", "JAZZCASH", "EASYPAISA", "CHEQUE", "OTHER"]),
  type: z.enum(["ADVANCE", "INSTALLMENT", "FINAL"]),
  paidAt: z.string().min(1, "Date is required"),
  notes: z.string().optional(),
});

export type PaymentInput = z.infer<typeof paymentSchema>;
