import { z } from "zod";

export const hallSchema = z.object({
  name: z.string().min(2, "Hall name is required"),
  address: z.string().optional(),
  city: z.string().optional(),
  capacity: z.coerce.number().int().positive("Capacity must be a positive number"),
  tableCount: z.coerce.number().int().min(0).default(0),
  chairCount: z.coerce.number().int().min(0).default(0),
  flatRate: z.coerce.number().min(0).optional(),
  perGuestRate: z.coerce.number().min(0).optional(),
  description: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
});

export type HallInput = z.infer<typeof hallSchema>;
