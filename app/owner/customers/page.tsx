import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await auth();
  const { q } = await searchParams;

  const customers = await prisma.customer.findMany({
    where: {
      ownerId: session!.user.id,
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { _count: { select: { bookings: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Customers</h1>
          <p className="text-sm text-ink-muted">Everyone who has booked with you.</p>
        </div>
        <Link
          href="/owner/customers/new"
          className="flex items-center gap-1.5 rounded-lg bg-accent-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent-600"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </Link>
      </div>

      <form className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search by name or phone..."
          className="w-full rounded-lg border border-border-strong bg-surface py-2 pl-9 pr-3 text-sm text-ink-primary focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
        />
      </form>

      <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead>
            <tr className="text-left text-ink-muted">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Phone</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Bookings</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {customers.map((customer) => (
              <tr key={customer.id} className="hover:bg-page">
                <td className="px-5 py-3 font-medium text-ink-primary">{customer.name}</td>
                <td className="px-5 py-3 text-ink-secondary">{customer.phone}</td>
                <td className="px-5 py-3 text-ink-secondary">{customer.email}</td>
                <td className="px-5 py-3 text-ink-secondary">{customer._count.bookings}</td>
                <td className="px-5 py-3 text-right">
                  <Link href={`/owner/customers/${customer.id}/edit`} className="text-sm font-medium text-accent-600 hover:underline">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-ink-muted">
                  No customers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
