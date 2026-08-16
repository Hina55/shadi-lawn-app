import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StatusBadge, activeStatusBadge } from "@/components/ui/badge";

export default async function HallOwnersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const owners = await prisma.user.findMany({
    where: {
      role: "HALL_OWNER",
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { hallOwnerProfile: { businessName: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    include: { hallOwnerProfile: true, halls: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Hall Owners</h1>
          <p className="text-sm text-ink-muted">Manage every hall owner on the platform.</p>
        </div>
        <Link
          href="/admin/owners/new"
          className="flex items-center gap-1.5 rounded-lg bg-accent-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent-600"
        >
          <Plus className="h-4 w-4" />
          Add Hall Owner
        </Link>
      </div>

      <form className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search by name, email, or business..."
          className="w-full rounded-lg border border-border-strong bg-surface py-2 pl-9 pr-3 text-sm text-ink-primary focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
        />
      </form>

      <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead>
            <tr className="text-left text-ink-muted">
              <th className="px-5 py-3 font-medium">Business</th>
              <th className="px-5 py-3 font-medium">Owner</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Halls</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {owners.map((owner) => {
              const badge = activeStatusBadge(owner.status);
              return (
                <tr key={owner.id} className="hover:bg-page">
                  <td className="px-5 py-3 font-medium text-ink-primary">{owner.hallOwnerProfile?.businessName}</td>
                  <td className="px-5 py-3 text-ink-secondary">{owner.name}</td>
                  <td className="px-5 py-3 text-ink-secondary">{owner.email}</td>
                  <td className="px-5 py-3 text-ink-secondary">{owner.halls.length}</td>
                  <td className="px-5 py-3">
                    <StatusBadge {...badge} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link href={`/admin/owners/${owner.id}/edit`} className="text-sm font-medium text-accent-600 hover:underline">
                      Edit
                    </Link>
                  </td>
                </tr>
              );
            })}
            {owners.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-ink-muted">
                  No hall owners yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
