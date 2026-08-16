import { z } from "zod";

export const createHallOwnerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(7, "Valid phone number is required"),
  businessName: z.string().min(2, "Business name is required"),
  city: z.string().optional(),
  address: z.string().optional(),
  invoicePrefix: z.string().max(10).optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const updateHallOwnerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(7, "Valid phone number is required"),
  businessName: z.string().min(2, "Business name is required"),
  city: z.string().optional(),
  address: z.string().optional(),
  invoicePrefix: z.string().max(10).optional(),
  status: z.enum(["ACTIVE", "SUSPENDED"]),
});

export type CreateHallOwnerInput = z.infer<typeof createHallOwnerSchema>;
export type UpdateHallOwnerInput = z.infer<typeof updateHallOwnerSchema>;
