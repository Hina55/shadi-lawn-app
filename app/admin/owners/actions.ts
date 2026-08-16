"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/session";
import { createHallOwnerSchema, updateHallOwnerSchema } from "@/lib/validation/hallOwner";

export async function createHallOwner(_prevState: string | undefined, formData: FormData) {
  await requireSuperAdmin();

  const parsed = createHallOwnerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    businessName: formData.get("businessName"),
    city: formData.get("city") || undefined,
    address: formData.get("address") || undefined,
    invoicePrefix: formData.get("invoicePrefix") || undefined,
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return parsed.error.issues[0]?.message ?? "Invalid input";
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) return "A user with this email already exists.";

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      passwordHash,
      role: "HALL_OWNER",
      hallOwnerProfile: {
        create: {
          businessName: parsed.data.businessName,
          city: parsed.data.city,
          address: parsed.data.address,
          invoicePrefix: parsed.data.invoicePrefix?.toUpperCase(),
        },
      },
    },
  });

  revalidatePath("/admin/owners");
  redirect("/admin/owners");
}

export async function updateHallOwner(_prevState: string | undefined, formData: FormData) {
  await requireSuperAdmin();

  const parsed = updateHallOwnerSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    businessName: formData.get("businessName"),
    city: formData.get("city") || undefined,
    address: formData.get("address") || undefined,
    invoicePrefix: formData.get("invoicePrefix") || undefined,
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return parsed.error.issues[0]?.message ?? "Invalid input";
  }

  const existing = await prisma.user.findFirst({
    where: { email: parsed.data.email, NOT: { id: parsed.data.id } },
  });
  if (existing) return "A user with this email already exists.";

  await prisma.user.update({
    where: { id: parsed.data.id },
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      status: parsed.data.status,
      hallOwnerProfile: {
        update: {
          businessName: parsed.data.businessName,
          city: parsed.data.city,
          address: parsed.data.address,
          invoicePrefix: parsed.data.invoicePrefix?.toUpperCase(),
        },
      },
    },
  });

  revalidatePath("/admin/owners");
  redirect("/admin/owners");
}
