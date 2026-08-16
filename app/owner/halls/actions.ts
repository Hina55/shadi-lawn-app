"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireHallOwner } from "@/lib/session";
import { hallSchema } from "@/lib/validation/hall";

function readHallForm(formData: FormData) {
  return hallSchema.safeParse({
    name: formData.get("name"),
    address: formData.get("address") || undefined,
    city: formData.get("city") || undefined,
    capacity: formData.get("capacity"),
    tableCount: formData.get("tableCount") || 0,
    chairCount: formData.get("chairCount") || 0,
    flatRate: formData.get("flatRate") || undefined,
    perGuestRate: formData.get("perGuestRate") || undefined,
    description: formData.get("description") || undefined,
    status: formData.get("status") || "ACTIVE",
  });
}

export async function createHall(_prevState: string | undefined, formData: FormData) {
  const session = await requireHallOwner();
  const parsed = readHallForm(formData);
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Invalid input";

  await prisma.hall.create({
    data: { ...parsed.data, ownerId: session.user.id },
  });

  revalidatePath("/owner/halls");
  redirect("/owner/halls");
}

export async function updateHall(_prevState: string | undefined, formData: FormData) {
  const session = await requireHallOwner();
  const id = formData.get("id") as string;
  const parsed = readHallForm(formData);
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Invalid input";

  const hall = await prisma.hall.findFirst({ where: { id, ownerId: session.user.id } });
  if (!hall) return "Hall not found.";

  await prisma.hall.update({ where: { id }, data: parsed.data });

  revalidatePath("/owner/halls");
  redirect("/owner/halls");
}
