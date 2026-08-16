import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EditOwnerForm } from "./editOwnerForm";

export default async function EditHallOwnerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const owner = await prisma.user.findUnique({
    where: { id, role: "HALL_OWNER" },
    include: { hallOwnerProfile: true },
  });

  if (!owner) notFound();

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Link href="/admin/owners" className="text-sm text-ink-muted hover:text-accent-600">
          &larr; Back to Hall Owners
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-ink-primary">Edit Hall Owner</h1>
      </div>

      <EditOwnerForm owner={owner} />
    </div>
  );
}
