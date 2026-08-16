import { requireSuperAdmin } from "@/lib/session";
import { AppShell } from "@/components/layout/shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSuperAdmin();

  return (
    <AppShell title="Super Admin" variant="admin" userLabel={session.user.name ?? session.user.email ?? ""}>
      {children}
    </AppShell>
  );
}
