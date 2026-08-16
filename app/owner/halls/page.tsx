import Link from "next/link";
import { Plus, Users2, Armchair, Table2 } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPKR } from "@/lib/bookingTotals";
import { StatusBadge, activeStatusBadge } from "@/components/ui/badge";

export default async function HallsPage() {
  const session = await auth();
  const halls = await prisma.hall.findMany({
    where: { ownerId: session!.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Halls</h1>
          <p className="text-sm text-ink-muted">Manage your venues, capacity, and pricing.</p>
        </div>
        <Link
          href="/owner/halls/new"
          className="flex items-center gap-1.5 rounded-lg bg-accent-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent-600"
        >
          <Plus className="h-4 w-4" />
          Add Hall
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {halls.map((hall) => {
          const badge = activeStatusBadge(hall.status);
          return (
            <Link
              key={hall.id}
              href={`/owner/halls/${hall.id}/edit`}
              className="rounded-2xl border border-border bg-surface p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold text-ink-primary">{hall.name}</p>
                <StatusBadge {...badge} />
              </div>
              <p className="mt-1 text-sm text-ink-muted">{hall.city}</p>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-page p-2">
                  <Users2 className="mx-auto h-4 w-4 text-accent-600" />
                  <p className="mt-1 text-sm font-medium text-ink-primary">{hall.capacity}</p>
                  <p className="text-[11px] text-ink-muted">Guests</p>
                </div>
                <div className="rounded-lg bg-page p-2">
                  <Table2 className="mx-auto h-4 w-4 text-accent-600" />
                  <p className="mt-1 text-sm font-medium text-ink-primary">{hall.tableCount}</p>
                  <p className="text-[11px] text-ink-muted">Tables</p>
                </div>
                <div className="rounded-lg bg-page p-2">
                  <Armchair className="mx-auto h-4 w-4 text-accent-600" />
                  <p className="mt-1 text-sm font-medium text-ink-primary">{hall.chairCount}</p>
                  <p className="text-[11px] text-ink-muted">Chairs</p>
                </div>
              </div>
              {(hall.flatRate || hall.perGuestRate) && (
                <div className="mt-3 space-y-0.5 text-sm text-ink-secondary">
                  {hall.flatRate && <p>Flat rate: {formatPKR(hall.flatRate)}</p>}
                  {hall.perGuestRate && <p>Per guest: {formatPKR(hall.perGuestRate)}</p>}
                </div>
              )}
            </Link>
          );
        })}
        {halls.length === 0 && (
          <p className="col-span-full rounded-2xl border border-dashed border-border-strong py-10 text-center text-ink-muted">
            No halls added yet.
          </p>
        )}
      </div>
    </div>
  );
}
