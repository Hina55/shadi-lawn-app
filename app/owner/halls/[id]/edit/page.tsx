import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateHall } from "../../actions";
import { HallForm } from "../../hallForm";

export default async function EditHallPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();

  const hall = await prisma.hall.findFirst({ where: { id, ownerId: session!.user.id } });
  if (!hall) notFound();

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Link href="/owner/halls" className="text-sm text-ink-muted hover:text-accent-600">
          &larr; Back to Halls
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-ink-primary">Edit Hall</h1>
      </div>

      <HallForm action={updateHall} hall={{ ...hall, flatRate: hall.flatRate?.toString(), perGuestRate: hall.perGuestRate?.toString() }} />
    </div>
  );
}
