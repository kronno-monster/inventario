import { requireAuth } from "@/lib/rbac";
import { AppShell } from "@/components/app-shell";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAuth();
  const role = session.user.role ?? "VIEWER";
  const userName = session.user.name ?? "Usuario";

  return (
    <AppShell role={role} userName={userName}>
      {children}
    </AppShell>
  );
}
