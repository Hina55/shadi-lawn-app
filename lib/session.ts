import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function requireSuperAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "SUPER_ADMIN") redirect("/owner");
  return session;
}

export async function requireHallOwner() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "HALL_OWNER") redirect("/admin");
  return session;
}
