import Link from "next/link";
import { createHall } from "../actions";
import { HallForm } from "../hallForm";

export default function NewHallPage() {
  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Link href="/owner/halls" className="text-sm text-ink-muted hover:text-accent-600">
          &larr; Back to Halls
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-ink-primary">Add Hall</h1>
      </div>

      <HallForm action={createHall} />
    </div>
  );
}
