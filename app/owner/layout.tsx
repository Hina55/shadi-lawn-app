import { requireHallOwner } from "@/lib/session";
import { AppShell } from "@/components/layout/shell";

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  const session = await requireHallOwner();

  return (
    <AppShell title="Hall Owner" variant="owner" userLabel={session.user.name ?? session.user.email ?? ""}>
      {children}
    </AppShell>
  );
}
