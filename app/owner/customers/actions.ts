"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireHallOwner } from "@/lib/session";
import { customerSchema } from "@/lib/validation/customer";

function readCustomerForm(formData: FormData) {
  return customerSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email") || "",
    cnic: formData.get("cnic") || undefined,
    address: formData.get("address") || undefined,
  });
}

export async function createCustomer(_prevState: string | undefined, formData: FormData) {
  const session = await requireHallOwner();
  const parsed = readCustomerForm(formData);
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Invalid input";

  await prisma.customer.create({
    data: {
      ...parsed.data,
      email: parsed.data.email || null,
      ownerId: session.user.id,
    },
  });

  revalidatePath("/owner/customers");
  redirect("/owner/customers");
}

export async function updateCustomer(_prevState: string | undefined, formData: FormData) {
  const session = await requireHallOwner();
  const id = formData.get("id") as string;
  const parsed = readCustomerForm(formData);
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Invalid input";

  const customer = await prisma.customer.findFirst({ where: { id, ownerId: session.user.id } });
  if (!customer) return "Customer not found.";

  await prisma.customer.update({
    where: { id },
    data: { ...parsed.data, email: parsed.data.email || null },
  });

  revalidatePath("/owner/customers");
  redirect("/owner/customers");
}
