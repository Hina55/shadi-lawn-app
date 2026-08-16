import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateCustomer } from "../../actions";
import { CustomerForm } from "../../customerForm";

export default async function EditCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();

  const customer = await prisma.customer.findFirst({ where: { id, ownerId: session!.user.id } });
  if (!customer) notFound();

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Link href="/owner/customers" className="text-sm text-ink-muted hover:text-accent-600">
          &larr; Back to Customers
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-ink-primary">Edit Customer</h1>
      </div>

      <CustomerForm action={updateCustomer} customer={customer} />
    </div>
  );
}
